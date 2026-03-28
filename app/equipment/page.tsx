"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/app-shell";
import { LoadingState, EmptyState } from "@/components/empty-state";
import { useAccounts, useAmulets, useEquipment, useAccountPayloadDetail } from "@/lib/firebase-hooks";
import { cn, formatNumber } from "@/lib/utils";
import { PageWrapper, PageHeader, containerVariants, itemVariants } from "@/components/page-wrapper";
import {
  Search,
  Shield,
  ChevronDown,
  Check,
  Star,
  Shirt,
  Footprints,
  Backpack,
  Wrench,
  Wind,
  Users,
  Gauge,
  Zap,
  FlaskConical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Amulet, Equipment, EquipmentItem } from "@/lib/types";
import { AMULET_COLORS } from "@/lib/test-data";
import { getEquipmentAsset, getAmuletAsset } from "@/lib/asset-paths";

export default function EquipmentPage() {
  return <EquipmentView />;
}

function EquipmentView() {
  const { selectedAccountId, setSelectedAccountId } = useApp();
  const { accounts } = useAccounts();
  const { amulets, loading: amuletsLoading } = useAmulets(selectedAccountId || "");
  const { equipment, loading: equipmentLoading } = useEquipment(selectedAccountId || "");
  const { payload } = useAccountPayloadDetail(selectedAccountId || "");

  const [searchQuery, setSearchQuery] = useState("");
  const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
  const loading = amuletsLoading || equipmentLoading;

  // Filter amulets by search
  const filteredAmulets = amulets.filter((amulet) =>
    amulet.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!selectedAccountId) {
    return (
      <PageWrapper className="space-y-6">
        <PageHeader 
          title="Equipment"
          description="View your equipped gear and amulets"
        />
        <div className="flex flex-col items-center justify-center py-16">
          <Shield className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            Select an Account
          </h3>
          <p className="text-muted-foreground mb-4 text-center">
            Choose an account to view equipment
          </p>
          <Dialog open={accountSelectorOpen} onOpenChange={setAccountSelectorOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Users className="h-4 w-4" />
                Select Account
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Select Account</DialogTitle>
              </DialogHeader>
              <div className="space-y-2 mt-4">
                {accounts.map((account) => (
                  <button
                    key={account.id}
                    onClick={() => {
                      setSelectedAccountId(account.id);
                      setAccountSelectorOpen(false);
                    }}
                    className="w-full p-3 rounded-lg bg-muted hover:bg-muted/80 text-left transition-all hover:scale-[1.02] flex items-center justify-between"
                  >
                    <span className="font-medium">{account.name}</span>
                    <span className={cn(
                      "h-2 w-2 rounded-full",
                      account.isOnline ? "bg-emerald-500" : "bg-zinc-500"
                    )} />
                  </button>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </PageWrapper>
    );
  }

  if (loading) {
    return <LoadingState message="Loading equipment..." />;
  }

  return (
    <PageWrapper className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <PageHeader 
          title="Equipment"
          description={`Viewing equipment for ${selectedAccount?.name}`}
        />

        {/* Account Selector */}
        <Dialog open={accountSelectorOpen} onOpenChange={setAccountSelectorOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="min-w-48 justify-between">
              <span className="text-sm">
                {selectedAccount?.name || "Select Account"}
              </span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Select Account</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 mt-4">
              {accounts.map((account) => (
                <button
                  key={account.id}
                  onClick={() => {
                    setSelectedAccountId(account.id);
                    setAccountSelectorOpen(false);
                  }}
                  className={cn(
                    "w-full p-3 rounded-lg text-left transition-all hover:scale-[1.02] flex items-center justify-between",
                    selectedAccountId === account.id 
                      ? "bg-primary/10 border border-primary/30" 
                      : "bg-muted hover:bg-muted/80"
                  )}
                >
                  <span className="font-medium">{account.name}</span>
                  <div className="flex items-center gap-2">
                    {selectedAccountId === account.id && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                    <span className={cn(
                      "h-2 w-2 rounded-full",
                      account.isOnline ? "bg-emerald-500" : "bg-zinc-500"
                    )} />
                  </div>
                </button>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Currently Equipped Gear Section - Updated slots */}
      <div className="animate-in fade-in slide-in-from-bottom duration-500 delay-100">
        <h2 className="text-lg font-bold text-foreground mb-4">Currently Equipped</h2>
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

      {/* Amulets Section */}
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
            description={searchQuery ? "Try adjusting your search" : "Amulets will appear here"}
          />
        )}
      </div>

      {/* Active Stat Bonuses */}
      <ActiveBonusesSection payload={payload} />
    </PageWrapper>
  );
}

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
    <div className={cn(
      "p-4 rounded-xl border transition-all duration-200 hover:scale-[1.02]",
      item ? "bg-card border-border" : "bg-muted/30 border-dashed border-border"
    )}>
      <div className="flex flex-col items-center text-center gap-2">
        <div className={cn(
          "h-14 w-14 rounded-lg flex items-center justify-center overflow-hidden",
          item ? "bg-muted/70" : "bg-muted"
        )}>
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={item?.name || label}
              className="h-11 w-11 object-contain drop-shadow-md"
              onError={(e) => { e.currentTarget.style.display = "none"; e.currentTarget.nextElementSibling?.classList.remove("hidden"); }}
            />
          ) : null}
          <Icon className={cn("h-6 w-6", imageSrc ? "hidden" : "", item ? "text-foreground" : "text-muted-foreground")} />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          {item ? (
            <p className="text-sm font-medium text-foreground truncate max-w-full">{item.name}</p>
          ) : (
            <p className="text-sm text-muted-foreground">Empty</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Active Bonuses ────────────────────────────────────────────────────────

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
        <h2 className="text-lg font-bold text-foreground">Active Stat Bonuses</h2>
      </div>

      {/* Core Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mb-6">
        {coreStats.map((stat) => (
          <div
            key={stat.label}
            className="p-3 rounded-xl bg-card border border-border hover:scale-[1.02] transition-all duration-200"
          >
            <p className="text-[10px] text-muted-foreground mb-1 leading-tight">{stat.label}</p>
            <p className="text-base font-bold truncate" style={{ color: stat.color }}>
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
            <h3 className="text-sm font-bold text-foreground">Pollen Bonuses</h3>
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
                  <p className="text-[10px] text-muted-foreground truncate mb-0.5">{entry.name}</p>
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

function AmuletCard({ amulet }: { amulet: Amulet }) {
  const color = AMULET_COLORS[amulet.type] || "#ffd700";
  const amuletImage = getAmuletAsset(amulet.type);

  return (
    <div
      className="group rounded-xl border p-4 transition-all duration-200 hover:scale-[1.02]"
      style={{
        background: `linear-gradient(135deg, ${color}10 0%, transparent 100%)`,
        borderColor: `${color}30`
      }}
    >
      <div className="flex items-start gap-3">
        {/* Amulet Icon */}
        <div
          className="h-14 w-14 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 overflow-hidden"
          style={{ backgroundColor: `${color}20`, border: `1px solid ${color}40` }}
        >
          {amuletImage ? (
            <img src={amuletImage} alt={amulet.name} className="h-10 w-10 object-contain drop-shadow-md" />
          ) : (
            <Shield className="h-7 w-7" style={{ color }} />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-foreground truncate">{amulet.name}</h3>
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
                    {stat.value}{stat.unit || "%"}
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
