"use client";

import Link from "next/link";
import { cn, formatNumber, formatTimeAgo } from "@/lib/utils";
import type { Account } from "@/lib/types";
import {
  Hexagon,
  Flower2,
  Sticker,
  Shield,
  Clock,
  TrendingUp,
} from "lucide-react";

interface AccountCardProps {
  account: Account;
  variant?: "default" | "compact";
}

export function AccountCard({ account, variant = "default" }: AccountCardProps) {
  const isCompact = variant === "compact";

  return (
    <Link href={`/accounts/${account.id}`}>
      <div
        className={cn(
          "group relative rounded-xl bg-card border border-border overflow-hidden card-hover",
          "hover:border-primary/30"
        )}
      >
        {/* Glow effect on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        </div>

        {/* Online indicator */}
        <div className="absolute top-3 right-3 z-10">
          <span
            className={cn(
              "flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium",
              account.isOnline
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                account.isOnline ? "bg-emerald-500 live-indicator" : "bg-zinc-500"
              )}
            />
            {account.isOnline ? "Online" : "Offline"}
          </span>
        </div>

        {/* Content */}
        <div className={cn("p-5", isCompact && "p-4")}>
          {/* Account Name */}
          <div className="mb-4">
            <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
              {account.name}
            </h3>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <Clock className="h-3 w-3" />
              {formatTimeAgo(account.lastUpdated)}
            </p>
          </div>

          {/* Main Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            {/* Honey */}
            <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
              <p className="text-xs text-amber-400/70 mb-0.5">Honey</p>
              <p className="text-base font-bold text-amber-400">
                {formatNumber(account.honey)}
              </p>
            </div>
            {/* Pollen */}
            <div className="p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/10">
              <p className="text-xs text-cyan-400/70 mb-0.5">Pollen</p>
              <p className="text-base font-bold text-cyan-400">
                {formatNumber(account.pollen)}
              </p>
            </div>
          </div>

          {/* Honey/Hour */}
          {account.honeyPerHour && (
            <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg bg-primary/5 border border-primary/10">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                {formatNumber(account.honeyPerHour)}/hr
              </span>
            </div>
          )}

          {/* Meta Stats */}
          <div className="grid grid-cols-4 gap-2">
            <StatMini
              icon={Hexagon}
              value={account.hiveSlots}
              label="Bees"
              color="text-amber-400"
            />
            <StatMini
              icon={Flower2}
              value={account.planterCount}
              label="Planters"
              color="text-emerald-400"
            />
            <StatMini
              icon={Sticker}
              value={account.stickerCount}
              label="Stickers"
              color="text-purple-400"
            />
            <StatMini
              icon={Shield}
              value={account.beequipCount}
              label="Beequips"
              color="text-blue-400"
            />
          </div>
        </div>

        {/* Version bar */}
        <div className="px-5 py-2.5 border-t border-border bg-muted/30">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              v{account.version}
            </span>
            <span className="text-xs font-medium text-muted-foreground group-hover:text-primary transition-colors">
              View Details &rarr;
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function StatMini({
  icon: Icon,
  value,
  label,
  color,
}: {
  icon: React.ElementType;
  value: number;
  label: string;
  color: string;
}) {
  return (
    <div className="text-center">
      <div
        className={cn(
          "flex items-center justify-center h-8 w-8 mx-auto rounded-lg bg-muted/50 mb-1",
          color
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-sm font-bold text-foreground">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
