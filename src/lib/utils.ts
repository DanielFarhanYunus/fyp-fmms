import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return "—";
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
  if (!dateString) return "—";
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

export function getStatusBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case "completed":
    case "resolved":
    case "good":
      return "bg-emerald-500/15 text-emerald-800 border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40";
    case "in_progress":
    case "scheduled":
    case "approaching":
    case "fair":
      return "bg-amber-500/15 text-amber-900 border-amber-500/45 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40";
    case "pending":
    case "open":
    case "overdue":
    case "out_of_service":
    case "poor":
      return "bg-rose-500/15 text-rose-800 border-rose-500/45 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40";
    case "high":
      return "bg-slate-900 text-rose-200 border-rose-500/60 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-500/60";
    case "medium":
      return "bg-stone-100 text-amber-900 border-amber-400/70 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-700/70";
    case "low":
      return "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600";
    default:
      return "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
  }
}

export function getPriorityBadgeClass(priority?: string | null): string {
  switch ((priority || "").toLowerCase()) {
    case "high":
      return "bg-slate-900 text-rose-200 border-rose-500/60 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-500/60";
    case "medium":
      return "bg-stone-100/90 text-amber-900 border-amber-400/80 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-600/60";
    case "low":
      return "bg-slate-100/90 text-slate-700 border-slate-300 dark:bg-slate-800/90 dark:text-slate-300 dark:border-slate-600";
    default:
      return "bg-slate-100/80 text-slate-600 border-slate-200 dark:bg-slate-800/70 dark:text-slate-400 dark:border-slate-700";
  }
}

export type DeadlineTone = "green" | "amber" | "red";

export function getMaintenanceTone(status: string, dueDate?: string | null): {
  tone: DeadlineTone;
  badgeClass: string;
  barClass: string;
  dotClass: string;
  deadlineHint: string | null;
} {
  const s = status.toLowerCase();
  const now = Date.now();
  const dueMs = dueDate ? new Date(dueDate).getTime() : NaN;
  const isPastDue = !Number.isNaN(dueMs) && dueMs < now;
  const isSoon = !Number.isNaN(dueMs) && dueMs >= now && dueMs - now <= 3 * 86400000;

  if (s === "completed" || s === "resolved") {
    return {
      tone: "green",
      badgeClass: "bg-emerald-500/15 text-emerald-800 border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40",
      barClass: "bg-emerald-500",
      dotClass: "bg-emerald-500",
      deadlineHint: "Completed on time",
    };
  }

  if (s === "overdue" || isPastDue) {
    return {
      tone: "red",
      badgeClass: "bg-rose-500/15 text-rose-800 border-rose-500/45 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40",
      barClass: "bg-rose-500",
      dotClass: "bg-rose-500",
      deadlineHint: "Overdue",
    };
  }

  if (s === "in_progress" || s === "scheduled" || isSoon) {
    return {
      tone: "amber",
      badgeClass: "bg-amber-500/15 text-amber-900 border-amber-500/45 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40",
      barClass: "bg-amber-500",
      dotClass: "bg-amber-500",
      deadlineHint: isSoon ? "Approaching deadline" : s === "in_progress" ? "In progress" : "Scheduled",
    };
  }

  return {
    tone: "red",
    badgeClass: "bg-rose-500/15 text-rose-800 border-rose-500/45 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40",
    barClass: "bg-rose-500",
    dotClass: "bg-rose-500",
    deadlineHint: "Pending action",
  };
}

export function formatStatusLabel(status: string): string {
  if (!status) return "";
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
