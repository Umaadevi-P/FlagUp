import React from "react";
import { Check, Clock, User, ShieldAlert, CheckCircle, TrendingUp } from "lucide-react";
import { getStatusDetails } from "../utils/formatters";

interface TimelineItem {
  status: "submitted" | "verified" | "assigned" | "in_progress" | "resolved";
  date: string;
  description: string;
  active: boolean;
}

interface StatusTimelineProps {
  timeline: TimelineItem[];
  currentStatus: string;
}

export default function StatusTimeline({ timeline, currentStatus }: StatusTimelineProps) {
  
  const getStepIcon = (status: string, active: boolean) => {
    const iconClass = `h-4 w-4 ${active ? "text-white" : "text-slate-400"}`;
    switch (status) {
      case "submitted":
        return <Clock className={iconClass} />;
      case "verified":
        return <Check className={iconClass} />;
      case "assigned":
        return <User className={iconClass} />;
      case "in_progress":
        return <TrendingUp className={iconClass} />;
      case "resolved":
        return <CheckCircle className={iconClass} />;
      default:
        return <ShieldAlert className={iconClass} />;
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-100/50 p-4 rounded-2xl space-y-4">
      <div className="flex justify-between items-center border-b border-slate-200/50 pb-2.5">
        <h4 className="text-xs font-bold text-slate-700 tracking-wide uppercase">Processing Milestones</h4>
        <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200/50 px-2 py-0.5 rounded-full font-bold">
          SLA Tracker Active
        </span>
      </div>

      <div className="relative pl-6 space-y-5">
        {/* Vertical dotted connector line */}
        <div className="absolute left-3 top-2 bottom-2 w-0.5 border-l border-dashed border-slate-200" />

        {timeline.map((step, idx) => {
          const isCompleted = step.active;
          const isCurrent = currentStatus === step.status;

          return (
            <div key={idx} className="relative flex flex-col items-start">
              
              {/* Step indicator circle */}
              <div className={`absolute -left-5 top-0.5 h-6.5 w-6.5 rounded-full flex items-center justify-center border transition-all duration-300 ${
                isCompleted 
                  ? "bg-primary border-primary shadow-sm shadow-primary/20 scale-110" 
                  : isCurrent 
                  ? "bg-amber-400 border-amber-400 shadow-sm scale-115"
                  : "bg-white border-slate-200"
              }`}>
                {getStepIcon(step.status, isCompleted)}
              </div>

              {/* Step label, date and description */}
              <div className="pl-4">
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-bold capitalize ${
                    isCompleted ? "text-slate-800" : isCurrent ? "text-amber-600" : "text-slate-400"
                  }`}>
                    {step.status.replace("_", " ")}
                  </span>
                  
                  {/* Date Badge */}
                  <span className="text-[9px] text-slate-400 bg-white border border-slate-100 px-1.5 py-0.5 rounded-md">
                    {step.date}
                  </span>
                </div>
                
                <p className={`text-[11px] mt-0.5 ${
                  isCompleted ? "text-slate-600 font-normal" : "text-slate-400 font-light"
                }`}>
                  {step.description}
                </p>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
