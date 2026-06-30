import React from "react";
import { Camera, ClipboardList, Users, Sparkles, FlameKindling, ShieldAlert, CheckCircle, ThumbsUp } from "lucide-react";
import { CivicIssue } from "../data/mockIssues";
import { DashboardStats } from "../services/api";
import StatsCards from "./StatsCards";

interface DashboardProps {
  onNavigate: (tab: any) => void;
  stats: DashboardStats;
  recentIssues: CivicIssue[];
  onUpvote: (id: string) => void;
  onConfirm: (id: string) => void;
  selectedCity: string;
  role: "user" | "officer";
}

export default function Dashboard({
  onNavigate,
  stats,
  recentIssues,
  onUpvote,
  onConfirm,
  selectedCity,
  role
}: DashboardProps) {
  // Find highest priority pending reports for "Most Urgent Cases" carousel/cards
  const urgentIssues = recentIssues
    .filter((issue) => issue.severity === "high" && issue.status !== "resolved")
    .slice(0, 2);

  return (
    <div className="space-y-6 pb-24">
      
      {/* Warm Swachh Bharat Branding Hero Greeting Card */}
      <div className="bg-gradient-to-tr from-slate-900 to-slate-800 text-white rounded-3xl p-5 shadow-xl relative overflow-hidden">
        {/* Abstract background decorative blobs */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-primary/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/10 rounded-full blur-xl pointer-events-none" />

        <div className="relative space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-500/30 flex items-center space-x-1">
              <Sparkles className="h-3 w-3 fill-emerald-300" />
              <span>Satyameva Jayate</span>
            </span>
            <span className="text-[10px] text-slate-300 font-mono">UTC {new Date().toISOString().substring(11, 16)}</span>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-extrabold tracking-tight brand-font">
              Clean, Safer Municipalities
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed font-light">
              FlagUp empowers Indian citizens to directly capture, verify, and escalate municipal issues to local ward councilors.
            </p>
          </div>

          {/* Quick Stats Highlight overlay strip */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-white/5 border border-white/10 p-2 rounded-xl flex items-center space-x-2">
              <div className="h-7 w-7 rounded-lg bg-emerald-500/20 flex items-center justify-center text-primary">
                <CheckCircle className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-medium">Auto Resolved</p>
                <p className="text-sm font-bold">{stats.resolved} complaints</p>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 p-2 rounded-xl flex items-center space-x-2">
              <div className="h-7 w-7 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-medium">Nearby Area</p>
                <p className="text-sm font-bold">{selectedCity}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Rapid Action Deck */}
      <div className="space-y-2.5">
        <h2 className="text-xs font-bold text-slate-500 tracking-wider uppercase pl-1.5">Rapid Action Deck</h2>
        <div className="grid grid-cols-3 gap-2.5">
          
          {/* Report Button */}
          <button
            id="btn-nav-report"
            onClick={() => onNavigate("report")}
            className="bg-white border border-slate-100 hover:border-primary/50 hover:bg-slate-50/50 p-4 rounded-2.5xl flex flex-col items-center text-center shadow-xs transition-all duration-300 group"
          >
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-primary to-accent text-white flex items-center justify-center shadow-md shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
              <Camera className="h-5.5 w-5.5" />
            </div>
            <span className="text-xs font-extrabold text-slate-800 mt-2 leading-tight">File Report</span>
            <span className="text-[9px] text-slate-400 font-light mt-0.5">Camera / AI</span>
          </button>

          {/* Feed Button */}
          <button
            id="btn-nav-feed"
            onClick={() => onNavigate("feed")}
            className="bg-white border border-slate-100 hover:border-primary/50 hover:bg-slate-50/50 p-4 rounded-2.5xl flex flex-col items-center text-center shadow-xs transition-all duration-300 group"
          >
            <div className="h-11 w-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
              <Users className="h-5.5 w-5.5" />
            </div>
            <span className="text-xs font-extrabold text-slate-800 mt-2 leading-tight">Civic Feed</span>
            <span className="text-[9px] text-slate-400 font-light mt-0.5">Vote & Verify</span>
          </button>

          {/* Track Button */}
          <button
            id="btn-nav-track"
            onClick={() => onNavigate("track")}
            className="bg-white border border-slate-100 hover:border-primary/50 hover:bg-slate-50/50 p-4 rounded-2.5xl flex flex-col items-center text-center shadow-xs transition-all duration-300 group"
          >
            <div className="h-11 w-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
              <ClipboardList className="h-5.5 w-5.5" />
            </div>
            <span className="text-xs font-extrabold text-slate-800 mt-2 leading-tight">My Issues</span>
            <span className="text-[9px] text-slate-400 font-light mt-0.5">Track SLA</span>
          </button>

        </div>
      </div>

      {/* Statistics Cards dashboard */}
      <div className="space-y-2.5">
        <h2 className="text-xs font-bold text-slate-500 tracking-wider uppercase pl-1.5">Municipality KPI Performance</h2>
        <StatsCards stats={stats} />
      </div>

      {/* Critical/High Urgency Local Complaints Carousel list */}
      {urgentIssues.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between pl-1">
            <h2 className="text-xs font-bold text-slate-500 tracking-wider uppercase flex items-center">
              <FlameKindling className="h-4 w-4 text-red-500 mr-1 animate-pulse" />
              High Urgency Nearby Cases ({urgentIssues.length})
            </h2>
            <button
              id="btn-view-all-feed"
              onClick={() => onNavigate("feed")}
              className="text-[10px] font-bold text-primary hover:underline"
            >
              See All
            </button>
          </div>

          <div className="space-y-3">
            {urgentIssues.map((issue) => (
              <div
                key={issue.id}
                className="bg-white border border-red-100 rounded-2xl p-3.5 shadow-xs flex items-center justify-between space-x-3 hover:bg-slate-50/30 transition-all duration-200"
              >
                <img
                  src={issue.imageUrl}
                  alt={issue.title}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-100 border border-slate-100"
                />
                
                <div className="flex-1 min-w-0">
                  <span className="text-[9px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-sm capitalize">
                    {issue.category.replace("_", " ")}
                  </span>
                  <h4 className="text-[11.5px] font-bold text-slate-800 truncate mt-1">
                    {issue.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 truncate font-light mt-0.5">
                    {issue.landmark} • {issue.city}
                  </p>
                </div>

                <div className="flex flex-col items-center shrink-0">
                  <button
                    id={`btn-dashboard-upvote-${issue.id}`}
                    onClick={() => onUpvote(issue.id)}
                    className={`h-8 w-8 rounded-full border flex items-center justify-center transition-all duration-200 ${
                      issue.userHasUpvoted
                        ? "bg-primary border-primary text-white"
                        : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-[9px] text-slate-500 font-bold mt-1">
                    {issue.upvotes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
