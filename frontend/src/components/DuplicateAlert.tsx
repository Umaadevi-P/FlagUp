import React from "react";
import { AlertCircle, ArrowRight, ShieldCheck, HelpCircle } from "lucide-react";
import { CivicIssue } from "../data/mockIssues";

interface DuplicateAlertProps {
  duplicateIssue: CivicIssue;
  similarityScore: number;
  reason: string;
  onJoinExisting: (issueId: string) => void;
  onProceedAnyway: () => void;
  isJoining: boolean;
}

export default function DuplicateAlert({
  duplicateIssue,
  similarityScore,
  reason,
  onJoinExisting,
  onProceedAnyway,
  isJoining
}: DuplicateAlertProps) {
  return (
    <div className="bg-amber-50 border-2 border-amber-400/40 rounded-3xl p-5 shadow-xl shadow-amber-900/5 space-y-4 relative overflow-hidden animate-slide-up">
      
      {/* Spark Warning HUD */}
      <div className="flex items-start space-x-3">
        <div className="h-9 w-9 rounded-xl bg-amber-500 flex items-center justify-center text-white shrink-0 shadow-md shadow-amber-500/20">
          <AlertCircle className="h-5.5 w-5.5" />
        </div>
        <div>
          <div className="flex items-center space-x-1.5">
            <h3 className="text-sm font-extrabold text-amber-800">Duplicate Complaint Spotted</h3>
            <span className="text-[9px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
              {similarityScore}% Match
            </span>
          </div>
          <p className="text-[10.5px] text-amber-700 font-light mt-0.5 leading-snug">
            {reason}
          </p>
        </div>
      </div>

      {/* Existing Complaint Spotlight */}
      <div className="bg-white border border-amber-100 p-3.5 rounded-2xl space-y-2 shadow-xs">
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Existing Active Report</span>
        <h4 className="text-xs font-bold text-slate-800">{duplicateIssue.title}</h4>
        
        <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1 border-t border-slate-50">
          <span>Landmark: {duplicateIssue.landmark}</span>
          <span className="capitalize font-bold bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-md text-[9px]">
            {duplicateIssue.status.replace("_", " ")}
          </span>
        </div>

        <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
          <span>Community strength: {duplicateIssue.upvotes + duplicateIssue.confirmations} confirmations</span>
        </div>
      </div>

      {/* CTAs */}
      <div className="space-y-2 pt-1">
        <button
          id="btn-join-duplicate"
          onClick={() => onJoinExisting(duplicateIssue.id)}
          disabled={isJoining}
          className="w-full bg-amber-500 hover:bg-amber-600 text-white py-3 px-4 rounded-2xl text-xs font-extrabold shadow-md shadow-amber-500/25 transition-all duration-200 flex items-center justify-center space-x-2"
        >
          {isJoining ? (
            <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <ShieldCheck className="h-4.5 w-4.5" />
              <span>Upvote & Join Existing Complaint</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <button
          id="btn-ignore-duplicate"
          onClick={onProceedAnyway}
          disabled={isJoining}
          className="w-full text-center text-[11px] font-bold text-amber-700 hover:text-amber-800 hover:underline py-1"
        >
          No, this is a completely different issue. Proceed anyway.
        </button>
      </div>

    </div>
  );
}
