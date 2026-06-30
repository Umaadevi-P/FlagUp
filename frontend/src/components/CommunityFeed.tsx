import React, { useState } from "react";
import { Search, SlidersHorizontal, ArrowUpDown, HelpCircle, XCircle, Sparkles } from "lucide-react";
import { CivicIssue } from "../data/mockIssues";
import { CATEGORIES } from "../data/categories";
import IssueCard from "./IssueCard";

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: "info" | "alert" | "emergency";
  city: string;
  createdAt: string;
}

interface CommunityFeedProps {
  issues: CivicIssue[];
  onUpvote: (id: string) => void;
  onConfirm: (id: string) => void;
  onUpdateStatus?: (id: string, newStatus: CivicIssue["status"]) => void;
  selectedCity: string;
  role: "user" | "officer";
  announcements?: Announcement[];
}

type SortType = "newest" | "urgent" | "verified";

export default function CommunityFeed({
  issues,
  onUpvote,
  onConfirm,
  onUpdateStatus,
  selectedCity,
  role,
  announcements = []
}: CommunityFeedProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortType>("newest");
  const [showFilters, setShowFilters] = useState(false);

  // 1. Filter local issues
  const filteredIssues = issues.filter((issue) => {
    // City filter
    if (selectedCity !== "All Cities" && issue.city.toLowerCase() !== selectedCity.toLowerCase()) {
      return false;
    }
    // Search query filter
    const matchesSearch = 
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.landmark.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.trackingId.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    // Category filter
    if (selectedCategory !== "all" && issue.category !== selectedCategory) {
      return false;
    }

    // Severity filter
    if (selectedSeverity !== "all" && issue.severity !== selectedSeverity) {
      return false;
    }

    // Status filter
    if (selectedStatus !== "all" && issue.status !== selectedStatus) {
      return false;
    }

    return true;
  });

  // 2. Sort filtered issues
  const sortedIssues = [...filteredIssues].sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === "urgent") {
      const severityWeight = { high: 3, medium: 2, low: 1 };
      return severityWeight[b.severity] - severityWeight[a.severity];
    }
    if (sortBy === "verified") {
      const aScore = a.upvotes + a.confirmations;
      const bScore = b.upvotes + b.confirmations;
      return bScore - aScore;
    }
    return 0;
  });

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedSeverity("all");
    setSelectedStatus("all");
    setSortBy("newest");
  };

  return (
    <div className="space-y-4 pb-24">
      
      {/* Search and Filters Header */}
      <div className="bg-white border border-slate-100 p-4 rounded-3xl shadow-xs space-y-3">
        
        {/* Search input row */}
        <div className="relative">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
          <input
            id="feed-search-input"
            type="text"
            placeholder="Search by area, title, or ID (e.g. FL-98421)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200/60 rounded-xl pl-9 pr-4 py-3 focus:bg-white focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        {/* Action Toggle controls */}
        <div className="flex items-center justify-between">
          
          {/* Sorting Dropdown */}
          <div className="flex items-center space-x-1 bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1.5 cursor-pointer hover:bg-slate-100">
            <ArrowUpDown className="h-3.5 w-3.5 text-primary" />
            <select
              id="feed-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortType)}
              className="text-[11px] font-bold text-slate-600 bg-transparent border-none outline-none focus:ring-0 cursor-pointer py-0 pr-5 pl-0"
            >
              <option value="newest">Newest First</option>
              <option value="urgent">Urgency Impact</option>
              <option value="verified">Most Verified</option>
            </select>
          </div>

          {/* Toggle Advanced Filters Button */}
          <button
            id="btn-toggle-filters"
            onClick={() => setShowFilters(!showFilters)}
            className={`text-[11px] font-bold px-3 py-1.5 rounded-xl border flex items-center space-x-1 transition-all ${
              showFilters 
                ? "bg-primary border-primary text-white shadow-sm" 
                : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </button>

        </div>

        {/* Collapsible Filter settings Drawer */}
        {showFilters && (
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 animate-slide-up">
            
            {/* Severity Filter */}
            <div>
              <label htmlFor="filter-severity" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Severity Impact
              </label>
              <select
                id="filter-severity"
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-100 rounded-xl p-2 focus:outline-none"
              >
                <option value="all">All Levels</option>
                <option value="high">High Urgency</option>
                <option value="medium">Medium Urgency</option>
                <option value="low">Low Urgency</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label htmlFor="filter-status" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Resolution Status
              </label>
              <select
                id="filter-status"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-100 rounded-xl p-2 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="verified">Verified</option>
                <option value="assigned">Assigned</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

          </div>
        )}

      </div>

      {/* Horizontal Scrollable Category Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 px-1 -mx-4 scrollbar-none scroll-smooth">
        <div className="pl-4 shrink-0">
          <button
            id="btn-cat-all"
            onClick={() => setSelectedCategory("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
              selectedCategory === "all"
                ? "bg-primary border-primary text-white shadow-sm shadow-primary/10"
                : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
            }`}
          >
            All Concerns
          </button>
        </div>
        
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            id={`btn-cat-${cat.id}`}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border shrink-0 transition-all ${
              selectedCategory === cat.id
                ? "bg-primary border-primary text-white shadow-sm shadow-primary/10"
                : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
            }`}
          >
            {cat.name.split(" ")[0]} {/* First word for compact tab view */}
          </button>
        ))}
        <div className="pr-4 shrink-0" />
      </div>

      {/* Public Notices Board */}
      {announcements && announcements.length > 0 && (
        <div className="space-y-2 max-w-md mx-auto">
          {announcements
            .filter((a) => selectedCity === "All Cities" || a.city.toLowerCase() === selectedCity.toLowerCase())
            .map((ann) => {
              const borderStyles = {
                info: "border-slate-100 bg-white text-slate-700",
                alert: "border-amber-100 bg-amber-50 text-amber-900",
                emergency: "border-red-100 bg-red-50 text-red-950"
              };
              return (
                <div
                  key={ann.id}
                  className={`border p-4 rounded-2xl shadow-xs space-y-1 ${borderStyles[ann.type]}`}
                >
                  <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider">
                    <span className={ann.type === "emergency" ? "text-red-600" : ann.type === "alert" ? "text-amber-600" : "text-emerald-600"}>
                      {ann.type === "emergency" ? "Emergency Notice" : ann.type === "alert" ? "Ward Bulletin" : "Official Notice"}
                    </span>
                    <span className="opacity-50">{ann.city}</span>
                  </div>
                  <h4 className="text-xs font-bold">{ann.title}</h4>
                  <p className="text-[10.5px] leading-relaxed font-light opacity-90">{ann.content}</p>
                </div>
              );
            })}
        </div>
      )}

      {/* Dynamic feed length stats */}
      <div className="flex justify-between items-center text-[10.5px] text-slate-400 pl-1">
        <span>Displaying <b className="text-slate-600 font-bold">{sortedIssues.length}</b> reports in <b className="text-primary">{selectedCity}</b></span>
        
        {(searchQuery || selectedCategory !== "all" || selectedSeverity !== "all" || selectedStatus !== "all") && (
          <button
            id="btn-clear-filters"
            onClick={clearAllFilters}
            className="text-primary font-bold hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Feed Cards List */}
      {sortedIssues.length > 0 ? (
        <div className="space-y-4">
          {sortedIssues.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              onUpvote={onUpvote}
              onConfirm={onConfirm}
              onUpdateStatus={onUpdateStatus}
              role={role}
            />
          ))}
        </div>
      ) : (
        // Empty State feedback
        <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-xs text-center space-y-4 max-w-sm mx-auto">
          <div className="mx-auto h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
            <XCircle className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-extrabold text-slate-800">No Complaints Located</h4>
            <p className="text-[11px] text-slate-400 leading-normal font-light">
              No matching civic reports could be found for your filtered category or keyword in {selectedCity}.
            </p>
          </div>
          <button
            id="btn-empty-reset"
            onClick={clearAllFilters}
            className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-[10.5px] font-bold hover:bg-slate-200 transition-colors"
          >
            Show All Complaints
          </button>
        </div>
      )}

    </div>
  );
}
