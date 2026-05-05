import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: string | number): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    minimumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getProgressPercent(current: string | number, goal: string | number): number {
  const c = typeof current === "string" ? parseFloat(current) : current;
  const g = typeof goal === "string" ? parseFloat(goal) : goal;
  if (g === 0) return 0;
  return Math.min(Math.round((c / g) * 100), 100);
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    PENDING_MANUAL: "bg-orange-100 text-orange-800",
    OCR_VERIFIED: "bg-blue-100 text-blue-800",
    LIVE: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    COMPLETED: "bg-purple-100 text-purple-800",
    LOCKED: "bg-gray-100 text-gray-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
}
