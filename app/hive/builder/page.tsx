"use client";

import { useEffect, useState } from "react";

import { HiveGrid, BeeCountList } from "@/components/hive-grid";
import { cn } from "@/lib/utils";
import {
  Save,
  Share2,
  Trash2,
  Crown,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Bee } from "@/lib/types";
import { BEE_REGISTRY } from "@/lib/data/bees";
import { getRarityBgColor } from "@/lib/data/constants";
import { getBeeFaceAsset } from "@/lib/asset-paths";

// All bee names from BEE_REGISTRY
const BEE_PALETTE = Object.keys(BEE_REGISTRY).map(name => ({
  name,
  type: BEE_REGISTRY[name].rarity,
}));

const HIVE_LIBRARY_KEY = "hivetracker:hive-library";

export default function HiveBuilderPage() {
  return <HiveBuilder />;
}

function HiveBuilder() {
  const [hive, setHive] = useState<(Bee | null)[]>(Array(50).fill(null));
  const [selectedPaletteBee, setSelectedPaletteBee] = useState<string | null>(null);
  const [selectedBeeGifted, setSelectedBeeGifted] = useState(false);
  const [selectedBeeLevel, setSelectedBeeLevel] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [hiveName, setHiveName] = useState("My Hive");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const shared = params.get("hive");
      if (shared) {
        const decoded = JSON.parse(window.atob(shared));
        if (Array.isArray(decoded?.hive)) {
          setHive(decoded.hive);
        }
        if (decoded?.name) {
          setHiveName(String(decoded.name));
        }
        setStatusMessage("Loaded shared hive.");
        return;
      }

      const saved = window.localStorage.getItem(HIVE_LIBRARY_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      const latest = Array.isArray(parsed) ? parsed[0] : null;
      if (latest?.hive && Array.isArray(latest.hive)) {
        setHive(latest.hive);
        if (latest.name) {
          setHiveName(String(latest.name));
        }
      }
    } catch {
      setStatusMessage("Unable to load saved hive data.");
    }
  }, []);

  const handleSlotClick = (bee: Bee | null, index: number) => {
    if (selectedPaletteBee) {
      // Place bee
      const newHive = [...hive];
      const beeData = BEE_REGISTRY[selectedPaletteBee];
      if (beeData) {
        newHive[index] = {
          id: `${index}`,
          name: selectedPaletteBee,
          type: beeData.rarity,
          level: selectedBeeLevel,
          gifted: selectedBeeGifted,
          hiveIndex: index,
        };
        setHive(newHive);
      }
    } else if (bee) {
      // Remove bee on click if no palette bee selected
      const newHive = [...hive];
      newHive[index] = null;
      setHive(newHive);
    }
  };

  const handleClearHive = () => {
    setHive(Array(50).fill(null));
    setStatusMessage("Hive cleared.");
  };

  const handleSaveHive = () => {
    try {
      const snapshot = {
        id: `${Date.now()}`,
        name: hiveName.trim() || "My Hive",
        hive,
        savedAt: new Date().toISOString(),
      };
      const existing = JSON.parse(window.localStorage.getItem(HIVE_LIBRARY_KEY) || "[]");
      const next = [snapshot, ...(Array.isArray(existing) ? existing : [])].slice(0, 10);
      window.localStorage.setItem(HIVE_LIBRARY_KEY, JSON.stringify(next));
      setStatusMessage(`Saved "${snapshot.name}" to your local hive library.`);
    } catch {
      setStatusMessage("Failed to save hive.");
    }
  };

  const handleShareHive = async () => {
    try {
      const payload = window.btoa(JSON.stringify({
        name: hiveName.trim() || "My Hive",
        hive,
      }));
      const shareUrl = `${window.location.origin}${window.location.pathname}?hive=${encodeURIComponent(payload)}`;
      await navigator.clipboard.writeText(shareUrl);
      setStatusMessage("Share link copied to clipboard.");
    } catch {
      setStatusMessage("Failed to create share link.");
    }
  };

  const filteredPalette = BEE_PALETTE.filter((bee) => {
    const matchesSearch = bee.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || bee.type === filterType;
    return matchesSearch && matchesType;
  });

  const beeCount = hive.filter((b) => b !== null).length;
  const giftedCount = hive.filter((b) => b?.gifted).length;
  const beesInHive = hive.filter((b): b is Bee => b !== null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Hive Builder</h1>
          <p className="text-muted-foreground mt-1">
            Create a custom hive and save it to your library
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={handleShareHive}>
            <Share2 className="h-4 w-4" />
            Share
          </Button>
          <Button size="sm" className="gap-2" onClick={handleSaveHive}>
            <Save className="h-4 w-4" />
            Save to Library
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Hive Board */}
        <div className="xl:col-span-2 space-y-4">
          <HiveGrid
            bees={beesInHive}
            onSelectBee={handleSlotClick}
            editable
          />

          {/* Hive Name */}
          <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
            <label className="text-sm font-medium text-muted-foreground whitespace-nowrap">
              Hive Name:
            </label>
            <input
              type="text"
              value={hiveName}
              onChange={(e) => setHiveName(e.target.value)}
              className="flex-1 h-9 px-3 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearHive}
              className="gap-2 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              Clear
            </Button>
          </div>

          {/* Bee Count Summary */}
          <div className="p-4 rounded-xl bg-card border border-border">
            <h3 className="text-sm font-bold text-foreground mb-3">
              Bee Counts ({beeCount}/50)
            </h3>
            <BeeCountList bees={beesInHive} />
          </div>
        </div>

        {/* Bee Palette */}
        <div className="space-y-4">
          {/* Default Placement Properties */}
          <div className="p-4 rounded-xl bg-card border border-border">
            <h3 className="text-sm font-bold text-foreground mb-3">
              Default Placement Properties
            </h3>
            
            <div className="space-y-3">
              {/* Gifted Toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Is Gifted</span>
                <button
                  onClick={() => setSelectedBeeGifted(!selectedBeeGifted)}
                  className={cn(
                    "relative h-6 w-11 rounded-full transition-colors",
                    selectedBeeGifted 
                      ? "bg-amber-500" 
                      : "bg-muted border border-border"
                  )}
                >
                  <span 
                    className={cn(
                      "absolute top-1 h-4 w-4 rounded-full bg-white transition-transform",
                      selectedBeeGifted ? "left-6" : "left-1"
                    )}
                  />
                </button>
              </div>
              
              {/* Level */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Level</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedBeeLevel(Math.max(1, selectedBeeLevel - 1))}
                    className="h-7 w-7 rounded bg-muted border border-border flex items-center justify-center text-sm hover:bg-muted/80"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-mono text-sm">
                    {selectedBeeLevel}
                  </span>
                  <button
                    onClick={() => setSelectedBeeLevel(Math.min(25, selectedBeeLevel + 1))}
                    className="h-7 w-7 rounded bg-muted border border-border flex items-center justify-center text-sm hover:bg-muted/80"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {selectedPaletteBee && (
              <div className="mt-3 p-2 rounded bg-muted/50 text-xs text-muted-foreground">
                Click a hive slot to place <strong className="text-foreground">{selectedPaletteBee}</strong>
              </div>
            )}
          </div>

          {/* Bee Selection */}
          <div className="p-4 rounded-xl bg-card border border-border">
            <h3 className="text-sm font-bold text-foreground mb-3">
              Select Bee to Insert
            </h3>

            {/* Search */}
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search bees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            {/* Filter */}
            <div className="flex gap-1 flex-wrap mb-3">
              {["all", "common", "rare", "epic", "legendary", "mythic", "event"].map(
                (type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={cn(
                      "px-2 py-1 rounded text-xs font-medium transition-colors capitalize",
                      filterType === type
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {type}
                  </button>
                )
              )}
            </div>

            {/* Bee Grid - Honeycomb palette with PNG faces */}
            <div className="grid grid-cols-5 gap-1.5 max-h-[400px] overflow-y-auto pr-1">
              {filteredPalette.map((bee) => {
                const faceUrl = getBeeFaceAsset(bee.name);
                const isSelected = selectedPaletteBee === bee.name;
                const showGifted = selectedBeeGifted;
                const giftedGlow = "drop-shadow(0 0 8px rgba(255, 213, 9, 0.9)) drop-shadow(0 0 4px rgba(255, 213, 9, 0.6))";

                return (
                  <button
                    key={bee.name}
                    onClick={() =>
                      setSelectedPaletteBee(isSelected ? null : bee.name)
                    }
                    className={cn(
                      "relative p-1 rounded-lg border transition-all hover:scale-105",
                      isSelected
                        ? "ring-2 ring-primary border-primary"
                        : "border-border hover:border-primary/50"
                    )}
                    style={{
                      backgroundColor: `${getRarityBgColor(bee.type)}20`,
                    }}
                    title={bee.name}
                  >
                    {/* Honeycomb hex with bee face */}
                    <div className="flex justify-center mb-1">
                      <svg
                        viewBox="0 0 100 87"
                        className="w-full"
                        style={{
                          filter: showGifted ? giftedGlow : undefined,
                        }}
                      >
                        <polygon
                          points="25,0 75,0 100,43.5 75,87 25,87 0,43.5"
                          fill={getRarityBgColor(bee.type)}
                          stroke={showGifted ? "#ffd509" : "#c9a227"}
                          strokeWidth={showGifted ? "5" : "2.5"}
                        />
                        {faceUrl && (
                          <image
                            href={faceUrl}
                            x="20"
                            y="10"
                            width="60"
                            height="60"
                            preserveAspectRatio="xMidYMid meet"
                          />
                        )}
                        {/* Gifted star badge */}
                        {showGifted && (
                          <g transform="translate(80, 8)">
                            <circle cx="0" cy="0" r="10" fill="#ffd509" stroke="#b8960a" strokeWidth="1.5" />
                            <text x="0" y="4" textAnchor="middle" fill="#7a5c00" fontSize="12" fontWeight="bold">★</text>
                          </g>
                        )}
                      </svg>
                    </div>
                    <p className="text-[9px] text-center truncate text-foreground">
                      {bee.name.replace(" Bee", "")}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
