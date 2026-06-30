import React from "react";
import { ShieldCheck, Clock, CheckCircle, Award, Target, Layers } from "lucide-react";
import { DashboardStats } from "../services/api";
import { CATEGORIES } from "../data/categories";

interface StatsCardsProps {
  stats: DashboardStats;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const resolvedPercentage = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
  const pendingPercentage = stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0;

  // Let's pair the categories with colors for display
  const categoryColorMap: Record<string, { bg: string; text: string; fill: string }> = {
    potholes: { bg: "bg-red-50", text: "text-red-700", fill: "bg-red-500" },
    garbage: { bg: "bg-amber-50", text: "text-amber-700", fill: "bg-amber-500" },
    water_leakage: { bg: "bg-blue-50", text: "text-blue-700", fill: "bg-blue-500" },
    drainage: { bg: "bg-purple-50", text: "text-purple-700", fill: "bg-purple-500" },
    streetlights: { bg: "bg-yellow-50", text: "text-yellow-700", fill: "bg-yellow-400" },
    footpath: { bg: "bg-emerald-50", text: "text-emerald-700", fill: "bg-emerald-500" },
    other: { bg: "bg-slate-50", text: "text-slate-700", fill: "bg-slate-500" },
  };

  return (
    <div className="space-y-4">
      {/* KPI Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        
        {/* Total Reported Card */}
        <div className="bg-white border border-slate-100 p-3 rounded-2xl shadow-xs text-center">
          <div className="mx-auto h-8 w-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 mb-1.5">
            <Layers className="h-4 w-4" />
          </div>
          <p className="text-[10px] font-medium text-slate-400">Total Cases</p>
          <p className="text-xl font-bold text-slate-800">{stats.total}</p>
        </div>

        {/* Resolved Card */}
        <div className="bg-white border border-slate-100 p-3 rounded-2xl shadow-xs text-center">
          <div className="mx-auto h-8 w-8 rounded-full bg-emerald-50 flex items-center justify-center text-primary mb-1.5">
            <CheckCircle className="h-4 w-4" />
          </div>
          <p className="text-[10px] font-medium text-slate-400">Resolved</p>
          <p className="text-xl font-bold text-slate-800">{stats.resolved}</p>
          <span className="text-[9px] text-primary font-semibold bg-emerald-50 px-1 py-0.5 rounded-sm">
            {resolvedPercentage}%
          </span>
        </div>

        {/* Pending Card */}
        <div className="bg-white border border-slate-100 p-3 rounded-2xl shadow-xs text-center">
          <div className="mx-auto h-8 w-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 mb-1.5">
            <Clock className="h-4 w-4" />
          </div>
          <p className="text-[10px] font-medium text-slate-400">Pending</p>
          <p className="text-xl font-bold text-slate-800">{stats.pending}</p>
          <span className="text-[9px] text-amber-600 font-semibold bg-amber-50 px-1 py-0.5 rounded-sm">
            {pendingPercentage}%
          </span>
        </div>

      </div>

      {/* Resolution Efficiency Progress Meter */}
      <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center space-x-1.5">
            <Target className="h-4 w-4 text-primary" />
            <span className="text-xs font-semibold text-slate-700">Ward Action Progress</span>
          </div>
          <span className="text-xs font-bold text-slate-800">{resolvedPercentage}% Completed</span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-secondary to-primary h-full rounded-full transition-all duration-500"
            style={{ width: `${resolvedPercentage}%` }}
          />
        </div>
        
        <p className="text-[10px] text-slate-400 mt-1.5">
          Government-assigned turnaround time (SLA) is currently 72 hours per reported case.
        </p>
      </div>

      {/* Category Breakdown list */}
      <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs">
        <h4 className="text-xs font-bold text-slate-700 mb-3 flex items-center">
          <Award className="h-4 w-4 text-primary mr-1.5" />
          Issue Frequency by Category
        </h4>
        <div className="space-y-2.5">
          {CATEGORIES.map((cat) => {
            const count = stats.categoryCounts[cat.id] || 0;
            const percent = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
            const colors = categoryColorMap[cat.id] || categoryColorMap.other;

            return (
              <div key={cat.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-600 flex items-center space-x-1">
                    <span className={`w-2 h-2 rounded-full ${colors.fill}`} />
                    <span>{cat.name}</span>
                  </span>
                  <span className="font-bold text-slate-700">
                    {count} {count === 1 ? "case" : "cases"}
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`${colors.fill} h-full rounded-full`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
