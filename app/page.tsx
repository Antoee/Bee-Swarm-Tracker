"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { NoAccountsState, LoadingState } from "@/components/empty-state";
import { useAccounts, useDeleteAccount } from "@/lib/firebase-hooks";
import { formatNumber, formatTime, cn } from "@/lib/utils";
import { Clock, X, TrendingUp, Flower2, Droplets, Package, Diamond, Star, Moon, Trash2, Award, Users2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Account, NectarTimer, Amulet, InventoryItem } from "@/lib/types";
import { NECTAR_COLORS, AMULET_COLORS } from "@/lib/test-data";
import { getAmuletAsset, getBadgeAsset, getBadgeTierName } from "@/lib/asset-paths";
import { useApp } from "@/components/app-shell";
import { PageWrapper, PageHeader, containerVariants, itemVariants } from "@/components/page-wrapper";

export default function DashboardPage() {
  const { accounts, loading } = useAccounts();
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const { setSelectedAccountId } = useApp();

  // Handle clicking an account card - sets global account for all tabs
  const handleAccountClick = (account: Account) => {
    setSelectedAccount(account);
    setSelectedAccountId(account.id); // Set global account for all tabs
  };

  if (loading) {
    return <LoadingState message="Loading your hive data..." />;
  }

  return (
    <PageWrapper className="space-y-6">
      {/* Header */}
      <PageHeader 
        title="Dashboard" 
        description="Track your Bee Swarm Simulator accounts"
      />

      {/* Account Cards Grid */}
      {accounts.length === 0 ? (
        <NoAccountsState />
      ) : (
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4"
          variants={containerVariants}
          initial="initial"
          animate="animate"
        >
          {accounts.map((account, index) => (
            <motion.div
              key={account.id}
              variants={itemVariants}
              custom={index}
            >
              <AccountCard
                account={account}
                onClick={() => handleAccountClick(account)}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Account Detail Modal */}
      {selectedAccount && (
        <AccountDetailModal
          account={selectedAccount}
          onClose={() => setSelectedAccount(null)}
        />
      )}
    </PageWrapper>
  );
}

interface AccountCardProps {
  account: Account;
  onClick: () => void;
}

function AccountCard({ account, onClick }: AccountCardProps) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left p-3 md:p-4 rounded-lg md:rounded-xl bg-card border border-border hover:border-primary/30 active:scale-[0.98] transition-all duration-300 card-hover group"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between mb-2 md:mb-3">
        <h3 className="font-bold text-sm md:text-base text-foreground group-hover:text-primary transition-colors truncate">
          {account.name}
        </h3>
        <div className="flex items-center gap-2 shrink-0">
          {account.uptime !== undefined && (
            <span className="text-[10px] md:text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTime(account.uptime)}
            </span>
          )}
          <span
            className={cn(
              "h-2 w-2 rounded-full transition-all",
              account.isOnline ? "bg-emerald-500 live-indicator" : "bg-zinc-500"
            )}
          />
        </div>
      </div>

      {/* Main Stats Row */}
      <div className="flex items-start justify-between gap-3 md:gap-4">
        {/* Left: Honey Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 md:mb-1">
            <span className="text-[10px] md:text-xs text-muted-foreground">HONEY</span>
          </div>
          <p className="text-xl md:text-2xl font-bold text-amber-400 truncate">
            {formatNumber(account.honey)}
          </p>
          {account.honeyPerHour && (
            <div className="flex items-center gap-1 mt-0.5 md:mt-1">
              <TrendingUp className="h-3 w-3 text-emerald-400" />
              <span className="text-[10px] md:text-xs text-emerald-400">
                {formatNumber(account.honeyPerHour)}/h
              </span>
            </div>
          )}
        </div>

        {/* Right: Planters & Nectars */}
        <div className="text-right shrink-0">
          {account.planterCount > 0 ? (
            <div className="flex items-center gap-1 text-emerald-400 justify-end">
              <Flower2 className="h-3 w-3 md:h-4 md:w-4" />
              <span className="text-xs md:text-sm font-medium">
                {account.planterCount}
              </span>
            </div>
          ) : (
            <span className="text-[10px] md:text-xs text-muted-foreground">No planters</span>
          )}
          {account.nectars && account.nectars.some(n => n.timeRemaining > 0) ? (
            <div className="flex items-center gap-1 mt-0.5 md:mt-1 text-cyan-400 justify-end">
              <Droplets className="h-3 w-3" />
              <span className="text-[10px] md:text-xs">Nectars</span>
            </div>
          ) : (
            <span className="text-[10px] md:text-xs text-muted-foreground mt-0.5 md:mt-1 block">
              No nectars
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

interface AccountDetailModalProps {
  account: Account;
  onClose: () => void;
}

function AccountDetailModal({ account, onClose }: AccountDetailModalProps) {
  const [selectedAmulet, setSelectedAmulet] = useState<Amulet | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { deleteAccount, deleting } = useDeleteAccount();

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleDelete = async () => {
    const ok = await deleteAccount(account.id);
    if (!ok) {
      setDeleteError("Failed to delete account data.");
      return;
    }
    setDeleteError(null);
    setShowDeleteConfirm(false);
    window.location.reload();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="relative w-full max-w-4xl max-h-[90vh] overflow-auto rounded-xl md:rounded-2xl bg-card border border-border shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between p-4 md:p-6 border-b border-border bg-card">
            <div className="min-w-0 flex-1">
              <h2 className="text-xl md:text-2xl font-bold text-foreground truncate">
                {account.name}
              </h2>
              <div className="flex items-center gap-2 text-muted-foreground mt-1 text-sm">
                <Clock className="h-4 w-4 shrink-0" />
                <span className="truncate">Uptime: {formatTime(account.uptime || 0)}</span>
                <span
                  className={cn(
                    "h-2 w-2 rounded-full shrink-0 ml-1",
                    account.isOnline ? "bg-emerald-500" : "bg-zinc-500"
                  )}
                />
                <span className="hidden sm:inline">
                  {account.isOnline ? "Online" : "Offline"}
                </span>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-destructive/10 hover:text-destructive transition-colors shrink-0 ml-2">
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="p-4 md:p-6 space-y-4 md:space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 animate-in fade-in slide-in-from-bottom duration-500">
              <StatBox
                label="Honey"
                value={formatNumber(account.honey)}
                color="text-amber-400"
              />
              <StatBox
                label="Honey/Hour"
                value={formatNumber(account.honeyPerHour || 0)}
                color="text-emerald-400"
              />
              <StatBox
                label="Uptime"
                value={formatTime(account.uptime || 0)}
                color="text-cyan-400"
              />
              {account.hiveSlots > 0 && (
                <StatBox
                  label="Hive Slots"
                  value={account.hiveSlots.toString()}
                  color="text-yellow-400"
                />
              )}
              {account.beeCount !== undefined && account.beeCount > 0 && (
                <StatBox
                  label="Bees"
                  value={account.beeCount.toString()}
                  color="text-orange-400"
                />
              )}
              {account.questCount > 0 && (
                <StatBox
                  label="Active Quests"
                  value={account.questCount.toString()}
                  color="text-violet-400"
                />
              )}
            </div>

            {/* Badges Section */}
            {account.badges && Object.keys(account.badges).length > 0 && (
              <div className="animate-in fade-in slide-in-from-bottom duration-500 delay-50">
                <div className="flex items-center gap-2 mb-2 md:mb-3">
                  <Award className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                  <h3 className="text-base md:text-lg font-bold text-foreground">Badges</h3>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {Object.keys(account.badges).length} earned
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {Object.entries(account.badges)
                    .sort(([, a], [, b]) => b - a)
                    .map(([name, level]) => (
                      <BadgeCard key={name} name={name} level={level} />
                    ))}
                </div>
              </div>
            )}

            {/* Amulets Section - Circular icons like reference image */}
            <div className="animate-in fade-in slide-in-from-bottom duration-500 delay-100">
              <div className="flex items-center gap-2 mb-2 md:mb-3">
                <Diamond className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                <h3 className="text-base md:text-lg font-bold text-foreground">Amulets</h3>
              </div>
              {account.amulets && account.amulets.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {/* Amulet Icons Row */}
                  <div className="flex items-center gap-3 flex-wrap">
                    {account.amulets.map((amulet) => (
                      <AmuletIcon
                        key={amulet.id}
                        amulet={amulet}
                        isSelected={selectedAmulet?.id === amulet.id}
                        onClick={() => setSelectedAmulet(selectedAmulet?.id === amulet.id ? null : amulet)}
                      />
                    ))}
                  </div>
                  
                  {/* Selected Amulet Details */}
                  {selectedAmulet && (
                    <div className="p-4 rounded-lg bg-muted/50 border border-border animate-in fade-in slide-in-from-top duration-200">
                      <h4 className="font-bold text-foreground mb-2">{selectedAmulet.name}</h4>
                      <div className="space-y-1">
                        {selectedAmulet.stats.map((stat, index) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">{stat.name}</span>
                            <span className="font-medium text-rose-400">
                              {stat.value}{stat.unit || ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">No amulets equipped</p>
              )}
            </div>

            {/* Active Nectars Section */}
            <div className="animate-in fade-in slide-in-from-bottom duration-500 delay-200">
              <h3 className="text-lg font-bold text-foreground mb-3">
                Active Nectars
              </h3>
              {account.nectars && account.nectars.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {account.nectars.map((nectar, index) => (
                    <div
                      key={nectar.type}
                      className="animate-in fade-in slide-in-from-bottom duration-300"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <NectarCard nectar={nectar} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No active nectars</p>
              )}
            </div>

            {/* New Items This Session */}
            <div className="animate-in fade-in slide-in-from-bottom duration-500 delay-300">
              <h3 className="text-base md:text-lg font-bold text-foreground mb-2 md:mb-3">
                New Items This Session
              </h3>
              {account.newItems && account.newItems.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {account.newItems.map((item, index) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 animate-in fade-in duration-300 hover:scale-105 transition-transform"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <Package className="h-4 w-4 text-emerald-400" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-emerald-400">
                          +{formatNumber(item.count)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">
                  No new items collected yet this session
                </p>
              )}
            </div>

            {/* Delete Account Button */}
            <div className="pt-4 border-t border-border animate-in fade-in slide-in-from-bottom duration-500 delay-400">
              {deleteError && (
                <p className="mb-3 text-sm text-destructive">{deleteError}</p>
              )}
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-2 text-sm text-destructive hover:text-destructive/80 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                Delete Account Data
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Account Data</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete all data for <strong>{account.name}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function StatBox({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="p-3 md:p-4 rounded-lg md:rounded-xl bg-muted/50 border border-border hover:border-primary/20 transition-colors">
      <p className="text-[10px] md:text-xs text-muted-foreground mb-0.5 md:mb-1">{label}</p>
      <p className={cn("text-lg md:text-xl font-bold truncate", color)}>{value}</p>
    </div>
  );
}

function AmuletIcon({
  amulet,
  isSelected,
  onClick,
}: {
  amulet: Amulet;
  isSelected: boolean;
  onClick: () => void;
}) {
  const color = AMULET_COLORS[amulet.type] || "#ffd700";
  const amuletImage = getAmuletAsset(amulet.type);

  // Fallback icon based on type
  const getIcon = () => {
    switch (amulet.type) {
      case "star":
      case "supreme_star":
        return <Star className="h-5 w-5" style={{ color }} />;
      case "moon":
        return <Moon className="h-5 w-5" style={{ color }} />;
      default:
        return <Diamond className="h-5 w-5" style={{ color }} />;
    }
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "h-10 w-10 md:h-12 md:w-12 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 md:hover:scale-110 overflow-hidden",
        isSelected
          ? "ring-2 ring-primary ring-offset-2 ring-offset-background scale-105 md:scale-110"
          : "md:hover:ring-2 md:hover:ring-primary/50 md:hover:ring-offset-2 md:hover:ring-offset-background"
      )}
      style={{
        backgroundColor: `${color}20`,
        border: `2px solid ${color}60`
      }}
      title={amulet.name}
    >
      {amuletImage ? (
        <img src={amuletImage} alt={amulet.name} className="h-7 w-7 md:h-8 md:w-8 object-contain drop-shadow-sm" />
      ) : (
        getIcon()
      )}
    </button>
  );
}

function BadgeCard({ name, level }: { name: string; level: number }) {
  const LEVEL_COLORS = ["#b45309", "#9ca3af", "#f59e0b", "#22d3ee", "#a855f7"] as const;
  const safeLevel = Math.max(1, Math.min(5, level));
  const color = LEVEL_COLORS[safeLevel - 1];
  const tierName = getBadgeTierName(level);
  const badgeImage = getBadgeAsset(name, level);

  return (
    <div
      className="p-2.5 rounded-lg border hover:scale-[1.02] transition-all duration-200"
      style={{ borderColor: `${color}40`, background: `${color}08` }}
    >
      <div className="flex items-center gap-2">
        <div
          className="h-9 w-9 rounded-md flex items-center justify-center shrink-0 overflow-hidden"
          style={{ backgroundColor: `${color}15` }}
        >
          {badgeImage ? (
            <img src={badgeImage} alt={`${name} ${tierName}`} className="h-8 w-8 object-contain" />
          ) : (
            <Award className="h-4 w-4" style={{ color }} />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground truncate leading-tight">{name}</p>
          <p className="text-[10px]" style={{ color }}>
            {tierName}
          </p>
        </div>
      </div>
    </div>
  );
}

function NectarCard({ nectar }: { nectar: NectarTimer }) {
  const color = NECTAR_COLORS[nectar.type] || "#ffffff";
  const percentGone = ((nectar.totalTime - nectar.timeRemaining) / nectar.totalTime) * 100;
  const hoursLeft = Math.floor(nectar.timeRemaining / 3600);
  const minutesLeft = Math.floor((nectar.timeRemaining % 3600) / 60);

  const isExpired = nectar.timeRemaining <= 0;

  return (
    <div
      className={cn(
        "p-3 rounded-lg border transition-all hover:scale-[1.02]",
        isExpired
          ? "bg-muted/30 border-border opacity-50"
          : "bg-muted/50 border-border"
      )}
      style={!isExpired ? { borderColor: `${color}50` } : undefined}
    >
      <div className="flex items-center justify-between mb-2">
        <span
          className="text-sm font-medium capitalize"
          style={{ color: isExpired ? undefined : color }}
        >
          {nectar.type}
        </span>
        {!isExpired && (
          <span className="text-xs text-muted-foreground">
            {percentGone.toFixed(0)}% used
          </span>
        )}
      </div>
      {isExpired ? (
        <p className="text-sm text-muted-foreground">Expired</p>
      ) : (
        <>
          <p className="text-lg font-bold text-foreground">
            {hoursLeft}h {minutesLeft}m
          </p>
          <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500 progress-animated"
              style={{
                width: `${100 - percentGone}%`,
                backgroundColor: color,
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
