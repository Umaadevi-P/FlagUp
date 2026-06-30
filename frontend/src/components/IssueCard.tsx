import React, { useState, useEffect } from "react";
import { 
  Trash2, Droplets, Waves, Lightbulb, Footprints, AlertTriangle, 
  MapPin, ShieldCheck, ThumbsUp, Calendar, X, Clock, HelpCircle, 
  User, CheckCircle, Info, CornerDownRight, ChevronRight, Activity,
  ArrowLeft
} from "lucide-react";
import { CivicIssue } from "../data/mockIssues";
import { formatDate, getSeverityStyle, getStatusDetails } from "../utils/formatters";
import StatusTimeline from "./StatusTimeline";

interface IssueCardProps {
  key?: string;
  issue: CivicIssue;
  onUpvote: (id: string) => void;
  onConfirm: (id: string) => void;
  onUpdateStatus?: (id: string, newStatus: CivicIssue["status"]) => void;
  showTimeline?: boolean;
  role: "user" | "officer";
}

export default function IssueCard({ 
  issue, 
  onUpvote, 
  onConfirm, 
  onUpdateStatus,
  showTimeline = false,
  role
}: IssueCardProps) {
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    if (detailOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [detailOpen]);

  // Map category ID to dynamic Lucide icon
  const getCategoryIcon = (category: string) => {
    const iconClass = "h-4 w-4";
    switch (category) {
      case "potholes":
        return <AlertTriangle className={iconClass} />;
      case "garbage":
        return <Trash2 className={iconClass} />;
      case "water_leakage":
        return <Droplets className={iconClass} />;
      case "drainage":
        return <Waves className={iconClass} />;
      case "streetlights":
        return <Lightbulb className={iconClass} />;
      case "footpath":
        return <Footprints className={iconClass} />;
      default:
        return <AlertTriangle className={iconClass} />;
    }
  };

  const severityColors = getSeverityStyle(issue.severity);
  const statusDetails = getStatusDetails(issue.status);

  // Status colors list
  const statusColors: Record<string, string> = {
    submitted: "bg-blue-50 text-blue-700 border-blue-200",
    verified: "bg-emerald-50 text-emerald-700 border-emerald-200",
    assigned: "bg-purple-50 text-purple-700 border-purple-200",
    in_progress: "bg-amber-50 text-amber-700 border-amber-200",
    resolved: "bg-teal-50 text-teal-700 border-teal-200",
  };

  // Total support verifications (upvotes + confirmations)
  const totalSupport = issue.upvotes + (issue.confirmations || 0);

  return (
    <>
      {/* 1. Compact Card Layout */}
      <div 
        id={`issue-compact-${issue.id}`}
        onClick={() => setDetailOpen(true)}
        className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs hover:border-emerald-500/25 hover:shadow-md transition-all duration-300 flex flex-col cursor-pointer max-w-md mx-auto"
      >
        {/* Compact header info and status */}
        <div className="flex items-center justify-between p-3.5 pb-2 border-b border-slate-50">
          <div className="flex items-center space-x-1.5 min-w-0">
            <span className={`h-2 w-2 rounded-full ${issue.severity === "high" ? "bg-red-500 animate-pulse" : "bg-amber-400"}`} />
            <span className="text-[10px] font-mono text-slate-400 font-semibold">{issue.trackingId}</span>
            <span className="text-[10px] text-slate-400 font-light truncate">{formatDate(issue.createdAt)}</span>
          </div>
          <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${statusColors[issue.status]}`}>
            {statusDetails.label}
          </span>
        </div>

        {/* Mid layout of compact card */}
        <div className="p-3.5 flex space-x-3.5 items-start">
          {/* Small thumbnail */}
          <div className="h-16 w-16 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200/40 relative">
            <img 
              src={issue.imageUrl} 
              alt={issue.title} 
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center space-x-1 text-[9.5px] font-bold text-emerald-600 uppercase tracking-wider capitalize">
              {getCategoryIcon(issue.category)}
              <span>{issue.category.replace("_", " ")}</span>
            </div>
            <h4 className="text-[12.5px] font-extrabold text-slate-800 tracking-tight leading-tight line-clamp-1">
              {issue.title}
            </h4>
            <div className="flex items-center text-[10.5px] text-slate-400 truncate">
              <MapPin className="h-3 w-3 text-red-500 mr-1 shrink-0" />
              <span className="truncate font-light">{issue.landmark}</span>
            </div>
          </div>
          
          <ChevronRight className="h-4 w-4 text-slate-300 shrink-0 self-center" />
        </div>

        {/* Compact card footer with metrics */}
        <div className="px-3.5 py-2.5 bg-slate-50/50 flex justify-between items-center text-[10px] text-slate-500 border-t border-slate-50">
          <span className="truncate max-w-[210px] font-light">
            Dept: <b className="text-slate-700 font-semibold truncate">{issue.suggestedDepartment.replace("Department", "").replace("Division", "")}</b>
          </span>
          <span className="font-bold text-emerald-600 shrink-0 bg-emerald-50 px-2 py-0.5 rounded-full text-[9px]">
            {totalSupport} Backers
          </span>
        </div>
      </div>

      {/* 2. Full-Page Detail Layout (No floating popup, feels like a real page) */}
      {detailOpen && (
        <div className="fixed inset-0 z-50 bg-slate-50 flex flex-col overflow-y-auto pb-24 animate-fade-in select-none">
          
          {/* Sticky Top Navigation Bar */}
          <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-4 py-3.5 flex items-center justify-between shadow-xs">
            <div className="flex items-center space-x-3">
              <button
                id={`btn-close-page-${issue.id}`}
                onClick={() => setDetailOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h3 className="text-xs font-black text-slate-800">Grievance Details</h3>
                <p className="text-[10px] text-slate-400 font-mono tracking-wider leading-none mt-0.5">{issue.trackingId}</p>
              </div>
            </div>
            <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded border tracking-wider leading-none ${statusColors[issue.status]}`}>
              {statusDetails.label}
            </span>
          </div>

          {/* Scrollable Page Body */}
          <div className="flex-1 w-full max-w-md mx-auto bg-white flex flex-col">
            
            {/* Visual Hero Area */}
            <div className="relative h-60 w-full bg-slate-100 overflow-hidden border-b border-slate-100">
              <img 
                src={issue.imageUrl} 
                alt={issue.title} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent pointer-events-none" />
              
              <div className="absolute bottom-4 left-4 text-white">
                <span className="text-[9px] tracking-wider uppercase font-mono bg-emerald-500 px-2 py-0.5 rounded font-bold">
                  {issue.trackingId}
                </span>
                <p className="text-[10px] text-slate-200 mt-1">{formatDate(issue.createdAt)}</p>
              </div>

              {/* Severity overlay badge */}
              <div className="absolute top-4 left-4">
                <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border shadow-sm ${severityColors.bg} ${severityColors.text} ${severityColors.border}`}>
                  {issue.severity} Severity
                </span>
              </div>
            </div>

            {/* Core details information section */}
            <div className="p-5 space-y-5 flex-1">
              {/* Category tag */}
              <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-600 capitalize">
                {getCategoryIcon(issue.category)}
                <span>{issue.category.replace("_", " ")}</span>
              </div>

              {/* Title & description */}
              <div className="space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900 tracking-tight leading-snug">
                  {issue.title}
                </h2>
                <p className="text-xs text-slate-500 font-light leading-relaxed">
                  {issue.description}
                </p>
              </div>

              {/* Address / Landmark information */}
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-2.5 text-[11.5px]">
                <div className="flex items-start space-x-2 text-slate-700">
                  <MapPin className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold block">Landmark / Street Address</span>
                    <span className="text-slate-500 font-light leading-normal">{issue.landmark}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200/50 pl-6 text-[10.5px] text-slate-500">
                  <span>City: <b className="text-slate-800 font-bold">{issue.city}</b></span>
                  <span>Ward: <b className="text-slate-800 font-bold">{issue.ward}</b></span>
                </div>
              </div>

              {/* SLA Timeline status map */}
              <div className="bg-slate-50/50 border border-slate-100 p-4 rounded-2xl space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Civic Resolution Progress</span>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${statusColors[issue.status]}`}>
                    {statusDetails.label}
                  </span>
                </div>
                
                <div className="pt-2">
                  <StatusTimeline timeline={issue.timeline} currentStatus={issue.status} />
                </div>
              </div>

              {/* Officer Controls (Rendered for officers only) */}
              {role === "officer" && onUpdateStatus && (
                <div className="bg-slate-900 text-white p-4.5 rounded-2.5xl space-y-3.5">
                  <div className="flex items-center space-x-1.5">
                    <Activity className="h-4.5 w-4.5 text-teal-400" />
                    <span className="text-xs font-bold">Officer Status Controls</span>
                  </div>
                  
                  <div>
                    <label htmlFor={`officer-status-select-${issue.id}`} className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Update Resolution Progress State
                    </label>
                    <select
                      id={`officer-status-select-${issue.id}`}
                      value={issue.status}
                      onChange={(e) => onUpdateStatus(issue.id, e.target.value as CivicIssue["status"])}
                      className="w-full text-xs font-bold bg-slate-800 text-white border border-slate-700 rounded-xl p-2.5 focus:outline-none cursor-pointer"
                    >
                      <option value="submitted">Submitted (Reviewing)</option>
                      <option value="verified">Verified (Approved)</option>
                      <option value="assigned">Assigned to Crew</option>
                      <option value="in_progress">In Progress (Active)</option>
                      <option value="resolved">Resolved (Completed)</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Responsible Department */}
              <div className="flex items-start text-xs text-slate-500 pl-1">
                <CornerDownRight className="h-4 w-4 text-emerald-500 mr-1.5 shrink-0" />
                <div>
                  <span className="font-semibold text-slate-400 uppercase tracking-wide text-[9px] block">Responsible Department</span>
                  <span className="text-slate-800 font-extrabold">{issue.suggestedDepartment}</span>
                </div>
              </div>

              {/* Bottom Actions Row */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex flex-col text-left">
                  <span className="text-xs font-black text-slate-800">{totalSupport} Backers</span>
                  <span className="text-[9.5px] text-slate-400 font-light">Supporting this claim</span>
                </div>

                <div className="flex items-center space-x-2">
                  {role === "user" ? (
                    <button
                      id={`page-btn-upvote-${issue.id}`}
                      onClick={() => onUpvote(issue.id)}
                      className={`px-4.5 py-2.5 rounded-xl text-xs font-bold border flex items-center space-x-2 transition-all cursor-pointer ${
                        issue.userHasUpvoted 
                          ? "bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/25" 
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>{issue.userHasUpvoted ? "Upvoted" : `Upvote (${issue.upvotes})`}</span>
                    </button>
                  ) : (
                    <button
                      id={`page-btn-officer-confirm-${issue.id}`}
                      onClick={() => onConfirm(issue.id)}
                      className={`px-4.5 py-2.5 rounded-xl text-xs font-bold border flex items-center space-x-2 transition-all cursor-pointer ${
                        issue.userHasConfirmed 
                          ? "bg-teal-600 border-teal-600 text-white" 
                          : "bg-teal-50 hover:bg-teal-100 border-teal-100 text-teal-700"
                      }`}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>{issue.userHasConfirmed ? "Officer Verified" : "Officer Confirm"}</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
}
