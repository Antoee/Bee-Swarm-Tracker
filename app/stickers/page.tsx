"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/components/app-shell";
import { LoadingState, EmptyState } from "@/components/empty-state";
import { useAccounts, useStickers, useBeequips, useCurrentStickers } from "@/lib/firebase-hooks";
import { cn, getRarityColor } from "@/lib/utils";
import {
  Search,
  Sticker,
  ChevronDown,
  Check,
  Grid3X3,
  List,
  Eye,
  EyeOff,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Sticker as StickerType, Beequip } from "@/lib/types";

type TabType = "stickers" | "beequips";

export default function StickersPage() {
  return <StickersView />;
}

function StickersView() {
  const { selectedAccountId, setSelectedAccountId } = useApp();
  const { accounts } = useAccounts();
  const { stickers, loading: stickersLoading } = useStickers(selectedAccountId || "");
  const { currentStickers, loading: currentStickersLoading } = useCurrentStickers(selectedAccountId || "");
  const { beequips, loading: beequipsLoading } = useBeequips(selectedAccountId || "");

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("stickers");
  const [showOwned, setShowOwned] = useState(true);
  const [showMissing, setShowMissing] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filterRarity, setFilterRarity] = useState<string>("all");
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [selectedBeequip, setSelectedBeequip] = useState<Beequip | null>(null);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
  const loading = stickersLoading || beequipsLoading || currentStickersLoading;

  // Filter stickers (collection)
  const filteredStickers = stickers.filter((sticker) => {
    const matchesSearch = sticker.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesOwnership = (showOwned && sticker.owned) || (showMissing && !sticker.owned);
    return matchesSearch && matchesOwnership;
  });

  // Filter beequips
  const filteredBeequips = beequips.filter((beequip) => {
    const matchesSearch = beequip.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRarity = filterRarity === "all" || beequip.rarity === filterRarity;
    return matchesSearch && matchesRarity;
  });

  // Stats
  const ownedCount = stickers.filter((s) => s.owned).length;
  const totalCount = stickers.length;
  const completionPercent = totalCount > 0 ? (ownedCount / totalCount) * 100 : 0;

  if (!selectedAccountId) {
    return (
      <motion.div 
        className="space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Stickers & Beequips</h1>
          <p className="text-muted-foreground mt-1">
            Track your sticker collection and beequips
          </p>
        </div>
        
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Sticker className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">Select an Account</h3>
          <p className="text-muted-foreground text-center mb-6 max-w-md">
            Choose an account to view your sticker collection and beequips
          </p>
          <Dialog open={accountDialogOpen} onOpenChange={setAccountDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <Users className="h-5 w-5" />
                Select Account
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
                      setSelectedAccountId(account.id);
                      setAccountDialogOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-lg border transition-all",
                      selectedAccountId === account.id
                        ? "bg-primary/10 border-primary"
                        : "bg-card border-border hover:bg-muted"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-3 w-3 rounded-full",
                        account.isOnline ? "bg-emerald-500" : "bg-muted-foreground"
                      )} />
                      <span className="font-medium">{account.name}</span>
                    </div>
                    {selectedAccountId === account.id && (
                      <Check className="h-5 w-5 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>
    );
  }

  if (loading) {
    return <LoadingState message="Loading collection..." />;
  }

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <motion.div 
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Stickers & Beequips</h1>
          <p className="text-muted-foreground mt-1">
            Viewing collection for{" "}
            <span className="text-foreground font-medium">
              {selectedAccount?.name}
            </span>
          </p>
        </div>

        {/* Account Selector Button */}
        <Dialog open={accountDialogOpen} onOpenChange={setAccountDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Users className="h-4 w-4" />
              {selectedAccount?.name || "Select Account"}
              <ChevronDown className="h-4 w-4" />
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
                    setSelectedAccountId(account.id);
                    setAccountDialogOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between p-3 rounded-lg border transition-all",
                    selectedAccountId === account.id
                      ? "bg-primary/10 border-primary"
                      : "bg-card border-border hover:bg-muted"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-3 w-3 rounded-full",
                      account.isOnline ? "bg-emerald-500" : "bg-muted-foreground"
                    )} />
                    <span className="font-medium">{account.name}</span>
                  </div>
                  {selectedAccountId === account.id && (
                    <Check className="h-5 w-5 text-primary" />
                  )}
                </button>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Tabs */}
      <motion.div 
        className="flex items-center gap-1 p-1 rounded-xl bg-muted/50 border border-border"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <button
          onClick={() => setActiveTab("stickers")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
            activeTab === "stickers"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-background/50"
          )}
        >
          <Sticker className="h-4 w-4" />
          Stickers
          <span className={cn(
            "px-1.5 py-0.5 rounded-full text-xs",
            activeTab === "stickers" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          )}>
            {stickers.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("beequips")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
            activeTab === "beequips"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-background/50"
          )}
        >
          <Shield className="h-4 w-4" />
          Beequips
          <span className={cn(
            "px-1.5 py-0.5 rounded-full text-xs",
            activeTab === "beequips" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          )}>
            {beequips.length}
          </span>
        </button>
      </motion.div>

      <AnimatePresence mode="wait">
        {activeTab === "stickers" && (
          <motion.div
            key="stickers"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Collection Progress */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 via-purple-400/5 to-transparent border border-purple-500/20">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm text-purple-400/80">Sticker Stack Collection</p>
                  <p className="text-2xl font-bold text-purple-400">
                    {ownedCount} / {totalCount}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-purple-400">
                    {completionPercent.toFixed(1)}%
                  </p>
                </div>
              </div>
              <div className="h-3 rounded-full bg-purple-950/50 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPercent}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Current Stickers in Inventory */}
            {currentStickers.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-foreground mb-3">Current Stickers (In Inventory)</h3>
                <div className="flex gap-2 flex-wrap">
                  {currentStickers.map((sticker, index) => (
                    <motion.div
                      key={sticker.id}
                      className={cn(
                        "px-3 py-2 rounded-lg border text-sm font-medium",
                        getRarityColor(sticker.rarity)
                      )}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <span className="inline-flex items-center gap-2">
                        {sticker.imagePath ? (
                          <img src={sticker.imagePath} alt={sticker.name} className="h-5 w-5 rounded object-contain" />
                        ) : (
                          <Sticker className="h-4 w-4" />
                        )}
                        <span>{sticker.name} x{sticker.stackCount || 1}</span>
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-card border border-border">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search stickers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-9 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  variant={showOwned ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowOwned(!showOwned)}
                  className="gap-1 transition-all"
                >
                  {showOwned ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  <span className="hidden sm:inline">Owned</span>
                </Button>

                <Button
                  variant={showMissing ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowMissing(!showMissing)}
                  className="gap-1 transition-all"
                >
                  {showMissing ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  <span className="hidden sm:inline">Missing</span>
                </Button>

                <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={cn(
                      "p-2 rounded-md transition-colors",
                      viewMode === "grid"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={cn(
                      "p-2 rounded-md transition-colors",
                      viewMode === "list"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Sticker Grid */}
            {filteredStickers.length > 0 ? (
              <div
                className={cn(
                  "grid gap-3",
                  viewMode === "grid"
                    ? "grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8"
                    : "grid-cols-1 md:grid-cols-2"
                )}
              >
                {filteredStickers.map((sticker, index) => (
                  <motion.div
                    key={sticker.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: Math.min(index * 0.02, 0.4) }}
                  >
                    <StickerCard sticker={sticker} viewMode={viewMode} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Sticker}
                title="No Stickers Found"
                description={searchQuery ? "Try adjusting your search or filters" : "Stickers from your account will appear here"}
              />
            )}
          </motion.div>
        )}

        {activeTab === "beequips" && (
          <motion.div
            key="beequips"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Toolbar for Beequips */}
            <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-card border border-border">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search beequips..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-9 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
              </div>

              <select
                value={filterRarity}
                onChange={(e) => setFilterRarity(e.target.value)}
                className="h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="all">All Rarities</option>
                <option value="common">Common</option>
                <option value="rare">Rare</option>
                <option value="epic">Epic</option>
                <option value="legendary">Legendary</option>
                <option value="mythic">Mythic</option>
              </select>
            </div>

            {/* Beequips Grid */}
            {filteredBeequips.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredBeequips.map((beequip, index) => (
                  <motion.div
                    key={beequip.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <BeequipCard beequip={beequip} onClick={() => setSelectedBeequip(beequip)} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Shield}
                title="No Beequips Found"
                description={searchQuery ? "Try adjusting your search or filters" : "Beequips from your account will appear here"}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {selectedBeequip && (
        <BeequipDetailModal beequip={selectedBeequip} onClose={() => setSelectedBeequip(null)} />
      )}
    </motion.div>
  );
}

function StickerCard({
  sticker,
  viewMode,
}: {
  sticker: StickerType;
  viewMode: "grid" | "list";
}) {
  if (viewMode === "list") {
    return (
      <div
        className={cn(
          "flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 hover:scale-[1.01]",
          sticker.owned
            ? "bg-card border-border"
            : "bg-muted/30 border-border/50 opacity-60",
          getRarityColor(sticker.rarity)
        )}
      >
        <div className="h-12 w-12 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
          {sticker.imagePath ? (
            <img src={sticker.imagePath} alt={sticker.name} className="h-10 w-10 object-contain" />
          ) : (
            <Sticker className="h-6 w-6 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-foreground truncate">{sticker.name}</h4>
          <p className="text-xs text-muted-foreground">{sticker.owned ? "Owned" : "Missing"}</p>
        </div>
        {sticker.owned ? (
          <div className="flex items-center gap-2">
            {sticker.stackCount && sticker.stackCount > 0 && (
              <span className="text-sm font-bold text-primary">x{sticker.stackCount}</span>
            )}
            <Check className="h-5 w-5 text-emerald-500 shrink-0" />
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Missing</span>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group relative rounded-xl border p-2 transition-all duration-200 hover:scale-105",
        sticker.owned
          ? "bg-card border-border"
          : "bg-muted/30 border-border/50 opacity-50 grayscale",
        getRarityColor(sticker.rarity)
      )}
    >
      <div className="aspect-square rounded-lg bg-muted/50 flex items-center justify-center mb-2 overflow-hidden">
        {sticker.imagePath ? (
          <img
            src={sticker.imagePath}
            alt={sticker.name}
            className={cn(
              "h-full w-full object-contain p-2 transition-transform group-hover:scale-110",
              sticker.owned ? "" : "opacity-60"
            )}
          />
        ) : (
          <Sticker
            className={cn(
              "h-8 w-8 transition-transform group-hover:scale-110",
              sticker.owned ? "text-foreground" : "text-muted-foreground"
            )}
          />
        )}
      </div>

      <p className="text-xs font-medium text-foreground truncate text-center">
        {sticker.name}
      </p>

      {sticker.owned && (
        <>
          <div className="absolute top-1 right-1 h-5 w-5 rounded-full bg-emerald-500 flex items-center justify-center">
            <Check className="h-3 w-3 text-white" />
          </div>
          {sticker.stackCount && sticker.stackCount > 0 && (
            <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-primary text-xs font-bold text-primary-foreground">
              x{sticker.stackCount}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function BeequipCard({ beequip, onClick }: { beequip: Beequip; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "group rounded-xl border p-3 transition-all duration-200 hover:scale-105 cursor-pointer",
        getRarityColor(beequip.rarity)
      )}
    >
      <div className="aspect-square rounded-lg bg-background/50 flex items-center justify-center mb-2 overflow-hidden">
        {beequip.imagePath ? (
          <img
            src={beequip.imagePath}
            alt={beequip.name}
            className="h-full w-full object-contain p-3 group-hover:scale-110 transition-transform"
          />
        ) : (
          <span className="text-3xl font-bold text-muted-foreground group-hover:scale-110 transition-transform">
            {beequip.name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      <h4 className="font-medium text-foreground text-sm truncate">{beequip.name}</h4>
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs text-muted-foreground">{beequip.imagePath?.includes("/Beesmas/") ? "Beesmas" : "Non Beesmas"}</span>
        <span className="text-xs text-primary font-medium">{potentialToStars(beequip.potential)}</span>
      </div>

      {beequip.waxes > 0 && (
        <div className="flex items-center gap-1 mt-2">
          {Array.from({ length: beequip.waxes }).map((_, i) => (
            <div key={i} className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          ))}
        </div>
      )}
    </div>
  );
}

function BeequipDetailModal({ beequip, onClose }: { beequip: Beequip; onClose: () => void }) {
  const waxCount = Math.max(0, Math.min(5, Number(beequip.waxes || 0)));
  const isBeesmas = beequip.imagePath?.includes("/Beesmas/");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="h-24 w-24 rounded-xl bg-muted/60 flex items-center justify-center overflow-hidden">
              {beequip.imagePath ? <img src={beequip.imagePath} alt={beequip.name} className="h-full w-full object-contain p-2" /> : null}
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">{beequip.name}</h3>
              <div className="mt-2 space-y-1 text-sm">
                <div className="text-muted-foreground">{isBeesmas ? "Beesmas" : "Non Beesmas"}</div>
                <div className="text-foreground">Potential: {potentialToStars(beequip.potential)}</div>
                <div className="text-foreground">Waxes Used: {waxCount}</div>
              </div>
            </div>
          </div>
          <Button variant="destructive" size="icon" onClick={onClose}>X</Button>
        </div>

        <div className="mt-5 rounded-xl bg-muted/30 p-4">
          <h4 className="font-semibold text-foreground mb-3">Stats</h4>
          {Object.keys(beequip.stats).length > 0 ? (
            <div className="space-y-2">
              {Object.entries(beequip.stats).map(([name, value]) => (
                <div key={name} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{name}</span>
                  <span className={cn("font-medium", Number(value) >= 0 ? "text-emerald-400" : "text-red-400")}>
                    {Number(value) >= 0 ? "+" : ""}{value}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">No stat data was found for this beequip.</div>
          )}
        </div>

        <div className="mt-4">
          <h4 className="font-semibold text-foreground mb-3">Waxes</h4>
          <div className="flex gap-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className={cn("h-10 w-10 rounded-lg border", index < waxCount ? "bg-amber-400/30 border-amber-400/50" : "bg-muted/40 border-border")} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function potentialToStars(potential: number) {
  const stars = Math.max(1, Math.min(5, Math.round((Number(potential || 0) / 100) * 5)));
  return `${"\u2605".repeat(stars)}${"\u2606".repeat(5 - stars)}`;
}
