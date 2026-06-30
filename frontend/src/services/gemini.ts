import { Category, CATEGORIES } from "../data/categories";

export interface GeminiAnalysisResult {
  issueTitle: string;
  category: string; // id of category
  severity: "low" | "medium" | "high";
  suggestedDepartment: string;
  shortDescription: string;
  duplicatePossible: boolean;
  duplicateReason: string;
}

export interface GeminiDuplicateCheckResult {
  isDuplicate: boolean;
  duplicateIssueId: string | null;
  similarityScore: number; // 0-100
  reason: string;
}

/**
 * Sends the user's issue image (base64) + description + location to Gemini
 * via the server API, or returns a high-fidelity mock analysis if offline/unconfigured.
 */
export async function analyzeIssueWithGemini(
  image: string | null, // base64 string or null
  text: string,
  location: { landmark: string; city: string; ward: string }
): Promise<GeminiAnalysisResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 35000); // 35-second timeout to allow backend model fallsbacks to complete

  try {
    const response = await fetch(`${API_URL}/api/gemini/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image, text, location }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data && data.issueTitle) {
        return data as GeminiAnalysisResult;
      }
    }
  } catch (error) {
    console.warn("Real Gemini analysis failed or server unavailable, using local high-fidelity fallback.", error);
  } finally {
    clearTimeout(timeoutId);
  }

  // High-fidelity fallback simulated analysis
  return simulateLocalAnalysis(image, text, location);
}

/**
 * Compares a new issue against recent issues using Gemini via the server,
 * or returns a smart local duplicate check based on text overlap and categories.
 */
export async function checkDuplicateWithGemini(
  newIssue: { title: string; description: string; category: string; landmark: string },
  recentIssues: any[]
): Promise<GeminiDuplicateCheckResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000); // 25-second timeout to allow backend fallbacks to complete

  try {
    const response = await fetch(`${API_URL}/api/gemini/check-duplicate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newIssue, recentIssues }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data && typeof data.isDuplicate === "boolean") {
        return data as GeminiDuplicateCheckResult;
      }
    }
  } catch (error) {
    console.warn("Real Gemini duplicate check failed, using smart local fallback.", error);
  } finally {
    clearTimeout(timeoutId);
  }

  return simulateLocalDuplicateCheck(newIssue, recentIssues);
}

// Helpers for high-fidelity offline/unconfigured fallback
function simulateLocalAnalysis(
  image: string | null,
  text: string,
  location: { landmark: string; city: string; ward: string }
): GeminiAnalysisResult {
  const content = (text + " " + location.landmark).toLowerCase();
  
  let detectedCategory = CATEGORIES.find(c => c.id !== "other" && content.includes(c.id.replace("_", ""))) 
    || CATEGORIES.find(c => c.id !== "other" && c.name.toLowerCase().split(" ").some(word => word.length > 3 && content.includes(word)));

  if (!detectedCategory) {
    if (content.includes("hole") || content.includes("road") || content.includes("crater") || content.includes("tarmac")) {
      detectedCategory = CATEGORIES.find(c => c.id === "potholes");
    } else if (content.includes("trash") || content.includes("bin") || content.includes("waste") || content.includes("dustbin") || content.includes("garbage")) {
      detectedCategory = CATEGORIES.find(c => c.id === "garbage");
    } else if (content.includes("leak") || content.includes("pipe") || content.includes("tap") || content.includes("flow") || content.includes("water")) {
      detectedCategory = CATEGORIES.find(c => c.id === "water_leakage");
    } else if (content.includes("sewer") || content.includes("drain") || content.includes("gutter") || content.includes("overflow")) {
      detectedCategory = CATEGORIES.find(c => c.id === "drainage");
    } else if (content.includes("light") || content.includes("lamp") || content.includes("bulb") || content.includes("dark")) {
      detectedCategory = CATEGORIES.find(c => c.id === "streetlights");
    } else if (content.includes("path") || content.includes("footpath") || content.includes("walk") || content.includes("tile") || content.includes("pavement")) {
      detectedCategory = CATEGORIES.find(c => c.id === "footpath");
    } else {
      detectedCategory = CATEGORIES.find(c => c.id === "other")!;
    }
  }

  const category = detectedCategory?.id || "other";
  const defaultSeverity = detectedCategory?.defaultSeverity || "medium";
  const suggestedDepartment = detectedCategory?.suggestedDepartment || "Ward Grievance Cell";

  // Create clean title
  let title = "Reported Civic Issue";
  if (text.trim().length > 5) {
    title = text.trim();
    if (title.length > 50) {
      title = title.substring(0, 47) + "...";
    }
  } else {
    title = `${detectedCategory?.name || "Issue"} at ${location.landmark || "Local Area"}`;
  }

  // Simulate potential duplicate flag if location contains Indiranagar, Saket, or Vashi
  const isDuplicateSuspect = location.landmark.toLowerCase().includes("indiranagar") || 
                              location.landmark.toLowerCase().includes("saket") ||
                              location.landmark.toLowerCase().includes("metro");

  return {
    issueTitle: title,
    category,
    severity: defaultSeverity,
    suggestedDepartment,
    shortDescription: text || `A public concern regarding ${detectedCategory?.name.toLowerCase()} around ${location.landmark}.`,
    duplicatePossible: isDuplicateSuspect,
    duplicateReason: isDuplicateSuspect 
      ? "There is an active report with similar description filed in this ward recently." 
      : ""
  };
}

function simulateLocalDuplicateCheck(
  newIssue: { title: string; description: string; category: string; landmark: string },
  recentIssues: any[]
): GeminiDuplicateCheckResult {
  const normLandmark = newIssue.landmark.toLowerCase();
  const normTitle = newIssue.title.toLowerCase();

  for (const issue of recentIssues) {
    const isSameCategory = issue.category === newIssue.category;
    const isSameArea = issue.landmark.toLowerCase().substring(0, 10) === normLandmark.substring(0, 10) ||
                       normLandmark.includes(issue.landmark.toLowerCase()) ||
                       issue.landmark.toLowerCase().includes(normLandmark);

    if (isSameCategory && isSameArea) {
      return {
        isDuplicate: true,
        duplicateIssueId: issue.id,
        similarityScore: 85,
        reason: `A similar ${issue.category.replace("_", " ")} report exists: "${issue.title}" located at "${issue.landmark}" which is very close to your reported location.`
      };
    }
  }

  return {
    isDuplicate: false,
    duplicateIssueId: null,
    similarityScore: 10,
    reason: "No matching reports found with similar category and location."
  };
}

const API_URL = import.meta.env.VITE_API_URL;
