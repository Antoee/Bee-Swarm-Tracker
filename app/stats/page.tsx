"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/app-shell";
import { LoadingState, EmptyState } from "@/components/empty-state";
import {
  useAccounts,
  useAccount,
  useAccountPayloadDetail,
  useEquipment,
  useAmulets,
} from "@/lib/firebase-hooks";
import { cn, formatNumber } from "@/lib/utils";
import { PageWrapper, PageHeader } from "@/components/page-wrapper";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  BarChart3,
  ChevronDown,
  Check,
  Users,
  Search,
  Shield,
  Shirt,
  Footprints,
  Backpack,
  Wrench,
  Wind,
  Star,
  Gauge,
  Zap,
  FlaskConical,
  Database,
  Skull,
  Sparkles,
  Flower2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Amulet, EquipmentItem } from "@/lib/types";
import { AMULET_COLORS } from "@/lib/test-data";
import { getEquipmentAsset, getAmuletAsset } from "@/lib/asset-paths";

// ─── Types ──────────────────────────────────────────────────────────────────

type IntervalType = "Hour" | "Day" | "Week" | "Month";

// ─── Main Page ──────────────────────────────────────────────────────────────

export default function StatsPage() {
  return <StatsView />;
}

function StatsView() {
  const { selectedAccountId, setSelectedAccountId } = useApp();
  const { accounts, loading: accountsLoading } = useAccounts();
  const { account, loading: accountLoading } = useAccount(selectedAccountId || "");
  const { payload } = useAccountPayloadDetail(selectedAccountId || "");
  const { amulets, loading: amuletsLoading } = useAmulets(selectedAccountId || "");
  const { equipment, loading: equipmentLoading } = useEquipment(selectedAccountId || "");

  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
  const loading = accountsLoading || accountLoading || amuletsLoading || equipmentLoading;

  // Filter amulets by search
  const filteredAmulets = (amulets || []).filter((amulet) =>
    amulet.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!selectedAccountId) {
    return (
      <motion.div
        className="space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Stats</h1>
          <p className="text-muted-foreground mt-1">
            View equipment, amulets, and lifetime data
          </p>
        </div>
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <BarChart3 className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">
            Select an Account
          </h3>
          <p className="text-muted-foreground text-center mb-6 max-w-md">
            Choose an account to view equipment and lifetime data
          </p>
          <AccountDialog
            open={accountDialogOpen}
            onOpenChange={setAccountDialogOpen}
            accounts={accounts}
            selectedAccountId={selectedAccountId}
            onSelect={setSelectedAccountId}
          />
        </div>
      </motion.div>
    );
  }

  if (loading) {
    return <LoadingState message="Loading stats..." />;
  }

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header with Account Selector */}
      <motion.div
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Stats</h1>
          <p className="text-muted-foreground mt-1">
            Viewing stats for{" "}
            <span className="text-foreground font-medium">
              {selectedAccount?.name}
            </span>
          </p>
        </div>
        <AccountDialog
          open={accountDialogOpen}
          onOpenChange={setAccountDialogOpen}
          accounts={accounts}
          selectedAccountId={selectedAccountId}
          triggerLabel={selectedAccount?.name || "Select Account"}
          onSelect={setSelectedAccountId}
        />
      </motion.div>

      {/* ─── Equipment Section ─────────────────────────────────────────── */}

      {/* Currently Equipped Gear */}
      <div className="animate-in fade-in slide-in-from-bottom duration-500 delay-100">
        <h2 className="text-lg font-bold text-foreground mb-4">
          Currently Equipped
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <EquipmentSlot label="Mask" slot="mask" icon={Shield} item={equipment?.mask} />
          <EquipmentSlot label="Belt" slot="belt" icon={Shirt} item={equipment?.belt} />
          <EquipmentSlot label="Left Guard" slot="leftGuard" icon={Shield} item={equipment?.leftGuard} />
          <EquipmentSlot label="Right Guard" slot="rightGuard" icon={Shield} item={equipment?.rightGuard} />
          <EquipmentSlot label="Boots" slot="boots" icon={Footprints} item={equipment?.boots} />
          <EquipmentSlot label="Bag" slot="bag" icon={Backpack} item={equipment?.bag} />
          <EquipmentSlot label="Tool" slot="tool" icon={Wrench} item={equipment?.tool} />
          <EquipmentSlot label="Glider" slot="glider" icon={Wind} item={equipment?.glider} />
        </div>
      </div>

      {/* Amulets */}
      <div className="animate-in fade-in slide-in-from-bottom duration-500 delay-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">Amulets</h2>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search amulets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
        </div>

        {filteredAmulets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAmulets.map((amulet, index) => (
              <div
                key={amulet.id}
                className="animate-in fade-in slide-in-from-bottom duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <AmuletCard amulet={amulet} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Shield}
            title="No Amulets Found"
            description={
              searchQuery
                ? "Try adjusting your search"
                : "Amulets will appear here"
            }
          />
        )}
      </div>

      {/* Active Stat Bonuses */}
      <ActiveBonusesSection payload={payload} />

      {/* ─── Lifetime Data Section ─────────────────────────────────────── */}
      <LifetimeDataSection payload={payload} />
    </motion.div>
  );
}

// ─── Equipment Slot ─────────────────────────────────────────────────────────

function EquipmentSlot({
  label,
  slot,
  icon: Icon,
  item,
}: {
  label: string;
  slot: string;
  icon: React.ComponentType<{ className?: string }>;
  item?: EquipmentItem;
}) {
  const imageSrc = item ? getEquipmentAsset(slot, item.name) : null;

  return (
    <div
      className={cn(
        "p-4 rounded-xl border transition-all duration-200 hover:scale-[1.02]",
        item
          ? "bg-card border-border"
          : "bg-muted/30 border-dashed border-border"
      )}
    >
      <div className="flex flex-col items-center text-center gap-2">
        <div
          className={cn(
            "h-14 w-14 rounded-lg flex items-center justify-center overflow-hidden",
            item ? "bg-muted/70" : "bg-muted"
          )}
        >
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={item?.name || label}
              className="h-11 w-11 object-contain drop-shadow-md"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.nextElementSibling?.classList.remove("hidden");
              }}
            />
          ) : null}
          <Icon
            className={cn(
              "h-6 w-6",
              imageSrc ? "hidden" : "",
              item ? "text-foreground" : "text-muted-foreground"
            )}
          />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          {item ? (
            <p className="text-sm font-medium text-foreground truncate max-w-full">
              {item.name}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Empty</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Active Bonuses ─────────────────────────────────────────────────────────

function getModifierCacheValue(payload: any) {
  return (
    payload?.stats?.cache?.value?.ModifierCaches?.Value ||
    payload?.clientCache?.ModifierCaches?.Value ||
    {}
  );
}

function ActiveBonusesSection({ payload }: { payload: any }) {
  const modCache = getModifierCacheValue(payload);

  const coreStats = [
    { label: "Base Production Rate", value: `${Number(modCache.BaseProductionRate?._ || 0).toFixed(2)}x`, color: "#f59e0b" },
    { label: "Critical Chance", value: `${(Number(modCache.CriticalChance?._ || 0) * 100).toFixed(1)}%`, color: "#ef4444" },
    { label: "Container Space", value: formatNumber(Number(modCache.ContainerSpace?._ || 0)), color: "#3b82f6" },
    { label: "Conversion Rate", value: `${Number(modCache.ConversionAtHive?._ || 0).toFixed(2)}x`, color: "#22c55e" },
    { label: "Critical Power", value: `${Number(modCache.CriticalPower?._ || 0).toFixed(2)}x`, color: "#f97316" },
    { label: "Bee Ability Rate", value: `${Number(modCache.BeeAbilityRate?._ || 0).toFixed(2)}x`, color: "#a855f7" },
    { label: "Luck", value: `${Number(modCache.Luck?._ || 0).toFixed(2)}x`, color: "#06b6d4" },
    { label: "Movespeed", value: `${Number(modCache.PlayerMovespeed?._ || 0).toFixed(1)}`, color: "#84cc16" },
    { label: "Jump Power", value: `${Number(modCache.JumpPower?._ || 0).toFixed(0)}`, color: "#64748b" },
    { label: "Bee Attack", value: `${Number(modCache.BeeAttackMultiplier?._ || 0).toFixed(2)}x`, color: "#dc2626" },
    { label: "Tabby Power", value: `${Number(modCache.TabbyPower?._ || 0).toFixed(2)}x`, color: "#f59e0b" },
    { label: "Max Bee Energy", value: formatNumber(Number(modCache.MaxBeeEnergy?._ || 0)), color: "#eab308" },
  ];

  const pollenBonuses = modCache.PollenBonus || {};
  const pollenEntries = Object.entries(pollenBonuses)
    .map(([name, val]: [string, any]) => ({
      name,
      value: Number(val?._ || 0),
    }))
    .filter((e) => e.value > 0)
    .sort((a, b) => b.value - a.value);

  const hasData = coreStats.some((s) => parseFloat(s.value) > 0);

  if (!hasData) return null;

  return (
    <div className="animate-in fade-in slide-in-from-bottom duration-500 delay-300">
      <div className="flex items-center gap-2 mb-4">
        <Gauge className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-bold text-foreground">
          Active Stat Bonuses
        </h2>
      </div>

      {/* Core Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mb-6">
        {coreStats.map((stat) => (
          <div
            key={stat.label}
            className="p-3 rounded-xl bg-card border border-border hover:scale-[1.02] transition-all duration-200"
          >
            <p className="text-[10px] text-muted-foreground mb-1 leading-tight">
              {stat.label}
            </p>
            <p
              className="text-base font-bold truncate"
              style={{ color: stat.color }}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Pollen Bonuses */}
      {pollenEntries.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FlaskConical className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-bold text-foreground">
              Pollen Bonuses
            </h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
            {pollenEntries.map((entry) => {
              const isMultiplier = entry.value > 10;
              const displayVal = isMultiplier
                ? `${entry.value.toFixed(2)}x`
                : `+${(entry.value * 100).toFixed(1)}%`;
              const color = entry.name.toLowerCase().includes("blue")
                ? "#3b82f6"
                : entry.name.toLowerCase().includes("red")
                ? "#ef4444"
                : entry.name.toLowerCase().includes("white")
                ? "#d1d5db"
                : "#f59e0b";
              return (
                <div
                  key={entry.name}
                  className="p-2.5 rounded-lg bg-card border border-border hover:scale-[1.02] transition-all duration-200"
                >
                  <p className="text-[10px] text-muted-foreground truncate mb-0.5">
                    {entry.name}
                  </p>
                  <p className="text-sm font-bold" style={{ color }}>
                    {displayVal}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Amulet Card ────────────────────────────────────────────────────────────

function AmuletCard({ amulet }: { amulet: Amulet }) {
  const color = AMULET_COLORS[amulet.type] || "#ffd700";
  const amuletImage = getAmuletAsset(amulet.type);

  return (
    <div
      className="group rounded-xl border p-4 transition-all duration-200 hover:scale-[1.02]"
      style={{
        background: `linear-gradient(135deg, ${color}10 0%, transparent 100%)`,
        borderColor: `${color}30`,
      }}
    >
      <div className="flex items-start gap-3">
        {/* Amulet Icon */}
        <div
          className="h-14 w-14 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 overflow-hidden"
          style={{
            backgroundColor: `${color}20`,
            border: `1px solid ${color}40`,
          }}
        >
          {amuletImage ? (
            <img
              src={amuletImage}
              alt={amulet.name}
              className="h-10 w-10 object-contain drop-shadow-md"
            />
          ) : (
            <Shield className="h-7 w-7" style={{ color }} />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-foreground truncate">
              {amulet.name}
            </h3>
            <Star className="h-4 w-4 shrink-0" style={{ color }} />
          </div>
          <p className="text-xs text-muted-foreground capitalize mb-3">
            {amulet.type.replace("_", " ")} Amulet
          </p>

          {/* Stats */}
          <div className="space-y-1.5">
            {amulet.stats.map((stat, i) => {
              const isPositive = stat.isPositive ?? stat.value >= 0;
              return (
                <div
                  key={i}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-muted-foreground">{stat.name}</span>
                  <span
                    className={cn(
                      "font-medium",
                      isPositive ? "text-emerald-400" : "text-red-400"
                    )}
                  >
                    {isPositive ? "+" : ""}
                    {stat.value}
                    {stat.unit || "%"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Lifetime Data Section ──────────────────────────────────────────────────

function getIntervalTotals(payload: any, interval: IntervalType) {
  return (
    payload?.stats?.intervalBackups?.value?.[interval]?.Stats?.Totals ||
    (interval === "Day" ? payload?.clientCache?.Totals : null) ||
    {}
  );
}

function LifetimeDataSection({ payload }: { payload: any }) {
  const [activeInterval, setActiveInterval] = useState<IntervalType>("Day");

  const intervals: IntervalType[] = ["Hour", "Day", "Week", "Month"];

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="flex items-center gap-3">
        <Database className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-bold text-foreground">Lifetime Data</h2>
        <div className="flex gap-1 ml-auto">
          {intervals.map((interval) => (
            <button
              key={interval}
              onClick={() => setActiveInterval(interval)}
              className={cn(
                "px-3 py-1 text-xs font-medium rounded-md transition-all",
                activeInterval === interval
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {interval}
            </button>
          ))}
        </div>
      </div>
      <LifetimeDataPanel interval={activeInterval} payload={payload} />
    </motion.div>
  );
}

function LifetimeDataPanel({
  interval,
  payload,
}: {
  interval: IntervalType;
  payload: any;
}) {
  const totals = getIntervalTotals(payload, interval);
  const farmedHoney = Number(totals?.FarmedHoney || 0);
  const pollen = totals?.Pollen || {};
  const pollenTotal = Number(pollen?.All || 0);
  const blooms = Number(
    totals?.Blooms?.Defeated?.Any || totals?.Blooms || 0
  );
  const kills = totals?.Kills || {};
  const totalKills = Object.values(kills).reduce(
    (sum: number, v) => sum + Number(v || 0),
    0
  );
  const goo = Number(totals?.Goo?.All || totals?.Goo || 0);

  const zonePollenEntries = Object.entries(pollen?.Zones || {})
    .map(([name, value]) => ({
      name: name
        .replace(" Field", "")
        .replace(" Forest", "")
        .replace(" Patch", "")
        .replace(" Zone", ""),
      pollen: Number(value),
    }))
    .filter((e) => e.pollen > 0)
    .sort((a, b) => b.pollen - a.pollen)
    .slice(0, 12);

  const killEntries = Object.entries(kills)
    .map(([name, value]) => ({ name, kills: Number(value || 0) }))
    .filter((e) => e.kills > 0)
    .sort((a, b) => b.kills - a.kills)
    .slice(0, 8);

  const blueP = Number(pollen?.Blue || 0);
  const whiteP = Number(pollen?.White || 0);
  const redP = Number(pollen?.Red || 0);
  const pollenColorTotal = blueP + whiteP + redP;

  const hasData = farmedHoney > 0 || pollenTotal > 0 || totalKills > 0;

  if (!hasData) {
    return (
      <div className="p-8 rounded-xl bg-card border border-border text-center">
        <Database className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground text-sm">
          No {interval.toLowerCase()} data available
        </p>
        <p className="text-muted-foreground/60 text-xs mt-1">
          Data is captured by the tracker script each interval
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <HistStatCard
          label="Honey Farmed"
          value={formatNumber(farmedHoney)}
          color="#f59e0b"
        />
        <HistStatCard
          label="Total Pollen"
          value={formatNumber(pollenTotal)}
          color="#3b82f6"
        />
        <HistStatCard
          label="Blooms"
          value={blooms.toLocaleString()}
          color="#a855f7"
        />
        <HistStatCard
          label="Total Kills"
          value={totalKills.toLocaleString()}
          color="#ef4444"
        />
        <HistStatCard
          label="Total Goo"
          value={formatNumber(goo)}
          color="#22c55e"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pollen by Zone Chart */}
        {zonePollenEntries.length > 0 && (
          <div className="p-4 rounded-xl bg-card border border-border">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <h3 className="font-bold text-foreground text-sm">
                POLLEN BY ZONE
              </h3>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={zonePollenEntries}
                  layout="vertical"
                  margin={{ left: 8, right: 16 }}
                >
                  <XAxis
                    type="number"
                    stroke="#666"
                    fontSize={9}
                    tickFormatter={(v) => formatNumber(v)}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#666"
                    fontSize={9}
                    width={80}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1a1a1a",
                      border: "1px solid #333",
                      fontSize: 11,
                    }}
                    formatter={(v: number) => [formatNumber(v), "Pollen"]}
                  />
                  <Bar dataKey="pollen" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {/* Kill Breakdown */}
          {killEntries.length > 0 && (
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-2 mb-3">
                <Skull className="h-4 w-4 text-primary" />
                <h3 className="font-bold text-foreground text-sm">
                  KILL BREAKDOWN
                </h3>
              </div>
              <div className="space-y-2">
                {killEntries.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-28 truncate shrink-0">
                      {entry.name}
                    </span>
                    <div className="flex-1 h-4 rounded bg-muted overflow-hidden">
                      <div
                        className="h-full rounded bg-red-500/70"
                        style={{
                          width: `${
                            totalKills > 0
                              ? (entry.kills / totalKills) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-foreground w-12 text-right shrink-0">
                      {entry.kills.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pollen Color Breakdown */}
          {pollenColorTotal > 0 && (
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-2 mb-3">
                <Flower2 className="h-4 w-4 text-primary" />
                <h3 className="font-bold text-foreground text-sm">
                  POLLEN COLORS
                </h3>
              </div>
              <div className="space-y-2">
                {[
                  { label: "Blue", value: blueP, color: "#3b82f6" },
                  { label: "White", value: whiteP, color: "#d1d5db" },
                  { label: "Red", value: redP, color: "#ef4444" },
                ].map((entry) => (
                  <div key={entry.label} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-10 shrink-0">
                      {entry.label}
                    </span>
                    <div className="flex-1 h-4 rounded bg-muted overflow-hidden">
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${
                            pollenColorTotal > 0
                              ? (entry.value / pollenColorTotal) * 100
                              : 0
                          }%`,
                          backgroundColor: entry.color,
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-foreground w-16 text-right shrink-0">
                      {formatNumber(entry.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function HistStatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="p-3 rounded-xl bg-card border border-border">
      <p className="text-[10px] text-muted-foreground mb-1">{label}</p>
      <p className="text-lg font-bold truncate" style={{ color }}>
        {value}
      </p>
    </div>
  );
}

// ─── Account Dialog ─────────────────────────────────────────────────────────

function AccountDialog({
  open,
  onOpenChange,
  accounts,
  selectedAccountId,
  onSelect,
  triggerLabel = "Select Account",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: Array<{ id: string; name: string; isOnline: boolean }>;
  selectedAccountId: string | null;
  onSelect: (accountId: string) => void;
  triggerLabel?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant={triggerLabel === "Select Account" ? "default" : "outline"}
          className="gap-2"
        >
          <Users className="h-4 w-4" />
          {triggerLabel}
          {triggerLabel !== "Select Account" ? (
            <ChevronDown className="h-4 w-4" />
          ) : null}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select Account</DialogTitle>
        </DialogHeader>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {accounts.map((account) => (
            <button
              key={account.id}
              onClick={() => {
                onSelect(account.id);
                onOpenChange(false);
              }}
              className={cn(
                "w-full flex items-center justify-between p-3 rounded-lg border transition-all",
                selectedAccountId === account.id
                  ? "bg-primary/10 border-primary"
                  : "bg-card border-border hover:bg-muted"
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "h-3 w-3 rounded-full",
                    account.isOnline ? "bg-emerald-500" : "bg-muted-foreground"
                  )}
                />
                <span className="font-medium">{account.name}</span>
              </div>
              {selectedAccountId === account.id ? (
                <Check className="h-5 w-5 text-primary" />
              ) : null}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
