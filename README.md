# FlagUp - Decentralized Civic Issue Portal

[Try it out](https://vercel.com/umaadevi-ps-projects/flag-up/CSC9MCgP3cwmRrGGNQBgWqT78cFj)

FlagUp is a modernized, mobile-friendly civic engagement portal designed to help citizens report and track municipal issues (such as potholes, water leakage, garbage dumping, and broken streetlights) in their neighborhoods. The application leverages Google's **Gemini** models to automatically classify reported concerns, route them to appropriate municipal cells, suggest severity levels, and flag duplicate reports in real-time.

---

## ✨ Unique Features

FlagUp stands out by introducing a proactive, automated workflow designed to bridge the communication gap between citizens and municipal bodies:

*   **Computer Vision & Auto-Classification**: Citizens can snap a live photo of a civic issue (or upload one). The system sends the image alongside text and geolocation details to Gemini, which instantly auto-classifies the category (e.g., *potholes*, *streetlights*, *water leakage*), suggests severity, drafts a professional title, and routes it to the correct department.
*   **Proactive Duplicate Alert System**: To prevent municipal backlogs, when a citizen starts typing a report, the backend automatically cross-analyzes it against existing active complaints in the same area. It suggests merging with or upvoting an existing ticket if a match is found.
*   **Dual-Role Architecture (Citizen & Official)**:
    *   *Citizen Dashboard*: Quickly report issues, check live status feeds, explore a neighborhood interactive map list, and track personal reports.
    *   *Municipal Official Dashboard*: Access status updates, update ticket stages, review system classifications, and log resolution comments.
*   **Interactive Progress Timelines**: Issues are tracked in real-time with beautiful interactive step components from *Submitted* to *Under Review*, *In Progress*, and *Resolved* (supported by rich activity logs).
*   **Intelligent Zero-Downtime Fallbacks**: The backend server is engineered with robust defensive layers. If the `GEMINI_API_KEY` is not present or if external API rate limits are hit, the system seamlessly triggers an **intelligent heuristic local parser** to process inputs offline, ensuring the user experience remains uninterrupted.

---

## 🛠️ Technology Stack

### Frontend (`/frontend`)
- **Framework**: React 19 + TypeScript
- **Bundler & Dev Server**: Vite 6
- **Styling**: Tailwind CSS v4 (fully responsive, mobile-first layouts)
- **Icons**: Lucide React
- **Animations**: Motion (framer-motion)

### Backend (`/backend` / `/server.ts`)
- **Framework**: Express API with TypeScript (`tsx` runner)
- **Language Model**: `@google/genai` SDK (Gemini 3.5 Flash models with fallback support)
- **Routing**: Serves structured JSON responses for category modeling and duplicate verification. Includes an offline civic-analysis simulator should the Gemini API key be absent.

---


## 🚀 Getting Started

### Complete Installation
Install all dependencies for both directories and the root orchestrator from the root folder:

```bash
# Install root orchestration tools
npm install

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### Running the Project

#### Development Mode
You can run the full-stack system in development from the root directory. It runs the Express server and proxies frontend requests:

```bash
# In the root directory:
npm run dev
```

#### Production Build & Start
Compile the client-side files and bundle the TypeScript server into a self-contained production bundle:

```bash
# In the root directory:
npm run build
npm start
```

---

## 🧠 Smart Features & Endpoints

The Express backend exposes the following unified API routes connected to Gemini:

### 1. Post Analysis (`POST /api/gemini/analyze`)
- **Purpose**: Analyzes descriptions, location parameters, and base64 uploaded image attachments.
- **Model**: Attempts `gemini-3.5-flash`, fallback to `gemini-flash-latest` and local heuristic analyzers.
- **Output**: Returns classified category, calculated severity (low, medium, high), the responsible municipal department, and a clean, summarized title.

### 2. Duplicate Detection (`POST /api/gemini/check-duplicate`)
- **Purpose**: Compares newly reported complaints against active local complaints to prevent redundant processing.
- **Output**: Provides a similarity score and a descriptive explanation for whether the request overlaps with nearby issues.
