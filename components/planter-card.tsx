"use client";

import { cn, formatTime, getNectarColor } from "@/lib/utils";
import type { Planter, NectarTimer } from "@/lib/types";
import { MapPin, Clock, Droplet } from "lucide-react";
import { getPlanterAsset, getNectarIconAsset } from "@/lib/asset-paths";

interface PlanterCardProps {
  planter: Planter;
}

export function PlanterCard({ planter }: PlanterCardProps) {
  const planterImage = getPlanterAsset(planter.name);

  return (
    <div className="group rounded-xl bg-card border border-border p-4 transition-all duration-300 hover:border-primary/30 card-hover">
      <div className="flex items-start gap-3">
        {/* Planter Icon */}
        <div className="h-14 w-14 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 overflow-hidden">
          {planterImage ? (
            <img src={planterImage} alt={planter.name} className="h-11 w-11 object-contain drop-shadow-md" />
          ) : (
            <Droplet className="h-7 w-7 text-emerald-500" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          {/* Name & Field */}
          <h3 className="font-bold text-foreground">{planter.name}</h3>
          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
            <MapPin className="h-3.5 w-3.5" />
            <span>{planter.field}</span>
          </div>

          {/* Progress Bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className={cn("font-medium", getNectarColor(planter.nectarType))}>
                {planter.nectarType.charAt(0).toUpperCase() +
                  planter.nectarType.slice(1)}
              </span>
              <span className="text-muted-foreground">
                {Math.round(planter.progress)}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  planter.nectarType === "comforting" && "bg-amber-500",
                  planter.nectarType === "motivating" && "bg-red-500",
                  planter.nectarType === "satisfying" && "bg-blue-500",
                  planter.nectarType === "refreshing" && "bg-cyan-500",
                  planter.nectarType === "invigorating" && "bg-emerald-500"
                )}
                style={{ width: `${planter.progress}%` }}
              />
            </div>
          </div>

          {/* Time Remaining */}
          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{formatTime(planter.timeRemaining)} remaining</span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface NectarTimerCardProps {
  timer: NectarTimer;
}

export function NectarTimerCard({ timer }: NectarTimerCardProps) {
  const percentage = Math.round(((timer.totalTime - timer.timeRemaining) / timer.totalTime) * 100);
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const colors = {
    comforting: { stroke: "#f59e0b", bg: "bg-amber-500/10", text: "text-amber-400" },
    motivating: { stroke: "#ef4444", bg: "bg-red-500/10", text: "text-red-400" },
    satisfying: { stroke: "#3b82f6", bg: "bg-blue-500/10", text: "text-blue-400" },
    refreshing: { stroke: "#06b6d4", bg: "bg-cyan-500/10", text: "text-cyan-400" },
    invigorating: { stroke: "#10b981", bg: "bg-emerald-500/10", text: "text-emerald-400" },
  };

  const color = colors[timer.type];

  return (
    <div
      className={cn(
        "flex flex-col items-center p-4 rounded-xl border border-border transition-all",
        color.bg
      )}
    >
      {/* Circular Progress */}
      <div className="relative h-20 w-20">
        <svg className="h-full w-full -rotate-90">
          {/* Background circle */}
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-muted/30"
          />
          {/* Progress circle */}
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={color.stroke}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {getNectarIconAsset(timer.type) ? (
            <img src={getNectarIconAsset(timer.type)!} alt={timer.type} className="h-8 w-8 object-contain" />
          ) : (
            <span className={cn("text-lg font-bold", color.text)}>
              {percentage}%
            </span>
          )}
        </div>
      </div>

      {/* Label */}
      <p className="mt-2 text-sm font-medium text-foreground capitalize">
        {timer.type}
      </p>
      <p className="text-xs text-muted-foreground">
        {formatTime(timer.timeRemaining)}
      </p>
    </div>
  );
}
