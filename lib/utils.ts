import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number): string {
  if (num >= 1e15) {
    return (num / 1e15).toFixed(2) + "Q";
  } else if (num >= 1e12) {
    return (num / 1e12).toFixed(2) + "T";
  } else if (num >= 1e9) {
    return (num / 1e9).toFixed(2) + "B";
  } else if (num >= 1e6) {
    return (num / 1e6).toFixed(2) + "M";
  } else if (num >= 1e3) {
    return (num / 1e3).toFixed(2) + "K";
  }
  return num.toLocaleString();
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

export function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) {
    return "Just now";
  } else if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  } else if (diffHours < 24) {
    return `${diffHours}h ago`;
  } else if (diffDays < 7) {
    return `${diffDays}d ago`;
  }
  return date.toLocaleDateString();
}

export function getBeeTypeColor(type: string): string {
  switch (type) {
    case "common":
      return "text-zinc-400 border-zinc-500";
    case "rare":
      return "text-blue-400 border-blue-500";
    case "epic":
      return "text-purple-400 border-purple-500";
    case "legendary":
      return "text-amber-400 border-amber-500";
    case "mythic":
      return "text-rose-400 border-rose-500";
    case "event":
      return "text-emerald-400 border-emerald-500";
    default:
      return "text-zinc-400 border-zinc-500";
  }
}

export function getRarityColor(rarity: string): string {
  switch (rarity) {
    case "common":
      return "bg-zinc-500/20 text-zinc-300 border-zinc-500/50";
    case "rare":
      return "bg-blue-500/20 text-blue-300 border-blue-500/50";
    case "epic":
      return "bg-purple-500/20 text-purple-300 border-purple-500/50";
    case "legendary":
      return "bg-amber-500/20 text-amber-300 border-amber-500/50";
    case "mythic":
      return "bg-rose-500/20 text-rose-300 border-rose-500/50";
    default:
      return "bg-zinc-500/20 text-zinc-300 border-zinc-500/50";
  }
}

export function getNectarColor(type: string): string {
  switch (type) {
    case "comforting":
      return "text-amber-400";
    case "motivating":
      return "text-red-400";
    case "satisfying":
      return "text-blue-400";
    case "refreshing":
      return "text-cyan-400";
    case "invigorating":
      return "text-emerald-400";
    default:
      return "text-zinc-400";
  }
}
