export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    
    // Check if invalid date
    if (isNaN(date.getTime())) return dateString;
    
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    
    // Otherwise standard format
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  } catch {
    return dateString;
  }
}

export function generateTrackingId(): string {
  const num = Math.floor(10000 + Math.random() * 90000); // 5 digits
  return `FL-${num}`;
}

export function getSeverityStyle(severity: "low" | "medium" | "high"): { bg: string; text: string; border: string } {
  switch (severity) {
    case "high":
      return {
        bg: "bg-red-50 hover:bg-red-100",
        text: "text-red-700 font-semibold",
        border: "border-red-200"
      };
    case "medium":
      return {
        bg: "bg-amber-50 hover:bg-amber-100",
        text: "text-amber-700 font-semibold",
        border: "border-amber-200"
      };
    case "low":
      default:
      return {
        bg: "bg-emerald-50 hover:bg-emerald-100",
        text: "text-emerald-700 font-semibold",
        border: "border-emerald-200"
      };
  }
}

export function getStatusDetails(status: string): { label: string; bg: string; text: string; icon: string } {
  switch (status) {
    case "submitted":
      return { label: "Submitted", bg: "bg-blue-100", text: "text-blue-800", icon: "Clock" };
    case "verified":
      return { label: "Verified", bg: "bg-indigo-100", text: "text-indigo-800", icon: "ShieldCheck" };
    case "assigned":
      return { label: "Assigned", bg: "bg-purple-100", text: "text-purple-800", icon: "User" };
    case "in_progress":
      return { label: "In Progress", bg: "bg-amber-100", text: "text-amber-800", icon: "TrendingUp" };
    case "resolved":
      return { label: "Resolved", bg: "bg-emerald-100", text: "text-emerald-800", icon: "CheckCircle" };
    default:
      return { label: "Unknown", bg: "bg-gray-100", text: "text-gray-800", icon: "AlertTriangle" };
  }
}
