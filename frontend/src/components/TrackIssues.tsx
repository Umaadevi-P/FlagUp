import React, { useState } from "react";
import { ClipboardList, AlertCircle, FileText, BookmarkCheck, ArrowRight, CheckCircle2, ShieldCheck, Briefcase } from "lucide-react";
import { CivicIssue } from "../data/mockIssues";
import IssueCard from "./IssueCard";

interface TrackIssuesProps {
  issues: CivicIssue[];
  userReportedIds: string[];
  userUpvotedIds: string[];
  userConfirmedIds: string[];
  onUpvote: (id: string) => void;
  onConfirm: (id: string) => void;
  onUpdateStatus?: (id: string, newStatus: CivicIssue["status"]) => void;
  onNavigateToReport: () => void;
  role: "user" | "officer";
}

type TrackTabType = "filed" | "supported";
type OfficerTrackTabType = "assigned" | "pending" | "resolved";

export default function TrackIssues({
  issues,
  userReportedIds,
  userUpvotedIds,
  userConfirmedIds,
  onUpvote,
  onConfirm,
  onUpdateStatus,
  onNavigateToReport,
  role
}: TrackIssuesProps) {
  const [activeSubTab, setActiveSubTab] = useState<TrackTabType>("filed");
  const [officerSubTab, setOfficerSubTab] = useState<OfficerTrackTabType>("assigned");

  // User list filters
  const filedIssues = issues.filter(issue => userReportedIds.includes(issue.id));
  const supportedIssues = issues.filter(issue => 
    (userUpvotedIds.includes(issue.id) || userConfirmedIds.includes(issue.id)) && 
    !userReportedIds.includes(issue.id)
  );

  // Officer list filters
  const assignedIssues = issues.filter(issue => issue.status === "assigned" || issue.status === "in_progress");
  const pendingIssues = issues.filter(issue => issue.status === "submitted" || issue.status === "verified");
  const resolvedIssues = issues.filter(issue => issue.status === "resolved");

  return (
    <div className="space-y-4 pb-24 max-w-md mx-auto">
      
      {/* 1. RENDER CITIZEN TRACKER VIEW */}
      {role === "user" && (
        <>
          {/* Header and counter details */}
          <div className="flex items-center justify-between pl-1">
            <div className="flex items-center space-x-1.5">
              <div className="h-8 w-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">Personal SLA Tracker</h2>
                <p className="text-[10px] text-slate-400 font-medium">Observe repair crew milestones</p>
              </div>
            </div>
          </div>

          {/* Sub tabs: Filed vs Supported */}
          <div className="bg-slate-100 border border-slate-200/40 p-1 rounded-2xl flex">
            {/* Filed tab */}
            <button
              id="btn-subtab-filed"
              onClick={() => setActiveSubTab("filed")}
              className={`flex-1 text-center py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                activeSubTab === "filed"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>My Reports ({filedIssues.length})</span>
            </button>

            {/* Supported tab */}
            <button
              id="btn-subtab-supported"
              onClick={() => setActiveSubTab("supported")}
              className={`flex-1 text-center py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                activeSubTab === "supported"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              <span>Backed By Me ({supportedIssues.length})</span>
            </button>
          </div>

          {/* Render citizen list */}
          {activeSubTab === "filed" ? (
            filedIssues.length > 0 ? (
              <div className="space-y-4">
                {filedIssues.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    onUpvote={onUpvote}
                    onConfirm={onConfirm}
                    onUpdateStatus={onUpdateStatus}
                    showTimeline={true}
                    role={role}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-xs text-center space-y-4 max-w-sm mx-auto my-4">
                <div className="mx-auto h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold text-slate-800 font-sans">No Filed Grievances</h4>
                  <p className="text-[11px] text-slate-400 leading-normal font-light">
                    You have not filed any complaints yet in this browser session. Notice a pothole or water leak nearby?
                  </p>
                </div>
                <button
                  id="btn-start-report-cta"
                  onClick={onNavigateToReport}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-2xl text-xs font-bold shadow-sm transition-colors flex items-center justify-center space-x-1.5"
                >
                  <span>Report An Issue Now</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          ) : (
            supportedIssues.length > 0 ? (
              <div className="space-y-4">
                {supportedIssues.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    onUpvote={onUpvote}
                    onConfirm={onConfirm}
                    onUpdateStatus={onUpdateStatus}
                    showTimeline={true}
                    role={role}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-xs text-center space-y-4 max-w-sm mx-auto my-4">
                <div className="mx-auto h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold text-slate-800">No Supported Claims</h4>
                  <p className="text-[11px] text-slate-400 leading-normal font-light">
                    You haven't backed any existing municipal claims yet. Upvote cases in the Community Feed to track their repairs here.
                  </p>
                </div>
              </div>
            )
          )}
        </>
      )}

      {/* 2. RENDER OFFICER TRACKER VIEW */}
      {role === "officer" && (
        <>
          {/* Header */}
          <div className="flex items-center justify-between pl-1">
            <div className="flex items-center space-x-1.5">
              <div className="h-8 w-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">Assignment Control Board</h2>
                <p className="text-[10px] text-slate-400 font-medium">Municipal engineering dispatch & verifications</p>
              </div>
            </div>
          </div>

          {/* Officer Sub tabs */}
          <div className="bg-slate-100 border border-slate-200/40 p-1 rounded-2xl flex">
            {/* Assigned to crew */}
            <button
              id="btn-officer-assigned"
              onClick={() => setOfficerSubTab("assigned")}
              className={`flex-1 text-[10.5px] text-center py-2 rounded-xl font-bold transition-all flex items-center justify-center space-x-1 ${
                officerSubTab === "assigned"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <span>Workload ({assignedIssues.length})</span>
            </button>

            {/* Pending */}
            <button
              id="btn-officer-pending"
              onClick={() => setOfficerSubTab("pending")}
              className={`flex-1 text-[10.5px] text-center py-2 rounded-xl font-bold transition-all flex items-center justify-center space-x-1 ${
                officerSubTab === "pending"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <span>Submitted ({pendingIssues.length})</span>
            </button>

            {/* Resolved */}
            <button
              id="btn-officer-resolved"
              onClick={() => setOfficerSubTab("resolved")}
              className={`flex-1 text-[10.5px] text-center py-2 rounded-xl font-bold transition-all flex items-center justify-center space-x-1 ${
                officerSubTab === "resolved"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <span>Resolved ({resolvedIssues.length})</span>
            </button>
          </div>

          {/* Render officer selected list */}
          {officerSubTab === "assigned" && (
            assignedIssues.length > 0 ? (
              <div className="space-y-4">
                {assignedIssues.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    onUpvote={onUpvote}
                    onConfirm={onConfirm}
                    onUpdateStatus={onUpdateStatus}
                    showTimeline={true}
                    role={role}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center p-8 bg-white border border-slate-100 rounded-3xl text-xs text-slate-400 font-light">
                No active repair jobs assigned currently.
              </div>
            )
          )}

          {/* Pending Verification list */}
          {officerSubTab === "pending" && (
            pendingIssues.length > 0 ? (
              <div className="space-y-4">
                {pendingIssues.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    onUpvote={onUpvote}
                    onConfirm={onConfirm}
                    onUpdateStatus={onUpdateStatus}
                    showTimeline={true}
                    role={role}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center p-8 bg-white border border-slate-100 rounded-3xl text-xs text-slate-400 font-light">
                No complaints are currently awaiting review.
              </div>
            )
          )}

          {/* Resolved list */}
          {officerSubTab === "resolved" && (
            resolvedIssues.length > 0 ? (
              <div className="space-y-4">
                {resolvedIssues.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    onUpvote={onUpvote}
                    onConfirm={onConfirm}
                    onUpdateStatus={onUpdateStatus}
                    showTimeline={true}
                    role={role}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center p-8 bg-white border border-slate-100 rounded-3xl text-xs text-slate-400 font-light">
                No cases have been resolved in this division yet.
              </div>
            )
          )}
        </>
      )}

    </div>
  );
}
