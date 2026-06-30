import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, CheckCircle, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";

import Header from "./components/Header";
import BottomNav, { TabType } from "./components/BottomNav";
import Dashboard from "./components/Dashboard";
import IssueForm from "./components/IssueForm";
import CommunityFeed, { Announcement } from "./components/CommunityFeed";
import TrackIssues from "./components/TrackIssues";
import SplashScreen from "./components/SplashScreen";
import RoleSelection from "./components/RoleSelection";
import Helpline from "./components/Helpline";
import Profile from "./components/Profile";
import UploadUpdates from "./components/UploadUpdates";
import { getCurrentLocation } from "./utils/location";

import { 
  getIssues, 
  saveIssues, 
  createIssue, 
  upvoteIssue, 
  confirmIssue, 
  getStats,
  DashboardStats 
} from "./services/api";
import { CivicIssue } from "./data/mockIssues";

const STORAGE_KEYS = {
  reported: "flagup_user_reported",
  upvoted: "flagup_user_upvoted",
  confirmed: "flagup_user_confirmed",
  city: "flagup_selected_city"
};

const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ann-1",
    title: "Indiranagar Pavement & Sewer Upgrades Notice",
    content: "Sanitation maintenance crew scheduled major block relaying starting tomorrow. Expect partial lane closures near 100 Feet Road.",
    type: "info" as const,
    city: "Bengaluru",
    createdAt: new Date().toISOString()
  },
  {
    id: "ann-2",
    title: "Monsoon Sewer Drainage Readiness Warning",
    content: "All low-lying wards advised to report storm drain blockages immediately. PWD vacuum trucks stationed for priority clearance.",
    type: "alert" as const,
    city: "Mumbai",
    createdAt: new Date().toISOString()
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    resolved: 0,
    pending: 0,
    categoryCounts: {},
    cityCounts: {}
  });

  // Splash screen and role selection
  const [showSplash, setShowSplash] = useState(true);
  const [role, setRole] = useState<"user" | "officer" | null>(null);
  
  // Announcements broadcast state
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);

  // User session trackers
  const [userReportedIds, setUserReportedIds] = useState<string[]>([]);
  const [userUpvotedIds, setUserUpvotedIds] = useState<string[]>([]);
  const [userConfirmedIds, setUserConfirmedIds] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState("All Cities");

  // Custom visual toast alerts
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "warning" } | null>(null);

  // Initialize and sync storage
  useEffect(() => {
    // 1. Load active complaints
    const loadedIssues = getIssues();
    setIssues(loadedIssues);

    // 2. Load user personal trackers
    const storedReported = localStorage.getItem(STORAGE_KEYS.reported);
    const storedUpvoted = localStorage.getItem(STORAGE_KEYS.upvoted);
    const storedConfirmed = localStorage.getItem(STORAGE_KEYS.confirmed);
    const storedCity = localStorage.getItem(STORAGE_KEYS.city);

    if (storedReported) setUserReportedIds(JSON.parse(storedReported));
    if (storedUpvoted) setUserUpvotedIds(JSON.parse(storedUpvoted));
    if (storedConfirmed) setUserConfirmedIds(JSON.parse(storedConfirmed));
    
    if (storedCity) {
      setSelectedCity(storedCity);
    } else {
      const detectInitialCity = async () => {
        try {
          const loc = await getCurrentLocation();
          if (loc && loc.city) {
            setSelectedCity(loc.city);
            localStorage.setItem(STORAGE_KEYS.city, loc.city);
          }
        } catch (e) {
          console.warn("Could not determine initial real-time location on boot:", e);
        }
      };
      detectInitialCity();
    }
  }, []);

  // Recalculate statistics whenever issues list updates
  useEffect(() => {
    if (issues.length > 0) {
      setStats(getStats());
    }
  }, [issues]);

  const showToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    localStorage.setItem(STORAGE_KEYS.city, city);
    showToast(`Viewing reports for ${city}`, "info");
  };

  const handleUpvoteAction = (id: string) => {
    const updated = upvoteIssue(id);
    if (!updated) return;

    // Refresh core issues list state
    const all = getIssues();
    setIssues(all);

    // Toggle upvote tracking ID
    let nextUpvoted = [...userUpvotedIds];
    if (userUpvotedIds.includes(id)) {
      nextUpvoted = nextUpvoted.filter(x => x !== id);
      showToast("Removed vote of support", "warning");
    } else {
      nextUpvoted.push(id);
      showToast("Upvoted complaint! Community urgency boosted.", "success");
    }
    setUserUpvotedIds(nextUpvoted);
    localStorage.setItem(STORAGE_KEYS.upvoted, JSON.stringify(nextUpvoted));
  };

  const handleConfirmAction = (id: string) => {
    const updated = confirmIssue(id);
    if (!updated) return;

    // Refresh core issues list state
    const all = getIssues();
    setIssues(all);

    // Toggle confirmation tracking ID
    let nextConfirmed = [...userConfirmedIds];
    if (userConfirmedIds.includes(id)) {
      nextConfirmed = nextConfirmed.filter(x => x !== id);
      showToast("Withdrew location confirmation", "warning");
    } else {
      nextConfirmed.push(id);
      
      // Check if it reached verified status automatically
      const newlyUpdatedIssue = all.find(i => i.id === id);
      if (newlyUpdatedIssue && newlyUpdatedIssue.status === "verified") {
        showToast("Issue promoted to Verified Status! Ward Engineering notified.", "success");
      } else {
        showToast("Confirmed issue presence at your current location.", "success");
      }
    }
    setUserConfirmedIds(nextConfirmed);
    localStorage.setItem(STORAGE_KEYS.confirmed, JSON.stringify(nextConfirmed));
  };

  // Submit a new issue through the form
  const handleReportSubmit = (issueData: Omit<CivicIssue, "id" | "trackingId" | "createdAt" | "updatedAt" | "upvotes" | "confirmations" | "timeline">) => {
    const created = createIssue(issueData);
    
    // Refresh issues list state
    const all = getIssues();
    setIssues(all);

    // Track as filed by me
    const nextReported = [created.id, ...userReportedIds];
    setUserReportedIds(nextReported);
    localStorage.setItem(STORAGE_KEYS.reported, JSON.stringify(nextReported));

    showToast(`Report ${created.trackingId} successfully filed!`, "success");
    
    // Automatically redirect citizen to tracking screen to view SLA logs
    setActiveTab("track");
  };

  // When citizen matches a duplicate, they support the existing instead of submitting new
  const handleJoinDuplicate = (issueId: string) => {
    // 1. Force upvote support
    if (!userUpvotedIds.includes(issueId)) {
      const updated = upvoteIssue(issueId);
      if (updated) {
        const nextUpvoted = [...userUpvotedIds, issueId];
        setUserUpvotedIds(nextUpvoted);
        localStorage.setItem(STORAGE_KEYS.upvoted, JSON.stringify(nextUpvoted));
      }
    }

    // 2. Force confirm verification
    if (!userConfirmedIds.includes(issueId)) {
      const updated = confirmIssue(issueId);
      if (updated) {
        const nextConfirmed = [...userConfirmedIds, issueId];
        setUserConfirmedIds(nextConfirmed);
        localStorage.setItem(STORAGE_KEYS.confirmed, JSON.stringify(nextConfirmed));
      }
    }

    // Refresh database state
    setIssues(getIssues());

    showToast("Joined existing complaint! Boosted community power.", "success");

    // Redirect to tracking page, showing cases backed by the user
    setActiveTab("track");
  };

  const handleUpdateStatusAndTimeline = (id: string, newStatus: CivicIssue["status"], crewNote?: string) => {
    const updatedIssues = issues.map((issue) => {
      if (issue.id === id) {
        // Create deep copy of timeline
        const updatedTimeline = issue.timeline.map((step) => {
          if (step.status === newStatus) {
            return {
              ...step,
              active: true,
              date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
              description: crewNote || step.description
            };
          }
          return step;
        });

        // Ensure resolution description is saved if resolved
        if (newStatus === "resolved") {
          const resIndex = updatedTimeline.findIndex((t) => t.status === "resolved");
          if (resIndex !== -1) {
            updatedTimeline[resIndex].active = true;
            updatedTimeline[resIndex].date = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
            if (crewNote) {
              updatedTimeline[resIndex].description = crewNote;
            }
          }
        }

        return {
          ...issue,
          status: newStatus,
          timeline: updatedTimeline,
          updatedAt: new Date().toISOString()
        };
      }
      return issue;
    });

    setIssues(updatedIssues);
    saveIssues(updatedIssues);
    showToast(`Case status updated to ${newStatus.replace("_", " ")}`, "success");
  };

  const handleAddAnnouncement = (newAnn: Omit<Announcement, "id" | "createdAt">) => {
    const ann: Announcement = {
      ...newAnn,
      id: `ann-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setAnnouncements([ann, ...announcements]);
    showToast("Official announcement broadcasted", "success");
  };

  // Render core views dynamically based on the active tab
  const renderTabContent = () => {
    if (!role) return null;

    switch (activeTab) {
      case "report":
        return (
          <IssueForm
            recentIssues={issues}
            onSubmitSuccess={handleReportSubmit}
            onJoinDuplicate={handleJoinDuplicate}
            selectedCity={selectedCity}
            onCityChange={handleCityChange}
          />
        );
      case "feed":
        return (
          <CommunityFeed
            issues={issues}
            onUpvote={handleUpvoteAction}
            onConfirm={handleConfirmAction}
            onUpdateStatus={handleUpdateStatusAndTimeline}
            selectedCity={selectedCity}
            role={role}
            announcements={announcements}
          />
        );
      case "track":
        return (
          <TrackIssues
            issues={issues}
            userReportedIds={userReportedIds}
            userUpvotedIds={userUpvotedIds}
            userConfirmedIds={userConfirmedIds}
            onUpvote={handleUpvoteAction}
            onConfirm={handleConfirmAction}
            onUpdateStatus={handleUpdateStatusAndTimeline}
            onNavigateToReport={() => setActiveTab("report")}
            role={role}
          />
        );
      case "helpline":
        return <Helpline selectedCity={selectedCity} />;
      case "upload":
        return (
          <UploadUpdates
            issues={issues}
            onAddAnnouncement={handleAddAnnouncement}
            onUpdateTimeline={handleUpdateStatusAndTimeline}
            selectedCity={selectedCity}
          />
        );
      case "profile":
        return (
          <Profile
            role={role}
            userReportedIds={userReportedIds}
            userUpvotedIds={userUpvotedIds}
            userConfirmedIds={userConfirmedIds}
            issues={issues}
            onLogout={() => {
              setRole(null);
              setActiveTab("home");
            }}
            onNavigateToTab={(tab) => setActiveTab(tab as TabType)}
            selectedCity={selectedCity}
          />
        );
      case "home":
      default:
        return (
          <Dashboard
            onNavigate={(tab) => setActiveTab(tab)}
            stats={stats}
            recentIssues={issues}
            onUpvote={handleUpvoteAction}
            onConfirm={handleConfirmAction}
            selectedCity={selectedCity}
            role={role}
          />
        );
    }
  };

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  if (!role) {
    return (
      <RoleSelection 
        onSelectRole={(selectedRole) => { 
          setRole(selectedRole); 
          setActiveTab("home"); 
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Dynamic Animated Toast Notifications Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 left-4 right-4 z-50 max-w-sm mx-auto pointer-events-none"
          >
            <div className={`flex items-center space-x-2.5 p-3.5 rounded-2xl shadow-xl border backdrop-blur-md ${
              toast.type === "success" 
                ? "bg-emerald-500/90 text-white border-emerald-400" 
                : toast.type === "warning"
                ? "bg-red-500/90 text-white border-red-400"
                : "bg-slate-800/90 text-white border-slate-700"
            }`}>
              {toast.type === "success" && <CheckCircle className="h-5 w-5 shrink-0 text-white" />}
              {toast.type === "warning" && <AlertTriangle className="h-5 w-5 shrink-0 text-white" />}
              {toast.type === "info" && <Sparkles className="h-5 w-5 shrink-0 text-white" />}
              <span className="text-[11.5px] font-semibold leading-tight">{toast.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header navigation */}
      <Header selectedCity={selectedCity} onCityChange={handleCityChange} />

      {/* Core viewport canvas container */}
      <main className="flex-1 max-w-md w-full mx-auto px-4 pt-5 pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent Bottom Tabbed Menu */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} role={role} />
    </div>
  );
}
