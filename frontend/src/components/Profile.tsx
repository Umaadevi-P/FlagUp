import React, { useState } from "react";
import { User, Briefcase, FileText, CheckCircle2, Bookmark, Clock, ArrowRight, LogOut, UploadCloud, ShieldCheck } from "lucide-react";
import { CivicIssue } from "../data/mockIssues";

interface ProfileProps {
  role: "user" | "officer";
  issues: CivicIssue[];
  userReportedIds: string[];
  userUpvotedIds: string[];
  userConfirmedIds: string[];
  onLogout: () => void;
  onNavigateToTab: (tab: any) => void;
  onTriggerAnnouncementModal?: () => void;
  selectedCity: string;
}

export default function Profile({
  role,
  issues,
  userReportedIds,
  userUpvotedIds,
  userConfirmedIds,
  onLogout,
  onNavigateToTab,
  onTriggerAnnouncementModal,
  selectedCity
}: ProfileProps) {
  const [activeSubTab, setActiveSubTab] = useState<"filed" | "supported">("filed");

  // Filter lists for user
  const userFiled = issues.filter((i) => userReportedIds.includes(i.id));
  const userSupported = issues.filter(
    (i) => (userUpvotedIds.includes(i.id) || userConfirmedIds.includes(i.id)) && !userReportedIds.includes(i.id)
  );

  // Filter lists for officer
  const officerAssigned = issues.filter((i) => i.status === "assigned" || i.status === "in_progress");
  const officerPendingConfirm = issues.filter((i) => i.status === "submitted" || i.status === "verified");
  const officerResolved = issues.filter((i) => i.status === "resolved");

  return (
    <div className="space-y-6 pb-24 max-w-md mx-auto animate-fade-in">
      
      {/* Header Profile Identity block */}
      <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-xs relative overflow-hidden flex items-center space-x-4">
        <div className={`h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 text-white ${
          role === "user" 
            ? "bg-gradient-to-tr from-emerald-500 to-teal-500" 
            : "bg-gradient-to-tr from-teal-500 to-cyan-600"
        }`}>
          {role === "user" ? <User className="h-7 w-7" /> : <Briefcase className="h-7 w-7" />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-1.5">
            <h3 className="text-sm font-extrabold text-slate-800 truncate">
              {role === "user" ? "Citizen Contributor" : "Officer R. K. Prasad"}
            </h3>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
              role === "user" ? "bg-emerald-50 text-emerald-700" : "bg-teal-50 text-teal-700"
            }`}>
              {role === "user" ? "Verified User" : "Ward Supervisor"}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium tracking-wide font-mono mt-0.5">
            {role === "user" ? "ID: CIT-904128" : "EMP: MUNI-482012"}
          </p>
          <p className="text-[10px] text-slate-500 font-light mt-0.5">
            {role === "user" 
              ? `${selectedCity === "All Cities" ? "Bengaluru" : selectedCity} Urban Sub-division` 
              : `${selectedCity === "All Cities" ? "Bengaluru" : selectedCity} Municipal Office • PWD`}
          </p>
        </div>

        {/* Logout switch action */}
        <button
          id="btn-logout"
          onClick={onLogout}
          className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          title="Switch role"
        >
          <LogOut className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* RENDER USER PROFILE DETAILS */}
      {role === "user" && (
        <div className="space-y-4">
          
          {/* Activity summary tiles */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white border border-slate-100 p-3.5 rounded-2xl">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Grievances Filed</span>
              <span className="text-xl font-black text-slate-800 block mt-0.5">{userFiled.length}</span>
              <span className="text-[9px] text-emerald-600 mt-1 block">SLA tracked active</span>
            </div>
            <div className="bg-white border border-slate-100 p-3.5 rounded-2xl">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Claims Backed</span>
              <span className="text-xl font-black text-slate-800 block mt-0.5">{userSupported.length}</span>
              <span className="text-[9px] text-teal-600 mt-1 block">Upvotes & verifications</span>
            </div>
          </div>

          {/* Activity Switch List tab */}
          <div className="bg-slate-100 p-1 rounded-xl flex border border-slate-200/40">
            <button
              id="subtab-user-filed"
              onClick={() => setActiveSubTab("filed")}
              className={`flex-1 text-center py-2 rounded-lg text-xs font-bold transition-all ${
                activeSubTab === "filed" ? "bg-white text-slate-800 shadow-sm" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              My Reported Cases ({userFiled.length})
            </button>
            <button
              id="subtab-user-supported"
              onClick={() => setActiveSubTab("supported")}
              className={`flex-1 text-center py-2 rounded-lg text-xs font-bold transition-all ${
                activeSubTab === "supported" ? "bg-white text-slate-800 shadow-sm" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Supported Grievances ({userSupported.length})
            </button>
          </div>

          {/* Render List */}
          <div className="space-y-2">
            {activeSubTab === "filed" ? (
              userFiled.length > 0 ? (
                userFiled.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onNavigateToTab("track")}
                    className="bg-white border border-slate-100 p-3 rounded-2xl flex items-center justify-between hover:border-emerald-500/20 transition-all cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-[9px] uppercase font-bold text-slate-400 font-mono">{item.trackingId}</span>
                      <h4 className="text-xs font-bold text-slate-700 truncate">{item.title}</h4>
                      <p className="text-[10px] text-slate-400 truncate">{item.landmark}</p>
                    </div>
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 shrink-0">
                      {item.status.replace("_", " ")}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center p-6 bg-white border border-slate-100 rounded-2xl text-xs text-slate-400 font-light">
                  You have not reported any issues yet.
                </div>
              )
            ) : (
              userSupported.length > 0 ? (
                userSupported.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onNavigateToTab("track")}
                    className="bg-white border border-slate-100 p-3 rounded-2xl flex items-center justify-between hover:border-teal-500/20 transition-all cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-[9px] uppercase font-bold text-slate-400 font-mono">{item.trackingId}</span>
                      <h4 className="text-xs font-bold text-slate-700 truncate">{item.title}</h4>
                      <p className="text-[10px] text-slate-400 truncate">{item.landmark}</p>
                    </div>
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded bg-teal-50 text-teal-700 shrink-0">
                      {item.status.replace("_", " ")}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center p-6 bg-white border border-slate-100 rounded-2xl text-xs text-slate-400 font-light">
                  You have not supported any issues yet.
                </div>
              )
            )}
          </div>

        </div>
      )}

      {/* RENDER OFFICER PROFILE DETAILS */}
      {role === "officer" && (
        <div className="space-y-4">
          
          {/* Practical Metrics cards */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white border border-slate-100 p-3 rounded-2xl text-center">
              <span className="text-[9px] text-slate-400 uppercase font-semibold">Assigned</span>
              <span className="text-lg font-black text-slate-700 block mt-0.5">{officerAssigned.length}</span>
            </div>
            <div className="bg-white border border-slate-100 p-3 rounded-2xl text-center">
              <span className="text-[9px] text-slate-400 uppercase font-semibold">Pending</span>
              <span className="text-lg font-black text-amber-600 block mt-0.5">{officerPendingConfirm.length}</span>
            </div>
            <div className="bg-white border border-slate-100 p-3 rounded-2xl text-center">
              <span className="text-[9px] text-slate-400 uppercase font-semibold">Resolved</span>
              <span className="text-lg font-black text-emerald-600 block mt-0.5">{officerResolved.length}</span>
            </div>
          </div>

          {/* Quick Announcement action block */}
          <div className="bg-slate-900 text-white p-4.5 rounded-3xl space-y-3.5">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-extrabold tracking-wider uppercase text-slate-400">Officer Utilities</span>
            </div>
            <button
              id="btn-trigger-announcement"
              onClick={() => onNavigateToTab("upload")}
              className="w-full bg-gradient-to-r from-secondary to-teal-500 hover:from-teal-500 hover:to-teal-600 text-white text-[11px] font-bold py-2.5 px-3 rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-md shadow-teal-500/10"
            >
              <UploadCloud className="h-4 w-4 shrink-0" />
              <span>Broadcast New Announcement</span>
            </button>
          </div>

          {/* Assigned items breakdown */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Task Workload</h4>
              <button 
                id="btn-goto-officer-track"
                onClick={() => onNavigateToTab("track")} 
                className="text-[10px] font-bold text-teal-600 hover:underline flex items-center"
              >
                <span>Full List</span>
                <ArrowRight className="h-3 w-3 ml-0.5" />
              </button>
            </div>

            <div className="space-y-2">
              {officerAssigned.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  onClick={() => onNavigateToTab("track")}
                  className="bg-white border border-slate-100 p-3.5 rounded-2xl flex items-center justify-between cursor-pointer hover:border-teal-500/20 transition-all"
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <span className="text-[9px] font-bold bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded uppercase">
                      {item.severity} Urgency
                    </span>
                    <h4 className="text-xs font-bold text-slate-800 mt-1 truncate">{item.title}</h4>
                    <p className="text-[10.5px] text-slate-400 truncate">{item.landmark}</p>
                  </div>
                  <span className="text-[9px] font-bold bg-slate-100 text-slate-700 px-2 py-1 rounded">
                    {item.status.replace("_", " ")}
                  </span>
                </div>
              ))}
              {officerAssigned.length === 0 && (
                <div className="text-center p-6 bg-white border border-slate-100 rounded-2xl text-xs text-slate-400 font-light">
                  No active tasks currently assigned.
                </div>
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
