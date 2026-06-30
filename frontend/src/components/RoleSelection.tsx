import React from "react";
import { User, Briefcase } from "lucide-react";
import logoImg from "../assets/logo.png";

interface RoleSelectionProps {
  onSelectRole: (role: "user" | "officer") => void;
}

export default function RoleSelection({ onSelectRole }: RoleSelectionProps) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-6 max-w-md mx-auto select-none">
      
      {/* Header Info */}
      <div className="flex flex-col items-center text-center mt-8 space-y-3">
        <div className="h-14 w-14 rounded-2xl overflow-hidden border border-slate-100 shadow-md shadow-emerald-500/10 bg-white">
          <img src={logoImg} alt="FlagUp Logo" className="h-full w-full object-cover" />
        </div>
        <div className="space-y-1">
          <h2 className="brand-font text-3xl font-extrabold text-slate-800 tracking-tight">
            Flag<span className="text-emerald-500">Up</span>
          </h2>
          <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">
            Municipal Synergy Portal
          </p>
        </div>
      </div>

      {/* Main Choice Cards */}
      <div className="space-y-4 my-auto">
        <div className="space-y-1.5 text-center mb-6">
          <h3 className="text-base font-bold text-slate-700">Select Portal Access Role</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto leading-normal">
            Choose your authentication profile to load your customized dashboard and tools.
          </p>
        </div>

        {/* 2 Square side-by-side buttons with no description */}
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto w-full">
          {/* User Button */}
          <button
            id="btn-login-user"
            onClick={() => onSelectRole("user")}
            className="aspect-square bg-white border border-slate-100 hover:border-emerald-500/50 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer text-center group"
          >
            <div className="h-16 w-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300 mb-3">
              <User className="h-8 w-8" />
            </div>
            <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">
              Citizen Portal
            </span>
          </button>

          {/* Officer Button */}
          <button
            id="btn-login-officer"
            onClick={() => onSelectRole("officer")}
            className="aspect-square bg-white border border-slate-100 hover:border-teal-500/50 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center justify-center p-4 cursor-pointer text-center group"
          >
            <div className="h-16 w-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 group-hover:bg-teal-500 group-hover:text-white transition-all duration-300 mb-3">
              <Briefcase className="h-8 w-8" />
            </div>
            <span className="text-xs font-bold text-slate-800 group-hover:text-teal-600 transition-colors">
              Municipal Officer
            </span>
          </button>
        </div>
      </div>

      {/* Footer info */}
      <div className="text-center text-[10px] text-slate-400 font-mono tracking-wider mb-2">
        SECURE CITIZEN-GOVERNMENT SYNERGY
      </div>

    </div>
  );
}
