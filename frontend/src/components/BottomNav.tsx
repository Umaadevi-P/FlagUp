import React from "react";
import { Home, Camera, Users, ClipboardList, Phone, User, UploadCloud } from "lucide-react";

export type TabType = "home" | "feed" | "report" | "helpline" | "profile" | "track" | "upload";

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  role: "user" | "officer";
}

export default function BottomNav({ activeTab, onTabChange, role }: BottomNavProps) {
  // Define User Tabs (exactly 5 tabs)
  const userTabs = [
    { id: "home" as TabType, label: "Home", icon: Home },
    { id: "feed" as TabType, label: "Community", icon: Users },
    { id: "report" as TabType, label: "Report", icon: Camera, highlight: true },
    { id: "helpline" as TabType, label: "Helpline", icon: Phone },
    { id: "profile" as TabType, label: "Profile", icon: User }
  ];

  // Define Officer Tabs (exactly 5 tabs)
  const officerTabs = [
    { id: "home" as TabType, label: "Home", icon: Home },
    { id: "feed" as TabType, label: "Community", icon: Users },
    { id: "track" as TabType, label: "Track Issues", icon: ClipboardList, highlight: true },
    { id: "upload" as TabType, label: "Upload Updates", icon: UploadCloud },
    { id: "profile" as TabType, label: "Profile", icon: User }
  ];

  const currentTabs = role === "user" ? userTabs : officerTabs;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 z-40 px-3 py-1.5 shadow-xl shadow-slate-900/10">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {currentTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          if (tab.highlight) {
            return (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className="relative -top-4 flex flex-col items-center justify-center focus:outline-none group"
              >
                <div className={`h-14 w-14 rounded-full flex items-center justify-center text-white transition-all duration-300 ${
                  isActive 
                    ? "bg-gradient-to-tr from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/40 scale-105" 
                    : "bg-slate-800 shadow-md hover:bg-slate-700 scale-100 hover:scale-105"
                }`}>
                  <Icon className="h-6.5 w-6.5" />
                </div>
                <span className={`text-[10px] mt-1 font-semibold transition-colors duration-200 ${
                  isActive ? "text-emerald-600 font-bold" : "text-slate-500"
                }`}>
                  {tab.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              id={`nav-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className="flex flex-col items-center justify-center py-1.5 px-3 focus:outline-none transition-all duration-200"
            >
              <div className={`p-1.5 rounded-xl transition-all duration-300 ${
                isActive ? "text-emerald-600 bg-emerald-50 scale-110" : "text-slate-400 hover:text-slate-600"
              }`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className={`text-[9.5px] mt-0.5 font-semibold transition-colors duration-200 ${
                isActive ? "text-emerald-600 font-bold" : "text-slate-400"
              }`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
