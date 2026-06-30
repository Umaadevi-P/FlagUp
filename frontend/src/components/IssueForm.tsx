import React, { useState, useEffect } from "react";
import { Camera, MapPin, Sparkles, Navigation, Send, HelpCircle, AlertCircle, RefreshCw } from "lucide-react";
import CameraUpload from "./CameraUpload";
import IssuePreviewCard from "./IssuePreviewCard";
import DuplicateAlert from "./DuplicateAlert";
import { analyzeIssueWithGemini, checkDuplicateWithGemini, GeminiAnalysisResult } from "../services/gemini";
import { CivicIssue } from "../data/mockIssues";
import { getCurrentLocation, INDIAN_CITY_PRESETS } from "../utils/location";
import { CATEGORIES } from "../data/categories";

interface IssueFormProps {
  recentIssues: CivicIssue[];
  onSubmitSuccess: (newIssue: Omit<CivicIssue, "id" | "trackingId" | "createdAt" | "updatedAt" | "upvotes" | "confirmations" | "timeline">) => void;
  onJoinDuplicate: (issueId: string) => void;
  selectedCity: string;
  onCityChange?: (city: string) => void;
}

type FormStep = "inputs" | "analyzing" | "duplicate_warning" | "review";

export default function IssueForm({ recentIssues, onSubmitSuccess, onJoinDuplicate, selectedCity, onCityChange }: IssueFormProps) {
  const [step, setStep] = useState<FormStep>("inputs");
  
  // Form fields state
  const [image, setImage] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState(selectedCity !== "All Cities" ? selectedCity : "Bengaluru");
  const [ward, setWard] = useState("");
  const [category, setCategory] = useState("other");

  // Geolocation states
  const [isLocating, setIsLocating] = useState(false);

  // AI results states
  const [aiResult, setAiResult] = useState<GeminiAnalysisResult | null>(null);
  const [duplicateMatch, setDuplicateMatch] = useState<CivicIssue | null>(null);
  const [duplicateSimilarity, setDuplicateSimilarity] = useState(0);
  const [duplicateReason, setDuplicateReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-detect location on mount as requested
  useEffect(() => {
    handleAutoDetectLocation();
  }, []);

  // Sync state city when parent's selectedCity changes
  useEffect(() => {
    if (selectedCity && selectedCity !== "All Cities") {
      setCity(selectedCity);
    }
  }, [selectedCity]);

  // Trigger GPS detection
  const handleAutoDetectLocation = async () => {
    setIsLocating(true);
    try {
      const loc = await getCurrentLocation(city);
      setLandmark(loc.landmark || "");
      if (loc.city) {
        setCity(loc.city);
        if (onCityChange) {
          onCityChange(loc.city);
        }
      }
      setWard(loc.ward || "");
    } catch (e) {
      console.error(e);
    } finally {
      setIsLocating(false);
    }
  };

  // Step 1: Form submission (Submit to AI Analysis)
  const handleInitialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!landmark.trim()) {
      alert("Please specify a nearby area or landmark.");
      return;
    }

    setStep("analyzing");

    try {
      // 1. Run Gemini Analysis (Mouth, Severity, suggestedDepartment, title)
      const locationPayload = { landmark, city, ward };
      const analysis = await analyzeIssueWithGemini(image, description, locationPayload);
      setAiResult(analysis);

      // 2. Query Gemini Duplicate check (compare with recent issues from same city)
      const sameCityIssues = recentIssues.filter(i => i.city.toLowerCase() === city.toLowerCase() && i.status !== "resolved");
      
      const newIssueDraft = {
        title: analysis.issueTitle,
        description: analysis.shortDescription,
        category: analysis.category,
        landmark: landmark
      };

      const dupCheck = await checkDuplicateWithGemini(newIssueDraft, sameCityIssues);
      
      if (dupCheck.isDuplicate && dupCheck.duplicateIssueId) {
        const matchedIssue = recentIssues.find(i => i.id === dupCheck.duplicateIssueId);
        if (matchedIssue) {
          setDuplicateMatch(matchedIssue);
          setDuplicateSimilarity(dupCheck.similarityScore);
          setDuplicateReason(dupCheck.reason);
          setStep("duplicate_warning");
          return;
        }
      }

      // No duplicate - go directly to final AI Review Step
      setStep("review");
    } catch (err) {
      console.error("AI flow failure:", err);
      // Fallback
      setStep("review");
    }
  };

  // Bypass duplicate alert
  const handleProceedBypass = () => {
    setStep("review");
  };

  // Step 2: Confirm AI Review
  const handleFinalConfirmAndPost = async (finalAnalysis: GeminiAnalysisResult) => {
    setIsSubmitting(true);
    try {
      // Structure the new issue payload for the API
      onSubmitSuccess({
        title: finalAnalysis.issueTitle,
        category: finalAnalysis.category,
        severity: finalAnalysis.severity,
        suggestedDepartment: finalAnalysis.suggestedDepartment,
        description: finalAnalysis.shortDescription,
        landmark: landmark,
        city: city,
        ward: ward || "General Ward",
        status: "submitted",
        imageUrl: image || "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80" // fallback
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pb-24 max-w-md mx-auto">
      
      {/* 1. Main Inputs Collection Form */}
      {step === "inputs" && (
        <form onSubmit={handleInitialSubmit} className="space-y-4">
          
          <div className="flex items-center justify-between pl-1">
            <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">Report Civic Grievance</h2>
            <span className="text-[10px] text-slate-400 font-medium">Step 1 of 2</span>
          </div>

          {/* Interactive photo selector block */}
          <CameraUpload 
            onImageCaptured={(b64) => setImage(b64)} 
            selectedImage={image} 
            onClear={() => setImage(null)} 
          />

          {/* Location Card Details */}
          <div className="bg-white border border-slate-100 p-4 rounded-3xl shadow-xs space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
                <MapPin className="h-4 w-4 text-red-500" />
                <span>Issue Location Details</span>
              </span>
              
              {/* GPS Auto Detect Action Button */}
              <button
                id="btn-auto-locate"
                type="button"
                onClick={handleAutoDetectLocation}
                disabled={isLocating}
                className="text-[10px] font-bold text-primary bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-full border border-emerald-100 flex items-center space-x-1 transition-all"
              >
                <Navigation className={`h-3 w-3 ${isLocating ? "animate-spin" : ""}`} />
                <span>{isLocating ? "Locating..." : "Auto-Detect"}</span>
              </button>
            </div>

            {/* Area/Landmark Input */}
            <div>
              <label htmlFor="area-landmark" className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Area / Landmark / Street Name *
              </label>
              <input
                id="area-landmark"
                type="text"
                required
                placeholder="e.g. Pillar 138, Indiranagar 100ft Rd"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="w-full text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            {/* City & Ward Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="city-input" className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  City
                </label>
                <select
                  id="city-input"
                  value={city}
                  onChange={(e) => {
                    const newCity = e.target.value;
                    setCity(newCity);
                    if (onCityChange) {
                      onCityChange(newCity);
                    }
                  }}
                  className="w-full text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl p-2.5 bg-slate-50 focus:outline-none"
                >
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="New Delhi">New Delhi</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Chennai">Chennai</option>
                </select>
              </div>

              <div>
                <label htmlFor="ward-input" className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Ward No. / Name
                </label>
                <input
                  id="ward-input"
                  type="text"
                  placeholder="e.g. Ward 80 (Optional)"
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl px-3 p-2.5 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Brief Complaint Description Input */}
          <div className="bg-white border border-slate-100 p-4 rounded-3xl shadow-xs space-y-2">
            <label htmlFor="complaint-desc" className="text-xs font-bold text-slate-700 block">
              Describe the Concern (Optional)
            </label>
            <p className="text-[10px] text-slate-400 leading-none">
              Gemini AI will automatically suggest the title, severity, and category based on your description.
            </p>
            <textarea
              id="complaint-desc"
              rows={3}
              placeholder="e.g. The pothole is very deep and causing major skids. It has been overflowing since last evening's rains."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs text-slate-600 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          {/* Submit CTA button */}
          <button
            id="btn-form-submit"
            type="submit"
            className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary-hover hover:to-accent text-white py-3.5 rounded-2.5xl text-xs font-bold shadow-md shadow-primary/25 transition-all flex items-center justify-center space-x-1.5"
          >
            <Sparkles className="h-4 w-4 text-white fill-white/20 animate-pulse" />
            <span>Analyze with FlagUp AI</span>
          </button>

        </form>
      )}

      {/* 2. AI Analyzing Spinner HUD */}
      {step === "analyzing" && (
        <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm text-center space-y-6 max-w-md mx-auto my-12">
          <div className="relative mx-auto h-16 w-16 flex items-center justify-center">
            {/* Simple calm circular loading spinner */}
            <div className="absolute inset-0 border-4 border-slate-100 rounded-full" />
            <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-800">Reviewing Your Report</h3>
            <p className="text-xs text-slate-500 font-light max-w-xs mx-auto leading-relaxed">
              Scanning the image, assessing severity, and comparing with recent complaints in <span className="font-bold text-emerald-600">{city}</span>.
            </p>
          </div>

          {/* Calm indicator */}
          <div className="text-[10px] text-slate-400 font-mono tracking-wider uppercase pt-2 border-t border-slate-100">
            Analyzing metadata
          </div>
        </div>
      )}

      {/* 3. Duplicate Alert spotted by Gemini */}
      {step === "duplicate_warning" && duplicateMatch && (
        <DuplicateAlert
          duplicateIssue={duplicateMatch}
          similarityScore={duplicateSimilarity}
          reason={duplicateReason}
          onJoinExisting={onJoinDuplicate}
          onProceedAnyway={handleProceedBypass}
          isJoining={isSubmitting}
        />
      )}

      {/* 4. AI Analysis Results Confirmation Card */}
      {step === "review" && aiResult && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pl-1">
            <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">Confirm AI Classification</h2>
            <span className="text-[10px] text-slate-400 font-medium">Step 2 of 2</span>
          </div>

          <IssuePreviewCard
            analysis={aiResult}
            onConfirm={handleFinalConfirmAndPost}
            onCancel={() => setStep("inputs")}
            isSubmitting={isSubmitting}
          />
        </div>
      )}

    </div>
  );
}
