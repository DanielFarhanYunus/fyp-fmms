import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return "–";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString?: string | null): string {
  if (!dateString) return "–";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${hours}:${mins}`;
  } catch {
    return dateString;
  }
}

export function getStatusTone(status: string): 'green' | 'blue' | 'amber' | 'red' | 'purple' | 'neutral' {
  switch (status.toLowerCase()) {
    case "completed":
    case "resolved":
    case "good":
    case "active":
      return "green";
    case "in_progress":
    case "assigned":
      return "blue";
    case "pending":
    case "open":
    case "scheduled":
    case "fair":
    case "medium":
      return "amber";
    case "overdue":
    case "out_of_service":
    case "high":
    case "poor":
      return "red";
    case "supervisor":
      return "purple";
    default:
      return "neutral";
  }
}

export function getStatusBadgeClass(status: string): string {
  const tone = getStatusTone(status);
  switch (tone) {
    case "green":
      return "tactile-badge bg-[var(--green-3)] text-[var(--green-11)]";
    case "blue":
      return "tactile-badge bg-[var(--blue-3)] text-[var(--blue-11)]";
    case "amber":
      return "tactile-badge bg-[var(--amber-3)] text-[var(--amber-11)]";
    case "red":
      return "tactile-badge bg-[var(--red-3)] text-[var(--red-11)]";
    case "purple":
      return "tactile-badge bg-[var(--purple-3)] text-[var(--purple-11)]";
    default:
      return "tactile-badge bg-[var(--surface-top)] dark:bg-[var(--ink-3)] text-[var(--ink-11)] !shadow-[var(--shadow-button)]";
  }
}

export function formatStatusLabel(status: string): string {
  if (!status) return "";
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
