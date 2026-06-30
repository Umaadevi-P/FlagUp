import { CivicIssue, MOCK_ISSUES } from "../data/mockIssues";
import { generateTrackingId } from "../utils/formatters";

const LOCAL_STORAGE_KEY = "flagup_civic_issues";

export function getIssues(): CivicIssue[] {
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(MOCK_ISSUES));
    return MOCK_ISSUES;
  }
  try {
    const parsed: CivicIssue[] = JSON.parse(stored);
    // Merge any missing default mock issues (e.g. newly added Chennai or updated ones)
    const missing = MOCK_ISSUES.filter(m => !parsed.some(p => p.id === m.id));
    if (missing.length > 0) {
      const merged = [...parsed, ...missing];
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }
    return parsed;
  } catch {
    return MOCK_ISSUES;
  }
}

export function saveIssues(issues: CivicIssue[]): void {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(issues));
}

export function createIssue(issueData: Omit<CivicIssue, "id" | "trackingId" | "createdAt" | "updatedAt" | "upvotes" | "confirmations" | "timeline">): CivicIssue {
  const issues = getIssues();
  const nowStr = new Date().toISOString();
  const trackingId = generateTrackingId();
  const id = `iss-${Date.now()}`;

  const newIssue: CivicIssue = {
    ...issueData,
    id,
    trackingId,
    upvotes: 0,
    confirmations: 0,
    createdAt: nowStr,
    updatedAt: nowStr,
    timeline: [
      { status: "submitted", date: "Just now", description: "Issue successfully reported by citizen using FlagUp AI analysis.", active: true },
      { status: "verified", date: "Pending", description: "Awaiting civic community confirmations.", active: false },
      { status: "assigned", date: "Pending", description: "Awaiting local ward office routing.", active: false },
      { status: "in_progress", date: "Pending", description: "Awaiting contractor field deployment.", active: false },
      { status: "resolved", date: "Pending", description: "Awaiting citizen and ward joint sign-off.", active: false }
    ]
  };

  issues.unshift(newIssue); // add at start
  saveIssues(issues);
  return newIssue;
}

export function upvoteIssue(id: string): CivicIssue | null {
  const issues = getIssues();
  const index = issues.findIndex(i => i.id === id);
  if (index === -1) return null;

  const issue = issues[index];
  if (issue.userHasUpvoted) {
    issue.upvotes = Math.max(0, issue.upvotes - 1);
    issue.userHasUpvoted = false;
  } else {
    issue.upvotes += 1;
    issue.userHasUpvoted = true;
  }
  
  issue.updatedAt = new Date().toISOString();
  issues[index] = issue;
  saveIssues(issues);
  return issue;
}

export function confirmIssue(id: string): CivicIssue | null {
  const issues = getIssues();
  const index = issues.findIndex(i => i.id === id);
  if (index === -1) return null;

  const issue = issues[index];
  if (issue.userHasConfirmed) {
    issue.confirmations = Math.max(0, issue.confirmations - 1);
    issue.userHasConfirmed = false;
    
    // Check if we need to demote status back to submitted if confirmations drop too low
    if (issue.confirmations < 5 && issue.status === "verified") {
      issue.status = "submitted";
      issue.timeline[1].active = false;
      issue.timeline[1].date = "Pending";
    }
  } else {
    issue.confirmations += 1;
    issue.userHasConfirmed = true;

    // Automatically promote to "verified" when confirmations reach 5 or more (if it was "submitted")
    if (issue.confirmations >= 5 && issue.status === "submitted") {
      issue.status = "verified";
      issue.timeline[1].active = true;
      issue.timeline[1].date = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    }
  }

  issue.updatedAt = new Date().toISOString();
  issues[index] = issue;
  saveIssues(issues);
  return issue;
}

// Stats helper
export interface DashboardStats {
  total: number;
  resolved: number;
  pending: number; // submitted + verified + assigned + in_progress
  categoryCounts: Record<string, number>;
  cityCounts: Record<string, number>;
}

export function getStats(): DashboardStats {
  const issues = getIssues();
  const stats: DashboardStats = {
    total: issues.length,
    resolved: 0,
    pending: 0,
    categoryCounts: {},
    cityCounts: {}
  };

  issues.forEach(issue => {
    if (issue.status === "resolved") {
      stats.resolved += 1;
    } else {
      stats.pending += 1;
    }

    stats.categoryCounts[issue.category] = (stats.categoryCounts[issue.category] || 0) + 1;
    stats.cityCounts[issue.city] = (stats.cityCounts[issue.city] || 0) + 1;
  });

  return stats;
}
