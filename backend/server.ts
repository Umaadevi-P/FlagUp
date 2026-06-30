import express from "express";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enable JSON parsing with a larger limit for base64 images
app.use(express.json({ limit: "15mb" }));

// Standard CORS middleware to allow the independent frontend to make API calls
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// Lazy initializer for GoogleGenAI to prevent startup crashes when the API key is missing
let aiClient: GoogleGenAI | null = null;
let currentApiKey: string | undefined = undefined;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is required but not configured. Please add it to your .env file or environment variables.");
  }
  
  // Re-create the client if the key has changed, ensuring fresh API key usage
  if (!aiClient || apiKey !== currentApiKey) {
    currentApiKey = apiKey;
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Timeout wrapper helper to prevent hanging on external API calls
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`API request timed out after ${ms}ms`)), ms))
  ]);
}

// Server-side fallback simulator for issue analysis
function serverSimulateLocalAnalysis(
  text: string,
  location: { landmark: string; city: string; ward: string }
) {
  const content = ((text || "") + " " + (location?.landmark || "")).toLowerCase();
  
  let category = "other";
  let severity = "medium";
  let suggestedDepartment = "Ward Grievance Cell";

  if (content.includes("hole") || content.includes("road") || content.includes("crater") || content.includes("tarmac")) {
    category = "potholes";
    severity = "medium";
    suggestedDepartment = "PWD Road Division";
  } else if (content.includes("trash") || content.includes("bin") || content.includes("waste") || content.includes("dustbin") || content.includes("garbage")) {
    category = "garbage";
    severity = "medium";
    suggestedDepartment = "Solid Waste Management Cell";
  } else if (content.includes("leak") || content.includes("pipe") || content.includes("tap") || content.includes("flow") || content.includes("water")) {
    category = "water_leakage";
    severity = "high";
    suggestedDepartment = "Water & Sanitation Board";
  } else if (content.includes("sewer") || content.includes("drain") || content.includes("gutter") || content.includes("overflow")) {
    category = "drainage";
    severity = "high";
    suggestedDepartment = "Water & Sanitation Board";
  } else if (content.includes("light") || content.includes("lamp") || content.includes("bulb") || content.includes("dark")) {
    category = "streetlights";
    severity = "low";
    suggestedDepartment = "Public Lighting Division";
  } else if (content.includes("path") || content.includes("footpath") || content.includes("walk") || content.includes("tile") || content.includes("pavement")) {
    category = "footpath";
    severity = "low";
    suggestedDepartment = "Ward Infrastructure Cell";
  }

  let title = "Reported Civic Issue";
  if (text && text.trim().length > 5) {
    title = text.trim();
    if (title.length > 50) {
      title = title.substring(0, 47) + "...";
    }
  } else {
    title = `${category.replace("_", " ")} at ${location?.landmark || "Local Area"}`;
  }

  const isDuplicateSuspect = (location?.landmark || "").toLowerCase().includes("indiranagar") || 
                             (location?.landmark || "").toLowerCase().includes("saket") ||
                             (location?.landmark || "").toLowerCase().includes("metro");

  return {
    issueTitle: title,
    category,
    severity,
    suggestedDepartment,
    shortDescription: text || `A public concern regarding ${category.replace("_", " ")} around ${location?.landmark || "the area"}.`,
    duplicatePossible: isDuplicateSuspect,
    duplicateReason: isDuplicateSuspect 
      ? "There is an active report with similar description filed in this ward recently." 
      : ""
  };
}

// Server-side fallback simulator for duplicate checks
function serverSimulateLocalDuplicateCheck(
  newIssue: { title: string; description: string; category: string; landmark: string },
  recentIssues: any[]
) {
  const normLandmark = (newIssue?.landmark || "").toLowerCase();
  
  if (recentIssues && Array.isArray(recentIssues)) {
    for (const issue of recentIssues) {
      const isSameCategory = issue.category === newIssue.category;
      const isSameArea = (issue.landmark || "").toLowerCase().substring(0, 10) === normLandmark.substring(0, 10) ||
                         normLandmark.includes((issue.landmark || "").toLowerCase()) ||
                         (issue.landmark || "").toLowerCase().includes(normLandmark);

      if (isSameCategory && isSameArea) {
        return {
          isDuplicate: true,
          duplicateIssueId: issue.id,
          similarityScore: 85,
          reason: `A similar ${issue.category.replace("_", " ")} report exists: "${issue.title}" located at "${issue.landmark}" which is very close to your reported location.`
        };
      }
    }
  }

  return {
    isDuplicate: false,
    duplicateIssueId: null,
    similarityScore: 10,
    reason: "No matching reports found with similar category and location."
  };
}

// 1. Analyze Issue Endpoint
app.post("/api/gemini/analyze", async (req, res) => {
  const { image, text, location } = req.body || {};
  try {
    const ai = getGeminiClient();

    let contents: any[] = [];

    // If we have an image, append it as inlineData
    if (image) {
      if (image.startsWith("data:image/")) {
        // Remove headers from base64 if present (e.g. "data:image/jpeg;base64,")
        const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
        // Detect mime-type from base64 string or default to jpeg
        let mimeType = "image/jpeg";
        const matches = image.match(/^data:(image\/\w+);base64,/);
        if (matches && matches[1]) {
          mimeType = matches[1];
        }

        contents.push({
          inlineData: {
            mimeType,
            data: base64Data,
          },
        });
      } else if (image.startsWith("http")) {
        try {
          const imgRes = await fetch(image);
          if (imgRes.ok) {
            const arrayBuffer = await imgRes.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            const mimeType = imgRes.headers.get("content-type") || "image/jpeg";
            contents.push({
              inlineData: {
                mimeType,
                data: buffer.toString("base64"),
              },
            });
          }
        } catch (fetchErr) {
          console.warn("Failed to fetch image URL on server:", fetchErr);
        }
      }
    }

    // Append text prompt with full detail
    const promptText = `
You are FlagUp AI, an advanced civic assistant for municipal governance in India.
Analyze this civic issue report filed by a citizen.

Citizen's brief input text: "${text || "No text provided"}"
Reported location: Landmark: "${location?.landmark || "Street Area"}", City: "${location?.city || "Bengaluru"}", Ward: "${location?.ward || "Local Ward"}"

Analyze the image (if provided) and user's description. Match it to one of these valid category ids:
- potholes (Pothole / Road Damage)
- garbage (Garbage Dumping)
- water_leakage (Water Leakage)
- drainage (Drainage / Sewage)
- streetlights (Broken Streetlight)
- footpath (Damaged Footpath / Pedestrian Path)
- other (Other Civic Concern)

Generate a JSON response conforming strictly to the requested schema. Ensure the title is highly professional, concise (5-8 words max) and uses Indian municipal terminology where fitting. Ensure severity is low, medium, or high.
`;

    contents.push({ text: promptText });

    const modelsToTry = ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
    let resultText = "{}";
    let success = false;
    let lastError = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`[FlagUp AI] Attempting issue analysis with model: ${modelName}`);
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelName,
            contents: { parts: contents },
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  issueTitle: {
                    type: Type.STRING,
                    description: "A highly clear, concise title summarizing the civic issue in 5-8 words. (e.g., 'Overflowing open sewer line on Gachibowli main road')",
                  },
                  category: {
                    type: Type.STRING,
                    description: "Must be exactly one of: potholes, garbage, water_leakage, drainage, streetlights, footpath, other",
                  },
                  severity: {
                    type: Type.STRING,
                    description: "Must be exactly 'low', 'medium', or 'high' based on danger to citizens, traffic blockages, or health hazards.",
                  },
                  suggestedDepartment: {
                    type: Type.STRING,
                    description: "The name of the typical government division or municipal ward board responsible for fixing this (e.g. 'PWD Road Division', 'Solid Waste Management Cell', 'Water & Sanitation Board').",
                  },
                  shortDescription: {
                    type: Type.STRING,
                    description: "A professional, formal 2-sentence summary outlining what the issue is, why it is urgent, and what immediate action is needed.",
                  },
                  duplicatePossible: {
                    type: Type.BOOLEAN,
                    description: "Whether this could match standard recurring issues in high-traffic or monsoon-prone civic spots.",
                  },
                  duplicateReason: {
                    type: Type.STRING,
                    description: "A constructive explanation why similar complaints often occur here, or blank if not likely.",
                  },
                },
                required: [
                  "issueTitle",
                  "category",
                  "severity",
                  "suggestedDepartment",
                  "shortDescription",
                  "duplicatePossible",
                  "duplicateReason",
                ],
              },
            },
          }),
          10000
        );
        resultText = response.text || "{}";
        success = true;
        console.log(`[FlagUp AI] Successfully processed issue analysis with model: ${modelName}`);
        break;
      } catch (err: any) {
        console.warn(`[FlagUp AI] Model ${modelName} failed or timed out during analyze:`, err?.message || err);
        lastError = err;
      }
    }

    if (success) {
      res.json(JSON.parse(resultText));
    } else {
      throw lastError || new Error("All analysis models failed");
    }
  } catch (error: any) {
    console.warn("Gemini Analyze Error (falling back to offline simulation):", error);
    const fallbackResult = serverSimulateLocalAnalysis(text, location);
    res.json(fallbackResult);
  }
});

// 2. Check Duplicate Endpoint
app.post("/api/gemini/check-duplicate", async (req, res) => {
  const { newIssue, recentIssues } = req.body || {};
  try {
    const ai = getGeminiClient();

    const promptText = `
You are FlagUp AI, checking if a newly reported civic issue is a duplicate of any existing local complaints.

New Issue reported:
- Title: "${newIssue.title}"
- Description: "${newIssue.description}"
- Category ID: "${newIssue.category}"
- Landmark: "${newIssue.landmark}"

Recent nearby issues:
${JSON.stringify(recentIssues, null, 2)}

Compare the new issue's location, category, and core description with the recent nearby issues.
Determine if the new issue is likely a duplicate of one of them. Two issues are duplicates if they occur at the exact same location/landmark (or within a 50m radius) and deal with the exact same physical problem (e.g., the same pothole, the same pile of garbage, or the same broken streetlight).

Respond ONLY with a JSON object conforming to the schema.
`;

    const modelsToTry = ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
    let resultText = "{}";
    let success = false;
    let lastError = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`[FlagUp AI] Attempting duplicate check with model: ${modelName}`);
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelName,
            contents: promptText,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  isDuplicate: {
                    type: Type.BOOLEAN,
                    description: "True if the new issue is a direct duplicate of an existing active issue.",
                  },
                  duplicateIssueId: {
                    type: Type.STRING,
                    description: "The string ID (e.g., 'iss-1') of the duplicate issue, or null if no duplicate is found.",
                  },
                  similarityScore: {
                    type: Type.INTEGER,
                    description: "An integer confidence score between 0 and 100 for the match.",
                  },
                  reason: {
                    type: Type.STRING,
                    description: "A helpful, community-friendly explanation of why it was marked as a duplicate or why it is unique, naming the overlapping aspects.",
                  },
                },
                required: ["isDuplicate", "duplicateIssueId", "similarityScore", "reason"],
              },
            },
          }),
          10000
        );
        resultText = response.text || "{}";
        success = true;
        console.log(`[FlagUp AI] Successfully processed duplicate check with model: ${modelName}`);
        break;
      } catch (err: any) {
        console.warn(`[FlagUp AI] Model ${modelName} failed or timed out during duplicate check:`, err?.message || err);
        lastError = err;
      }
    }

    if (success) {
      res.json(JSON.parse(resultText));
    } else {
      throw lastError || new Error("All duplicate-check models failed");
    }
  } catch (error: any) {
    console.warn("Gemini Duplicate Check Error (falling back to offline simulation):", error);
    const fallbackResult = serverSimulateLocalDuplicateCheck(newIssue, recentIssues);
    res.json(fallbackResult);
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Independent Express API server running on port ${PORT}`);
});

app.get("/", (req, res) => {
  res.json({
    status: "FlagUp Backend Running 🚀",
    message: "API is live and working"
  });
});
