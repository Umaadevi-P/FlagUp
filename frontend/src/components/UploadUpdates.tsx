import React, { useState } from "react";
import { UploadCloud, MessageSquare, ShieldCheck, Clock, FileText, AlertTriangle, CheckCircle } from "lucide-react";
import { CivicIssue } from "../data/mockIssues";

interface UploadUpdatesProps {
  issues: CivicIssue[];
  onAddAnnouncement: (announcement: { title: string; content: string; type: "info" | "alert" | "emergency"; city: string }) => void;
  onUpdateTimeline: (issueId: string, status: CivicIssue["status"], updateText: string) => void;
  selectedCity: string;
}

export default function UploadUpdates({
  issues,
  onAddAnnouncement,
  onUpdateTimeline,
  selectedCity
}: UploadUpdatesProps) {
  const [activeTab, setActiveTab] = useState<"bulletin" | "crew">("bulletin");

  // State for bulletin announcement
  const [bulletinTitle, setBulletinTitle] = useState("");
  const [bulletinText, setBulletinText] = useState("");
  const [bulletinType, setBulletinType] = useState<"info" | "alert" | "emergency">("info");
  const [bulletinCity, setBulletinCity] = useState(selectedCity !== "All Cities" ? selectedCity : "Bengaluru");
  const [bulletinSuccess, setBulletinSuccess] = useState(false);

  // Sync bulletinCity state when parent's selectedCity changes
  React.useEffect(() => {
    if (selectedCity && selectedCity !== "All Cities") {
      setBulletinCity(selectedCity);
    }
  }, [selectedCity]);

  // State for crew timeline updates
  const [selectedIssueId, setSelectedIssueId] = useState("");
  const [crewStatus, setCrewStatus] = useState<CivicIssue["status"]>("in_progress");
  const [crewNote, setCrewNote] = useState("");
  const [crewSuccess, setCrewSuccess] = useState(false);

  // Filter assigned issues that can receive crew updates
  const activeIssues = issues.filter(i => i.status !== "resolved");

  const handlePostBulletin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulletinTitle.trim() || !bulletinText.trim()) {
      alert("Please fill in the bulletin title and content.");
      return;
    }
    onAddAnnouncement({
      title: bulletinTitle,
      content: bulletinText,
      type: bulletinType,
      city: bulletinCity
    });
    setBulletinTitle("");
    setBulletinText("");
    setBulletinSuccess(true);
    setTimeout(() => setBulletinSuccess(false), 4000);
  };

  const handlePostCrewUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssueId) {
      alert("Please select an active issue.");
      return;
    }
    if (!crewNote.trim()) {
      alert("Please provide a log note for the crew update.");
      return;
    }

    onUpdateTimeline(selectedIssueId, crewStatus, crewNote);
    setCrewNote("");
    setCrewSuccess(true);
    setTimeout(() => setCrewSuccess(false), 4000);
  };

  return (
    <div className="space-y-5 pb-24 max-w-md mx-auto animate-fade-in">
      
      {/* Title */}
      <div className="space-y-1">
        <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">Municipal Dispatch & Alerts</h2>
        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider font-mono">Officer Command Centre</p>
      </div>

      {/* Selector tabs */}
      <div className="bg-slate-100 p-1 rounded-xl flex border border-slate-200/40">
        <button
          id="btn-switch-bulletin"
          onClick={() => setActiveTab("bulletin")}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === "bulletin" ? "bg-white text-slate-800 shadow-sm" : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Public Notice Board
        </button>
        <button
          id="btn-switch-crew"
          onClick={() => setActiveTab("crew")}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === "crew" ? "bg-white text-slate-800 shadow-sm" : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Crew Timeline Updates
        </button>
      </div>

      {/* RENDER PUBLIC NOTICE BOARD FORM */}
      {activeTab === "bulletin" && (
        <form onSubmit={handlePostBulletin} className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
            <MessageSquare className="h-5 w-5 text-teal-600" />
            <h3 className="text-xs font-bold text-slate-800">Broadcast Ward Announcement</h3>
          </div>

          {bulletinSuccess && (
            <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl text-xs text-emerald-700 flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>Announcement successfully published to the Citizen feed notice board.</span>
            </div>
          )}

          {/* Bulletin Type */}
          <div>
            <label htmlFor="bulletin-type" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Notice Type Severity
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["info", "alert", "emergency"] as const).map((type) => (
                <button
                  key={type}
                  id={`type-${type}`}
                  type="button"
                  onClick={() => setBulletinType(type)}
                  className={`py-2 rounded-xl text-[10px] font-bold border capitalize transition-all ${
                    bulletinType === type
                      ? type === "emergency"
                        ? "bg-red-500 border-red-500 text-white"
                        : type === "alert"
                        ? "bg-amber-500 border-amber-500 text-white"
                        : "bg-teal-500 border-teal-500 text-white"
                      : "bg-slate-50 border-slate-100 text-slate-500"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Target City */}
          <div>
            <label htmlFor="bulletin-city" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Target Jurisdiction City
            </label>
            <select
              id="bulletin-city"
              value={bulletinCity}
              onChange={(e) => setBulletinCity(e.target.value)}
              className="w-full text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl p-2.5 bg-slate-50 focus:outline-none focus:bg-white"
            >
              <option value="Bengaluru">Bengaluru</option>
              <option value="New Delhi">New Delhi</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Chennai">Chennai</option>
            </select>
          </div>

          {/* Bulletin Title */}
          <div>
            <label htmlFor="bulletin-title-input" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Alert Title / Headline
            </label>
            <input
              id="bulletin-title-input"
              type="text"
              required
              placeholder="e.g. Indiranagar Road Diversion due to PWD patching"
              value={bulletinTitle}
              onChange={(e) => setBulletinTitle(e.target.value)}
              className="w-full text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Bulletin Content */}
          <div>
            <label htmlFor="bulletin-text-input" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Notice Content Details
            </label>
            <textarea
              id="bulletin-text-input"
              rows={4}
              required
              placeholder="Provide exact timelines, alternative routes, or water disruption updates..."
              value={bulletinText}
              onChange={(e) => setBulletinText(e.target.value)}
              className="w-full text-xs text-slate-600 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Submit */}
          <button
            id="btn-submit-bulletin"
            type="submit"
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 rounded-2xl text-xs transition-all flex items-center justify-center space-x-1.5 shadow-md shadow-teal-500/15"
          >
            <UploadCloud className="h-4.5 w-4.5" />
            <span>Publish Announcement</span>
          </button>
        </form>
      )}

      {/* RENDER CREW TIMELINE UPDATES FORM */}
      {activeTab === "crew" && (
        <form onSubmit={handlePostCrewUpdate} className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
            <Clock className="h-5 w-5 text-teal-600" />
            <h3 className="text-xs font-bold text-slate-800">Append Resolution SLA Milestone</h3>
          </div>

          {crewSuccess && (
            <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl text-xs text-emerald-700 flex items-center space-x-2">
              <CheckCircle className="h-4 w-4" />
              <span>SLA timeline milestone has been appended to the complaint database.</span>
            </div>
          )}

          {/* Active Issue selection */}
          <div>
            <label htmlFor="crew-issue-select" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Select Active Civic Complaint Case
            </label>
            <select
              id="crew-issue-select"
              required
              value={selectedIssueId}
              onChange={(e) => {
                setSelectedIssueId(e.target.value);
                // Pre-set matching status
                const match = activeIssues.find(i => i.id === e.target.value);
                if (match) {
                  setCrewStatus(match.status);
                }
              }}
              className="w-full text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl p-2.5 bg-slate-50 focus:outline-none focus:bg-white"
            >
              <option value="">-- Choose Assigned PWD Ticket --</option>
              {activeIssues.map((issue) => (
                <option key={issue.id} value={issue.id}>
                  [{issue.trackingId}] {issue.title.slice(0, 32)}...
                </option>
              ))}
            </select>
          </div>

          {/* Status Update selection */}
          <div>
            <label htmlFor="crew-status-select" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Progress Milestone State
            </label>
            <select
              id="crew-status-select"
              value={crewStatus}
              onChange={(e) => setCrewStatus(e.target.value as CivicIssue["status"])}
              className="w-full text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl p-2.5 bg-slate-50 focus:outline-none focus:bg-white"
            >
              <option value="verified">Verified (Complaint is approved/real)</option>
              <option value="assigned">Assigned (Assigned to Ward Engineer)</option>
              <option value="in_progress">In Progress (Repair crew dispatched)</option>
              <option value="resolved">Resolved (Work successfully completed)</option>
            </select>
          </div>

          {/* Timeline Log text */}
          <div>
            <label htmlFor="crew-note-input" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Official Log Note / Work Summary
            </label>
            <textarea
              id="crew-note-input"
              rows={3}
              required
              placeholder="e.g. Asphalting crew completed dry-patching. Final verification in progress."
              value={crewNote}
              onChange={(e) => setCrewNote(e.target.value)}
              className="w-full text-xs text-slate-600 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Submit */}
          <button
            id="btn-submit-crew"
            type="submit"
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 rounded-2xl text-xs transition-all flex items-center justify-center space-x-1.5 shadow-md shadow-teal-500/15"
          >
            <ShieldCheck className="h-4.5 w-4.5" />
            <span>Update Case Timeline</span>
          </button>
        </form>
      )}

    </div>
  );
}
