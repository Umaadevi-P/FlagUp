import React, { useState } from "react";
import { Sparkles, Check, Edit2, AlertTriangle, ShieldCheck, CornerDownRight } from "lucide-react";
import { GeminiAnalysisResult } from "../services/gemini";
import { CATEGORIES } from "../data/categories";

interface IssuePreviewCardProps {
  analysis: GeminiAnalysisResult;
  onConfirm: (finalAnalysis: GeminiAnalysisResult) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}

export default function IssuePreviewCard({ analysis, onConfirm, onCancel, isSubmitting }: IssuePreviewCardProps) {
  const [editedTitle, setEditedTitle] = useState(analysis.issueTitle);
  const [editedDesc, setEditedDesc] = useState(analysis.shortDescription);
  const [editedCategory, setEditedCategory] = useState(analysis.category);
  const [editedSeverity, setEditedSeverity] = useState(analysis.severity);
  const [isEditing, setIsEditing] = useState(false);

  const handleSaveAndConfirm = () => {
    onConfirm({
      ...analysis,
      issueTitle: editedTitle,
      shortDescription: editedDesc,
      category: editedCategory,
      severity: editedSeverity as "low" | "medium" | "high"
    });
  };

  const selectedCategoryObj = CATEGORIES.find(c => c.id === editedCategory) || CATEGORIES[CATEGORIES.length - 1];

  const severityColorMap = {
    high: { bg: "bg-red-50 text-red-700 border-red-200", indicator: "bg-red-500" },
    medium: { bg: "bg-amber-50 text-amber-700 border-amber-200", indicator: "bg-amber-500" },
    low: { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", indicator: "bg-emerald-500" }
  };

  const activeColors = severityColorMap[editedSeverity] || severityColorMap.medium;

  return (
    <div className="bg-white border-2 border-primary/20 rounded-3xl p-5 shadow-xl shadow-primary/5 space-y-4 relative overflow-hidden">
      
      {/* Decorative spark background */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/5 rounded-full pointer-events-none blur-xl" />

      {/* AI Spark Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center text-primary">
            <Sparkles className="h-5 w-5 text-primary fill-primary/20" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 flex items-center space-x-1">
              <span>Analysis</span>
            </h3>
            <p className="text-[10px] text-slate-400 font-medium">Automatic diagnosis completed</p>
          </div>
        </div>
        
        <button
          id="btn-toggle-edit-analysis"
          onClick={() => setIsEditing(!isEditing)}
          className="text-[11px] font-bold text-primary bg-emerald-50 hover:bg-emerald-100 px-3 py-1 rounded-full transition-all duration-200 flex items-center space-x-1"
        >
          <Edit2 className="h-3 w-3" />
          <span>{isEditing ? "Viewing" : "Edit Fields"}</span>
        </button>
      </div>

      {isEditing ? (
        // Editing Form Mode
        <div className="space-y-3.5">
          <div>
            <label htmlFor="edit-title" className="text-[11px] font-bold text-slate-500 block mb-1">Issue Title</label>
            <input
              id="edit-title"
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="w-full text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="edit-desc" className="text-[11px] font-bold text-slate-500 block mb-1">AI Verified Summary</label>
            <textarea
              id="edit-desc"
              rows={3}
              value={editedDesc}
              onChange={(e) => setEditedDesc(e.target.value)}
              className="w-full text-xs text-slate-600 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-category" className="text-[11px] font-bold text-slate-500 block mb-1">Category</label>
              <select
                id="edit-category"
                value={editedCategory}
                onChange={(e) => setEditedCategory(e.target.value)}
                className="w-full text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl px-2 py-2 bg-slate-50 focus:outline-none"
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label htmlFor="edit-severity" className="text-[11px] font-bold text-slate-500 block mb-1">Severity</label>
              <select
                id="edit-severity"
                value={editedSeverity}
                onChange={(e) => setEditedSeverity(e.target.value as "low" | "medium" | "high")}
                className="w-full text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl px-2 py-2 bg-slate-50 focus:outline-none"
              >
                <option value="low">Low Impact</option>
                <option value="medium">Medium Impact</option>
                <option value="high">High Impact</option>
              </select>
            </div>
          </div>
        </div>
      ) : (
        // Beautiful Read-only Presentation Mode
        <div className="space-y-4">
          
          {/* Title & Description */}
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-800">{editedTitle}</h4>
            <p className="text-xs text-slate-600 leading-relaxed font-light">{editedDesc}</p>
          </div>

          {/* Metadata Badges Container */}
          <div className="grid grid-cols-2 gap-2 pb-1">
            <div className="bg-slate-50/50 border border-slate-100 p-2.5 rounded-2xl">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Routed To</span>
              <p className="text-[10.5px] font-bold text-slate-700 flex items-start space-x-1 leading-tight">
                <CornerDownRight className="h-3 w-3 text-primary mt-0.5 shrink-0" />
                <span>{analysis.suggestedDepartment}</span>
              </p>
            </div>

            <div className="bg-slate-50/50 border border-slate-100 p-2.5 rounded-2xl flex flex-col justify-between">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Auto Severity</span>
              <span className={`self-start text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${activeColors.bg}`}>
                {editedSeverity}
              </span>
            </div>
          </div>

          {/* AI Duplicate Warning Alert */}
          {analysis.duplicatePossible && (
            <div className="bg-amber-50/80 border border-amber-200/50 rounded-2xl p-3 flex items-start space-x-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-[11px] font-bold text-amber-800">Duplicate Check Recommendation</h5>
                <p className="text-[10px] text-amber-700 leading-snug font-light mt-0.5">
                  {analysis.duplicateReason || "Multiple reports regarding this specific issue have been logged in your ward."}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Primary Actions */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <button
          id="btn-cancel-analysis"
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="border border-slate-200 text-slate-600 hover:bg-slate-50 py-3 rounded-2xl text-xs font-bold transition-all duration-200"
        >
          Go Back
        </button>
        
        <button
          id="btn-confirm-analysis"
          type="button"
          onClick={handleSaveAndConfirm}
          disabled={isSubmitting}
          className="bg-primary hover:bg-primary-hover text-white py-3 rounded-2xl text-xs font-bold shadow-md shadow-primary/20 transition-all duration-200 flex items-center justify-center space-x-1"
        >
          {isSubmitting ? (
            <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              <span>Confirm & Post</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}
