"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Bee } from "@/lib/types";
import { getRarityBgColor, HIVE_LAYOUT } from "@/lib/data/constants";
import { BEE_REGISTRY } from "@/lib/data/bees";
import { getBeeFaceAsset } from "@/lib/asset-paths";
import { X } from "lucide-react";

interface HiveGridProps {
  bees: Bee[];
  onSelectBee?: (bee: Bee | null, index: number) => void;
  selectedIndex?: number;
  editable?: boolean;
  showTitle?: boolean;
  title?: string;
  onEditClick?: () => void;
}

// Layout constants from centralized config
const {
  SLOT_WIDTH,
  SLOT_HEIGHT,
  COLUMN_OFFSET,
  HORIZONTAL_OVERLAP,
  VERTICAL_GAP,
  SLOT_GAP,
  COLUMNS,
  ROWS_PER_COLUMN,
  TOTAL_SLOTS,
} = HIVE_LAYOUT;

// Face data is now imported from @/lib/data/faces
// To add new bee faces, edit /lib/data/faces.ts

// Generate slot positions in columns
// Slot numbering: column by column, bottom to top
// Column 0: slots 1-10 (bottom-aligned)
// Column 1: slots 11-20 (shifted UP)
// Column 2: slots 21-30 (bottom-aligned)
// Column 3: slots 31-40 (shifted UP)
// Column 4: slots 41-50 (bottom-aligned)
function generateSlotPositions(): { slotNum: number; col: number; row: number }[] {
  const positions: { slotNum: number; col: number; row: number }[] = [];
  let slotNum = 1;
  
  for (let col = 0; col < COLUMNS; col++) {
    for (let row = 0; row < ROWS_PER_COLUMN && slotNum <= TOTAL_SLOTS; row++) {
      positions.push({ slotNum, col, row });
      slotNum++;
    }
  }
  
  return positions;
}

const SLOT_POSITIONS = generateSlotPositions();

export function HiveGrid({
  bees,
  onSelectBee,
  selectedIndex,
  editable = false,
  showTitle = true,
  title = "My Hive",
  onEditClick,
}: HiveGridProps) {
  const [selectedBeeForPopup, setSelectedBeeForPopup] = useState<Bee | null>(null);

  // Create a map of slot index to bee
  const slotToBee = new Map<number, Bee>();
  bees.forEach((bee) => {
    if (bee.hiveIndex !== undefined) {
      slotToBee.set(bee.hiveIndex + 1, bee);
    }
  });

  const handleSlotClick = (bee: Bee | null, slotNum: number) => {
    if (editable) {
      onSelectBee?.(bee, slotNum - 1);
    } else if (bee) {
      setSelectedBeeForPopup(bee);
    }
  };

  const closePopup = () => {
    setSelectedBeeForPopup(null);
  };

  // Calculate hive dimensions
  const effectiveColWidth = SLOT_WIDTH - HORIZONTAL_OVERLAP;
  const hiveWidth = SLOT_WIDTH + (COLUMNS - 1) * effectiveColWidth;
  const hiveHeight = ROWS_PER_COLUMN * (SLOT_HEIGHT + VERTICAL_GAP) + COLUMN_OFFSET;

  return (
    <div className="relative">
      {/* Header */}
      {showTitle && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
              1
            </div>
            <span className="font-bold text-foreground">{title}</span>
          </div>
          {onEditClick && (
            <button
              onClick={onEditClick}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Edit Hive
            </button>
          )}
        </div>
      )}

      {/* Outer Panel - Dark game UI style - centered in frame */}
      <div 
        className="bg-[#1a1812] rounded-xl border-2 border-[#3d3526] shadow-lg mx-auto flex justify-center"
        style={{ padding: "8px", width: "fit-content" }}
      >
        {/* Inner Hive Container - Honey/olive background */}
        <div 
          className="relative bg-[#2d2a1e] rounded-lg"
          style={{ 
            paddingLeft: "12px",
            paddingTop: "8px",
            paddingBottom: "8px",
            paddingRight: "8px",
            width: `${hiveWidth + 20}px`,
            height: `${hiveHeight + 16}px`,
          }}
        >
          {/* Render slots using absolute positioning */}
          {SLOT_POSITIONS.map(({ slotNum, col, row }) => {
            const bee = slotToBee.get(slotNum);
            const isSelected = selectedIndex === slotNum - 1;
            
            // Calculate position
            const x = col * effectiveColWidth;
            // Columns 1, 3 (odd indices = 1,3) are shifted UP (lower y value)
            // Columns 0, 2, 4 (even indices) are at the bottom (higher y value)
            const yOffset = col % 2 === 0 ? COLUMN_OFFSET : 0;
            // Row position: row 0 is at bottom (highest y), row 9 is at top (lowest y)
            // slot 1 is bottom of column 1, slot 10 is top of column 1
            const y = (ROWS_PER_COLUMN - 1 - row) * (SLOT_HEIGHT + VERTICAL_GAP) + yOffset;

            return (
              <div
                key={slotNum}
                className="absolute"
                style={{
                  left: `${x}px`,
                  top: `${y}px`,
                  width: `${SLOT_WIDTH}px`,
                  height: `${SLOT_HEIGHT}px`,
                }}
              >
                <HiveSlot
                  bee={bee || null}
                  slotNumber={slotNum}
                  isSelected={isSelected}
                  onClick={() => handleSlotClick(bee || null, slotNum)}
                  editable={editable}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bee Detail Popup */}
      {selectedBeeForPopup && (
        <BeeDetailPopup
          bee={selectedBeeForPopup}
          onClose={closePopup}
        />
      )}
    </div>
  );
}

interface HiveSlotProps {
  bee: Bee | null;
  slotNumber: number;
  isSelected: boolean;
  onClick?: () => void;
  editable?: boolean;
}

function HiveSlot({ bee, slotNumber, isSelected, onClick, editable }: HiveSlotProps) {
  const isEmpty = !bee;
  const isGifted = bee?.gifted;
  
  // Colors
  const emptyBgColor = "#3d3526"; // Dark brown for empty
  const filledBgColor = bee ? getRarityBgColor(bee.type) : emptyBgColor;
  const borderColor = "#c9a227"; // Gold/yellow border
  const giftedBorderColor = "#ffd509"; // Bright gold for gifted
  const giftedGlow = "drop-shadow(0 0 12px rgba(255, 213, 9, 0.9)) drop-shadow(0 0 6px rgba(255, 213, 9, 0.7))";
  
  // Get bee face PNG asset
  const beeFaceUrl = bee ? getBeeFaceAsset(bee.name) : null;

  // Flat-top hexagon SVG points for viewBox 0 0 100 87
  // Flat edges on TOP and BOTTOM, pointy edges on LEFT and RIGHT
  // Points: top-left, top-right, right, bottom-right, bottom-left, left
  const hexPoints = "25,0 75,0 100,43.5 75,87 25,87 0,43.5";

  return (
    <button
      onClick={onClick}
      className={cn(
        "relative w-full h-full transition-all duration-150",
        isSelected && "z-10 scale-110",
        (editable || bee) && "cursor-pointer hover:scale-105 active:scale-95",
        !editable && !bee && "cursor-default"
      )}
    >
      {/* Hexagon SVG with face rendered inside */}
      <svg
        viewBox="0 0 100 87"
        className="absolute w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        style={{ 
          filter: isGifted ? giftedGlow : undefined,
          padding: "1px",
        }}
      >
        {/* Main hexagon fill - flat top/bottom hexagon */}
        <polygon
          points={hexPoints}
          fill={isEmpty ? emptyBgColor : filledBgColor}
          stroke={isGifted ? giftedBorderColor : isSelected ? "#f59e0b" : borderColor}
          strokeWidth={isGifted ? "6" : isSelected ? "4" : "2.5"}
        />

        {/* Inner highlight for depth - flat-top hexagon */}
        {!isEmpty && (
          <polygon
            points="28,4 72,4 95,43.5 72,83 28,83 5,43.5"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="2"
          />
        )}
        
        {/* Inner shadow for depth on empty slots - flat-top hexagon */}
        {isEmpty && (
          <polygon
            points="28,4 72,4 95,43.5 72,83 28,83 5,43.5"
            fill="rgba(0,0,0,0.3)"
          />
        )}

        {/* Bee Face - PNG image clipped to hexagon */}
        {bee && beeFaceUrl && (
          <image
            href={beeFaceUrl}
            x="20"
            y="8"
            width="60"
            height="60"
            preserveAspectRatio="xMidYMid meet"
          />
        )}

        {/* Level Badge - Bottom LEFT near left point */}
        {bee && (
          <text
            x="12"
            y="75"
            fill="white"
            fontSize="14"
            fontWeight="bold"
            style={{ 
              textShadow: "1px 1px 0 #000, -1px -1px 0 #000"
            }}
          >
            {bee.level}
          </text>
        )}
      </svg>
    </button>
  );
}

interface BeeDetailPopupProps {
  bee: Bee;
  onClose: () => void;
}

function BeeDetailPopup({ bee, onClose }: BeeDetailPopupProps) {
  const rarityColor = getRarityBgColor(bee.type);
  const borderColor = "#c9a227";
  const beeFaceUrl = getBeeFaceAsset(bee.name);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60"
        onClick={onClose}
      />

      {/* Popup */}
      <div className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 max-w-[90vw] animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-[#1f1f1f] rounded-xl border border-zinc-700 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="p-4 flex items-start gap-3">
            {/* Bee hex icon */}
            <div className="relative shrink-0" style={{ width: "60px", height: "52px" }}>
              <svg viewBox="0 0 100 87" className="w-full h-full">
                <polygon
                  points="25,0 75,0 100,43.5 75,87 25,87 0,43.5"
                  fill={rarityColor}
                  stroke={bee.gifted ? "#ffd509" : borderColor}
                  strokeWidth={bee.gifted ? "4" : "3"}
                  style={{ filter: bee.gifted ? "drop-shadow(0 0 6px rgba(255, 213, 9, 0.7))" : undefined }}
                />
                {beeFaceUrl && (
                  <image
                    href={beeFaceUrl}
                    x="25"
                    y="12"
                    width="50"
                    height="50"
                    preserveAspectRatio="xMidYMid meet"
                  />
                )}
              </svg>
              {/* Level badge */}
              <div
                className="absolute bottom-0 left-1 text-[10px] font-bold text-white"
                style={{ textShadow: "1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000" }}
              >
                {bee.level}
              </div>
            </div>
            
            {/* Bee Info */}
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-foreground">
                {bee.gifted ? "Gifted " : ""}{bee.name}
              </h3>
              <p className="text-sm text-muted-foreground">Level {bee.level}</p>
            </div>
            
            {/* Close button */}
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          
          {/* Enhancement Details */}
          <div className="px-4 pb-4 space-y-2">
            {bee.beequip ? (
              <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30">
                <p className="text-sm text-amber-300 font-medium">{bee.beequip.name}</p>
                {bee.beequip.stats && (
                  <div className="mt-1 space-y-0.5">
                    {Object.entries(bee.beequip.stats).map(([stat, value]) => (
                      <p key={stat} className="text-xs text-amber-200/70">
                        {stat}: +{value}%
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
            
            {bee.mutation ? (
              <div className="p-2 rounded bg-purple-500/10 border border-purple-500/30">
                <p className="text-sm text-purple-300">
                  Mutation: <span className="font-medium">{bee.mutation}</span>
                </p>
              </div>
            ) : null}
            
            {!bee.beequip && !bee.mutation && (
              <p className="text-sm text-muted-foreground italic">
                No additional enhancements
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// BeeCountList component - shows bee face, name, gifted count, and normal count
interface BeeCountListProps {
  bees: Bee[];
}

interface BeeCountData {
  name: string;
  normal: number;
  gifted: number;
  total: number;
}

export function BeeCountList({ bees }: BeeCountListProps) {
  // Count bees by name, tracking gifted and normal separately
  const beeCounts = bees.reduce((acc, bee) => {
    if (!acc[bee.name]) {
      acc[bee.name] = { name: bee.name, normal: 0, gifted: 0, total: 0 };
    }
    if (bee.gifted) {
      acc[bee.name].gifted += 1;
    } else {
      acc[bee.name].normal += 1;
    }
    acc[bee.name].total += 1;
    return acc;
  }, {} as Record<string, BeeCountData>);

  // Sort by total count descending
  const sortedBees = Object.values(beeCounts).sort((a, b) => b.total - a.total);

  if (sortedBees.length === 0) {
    return (
      <p className="text-sm text-muted-foreground italic">No bees in hive</p>
    );
  }

  // Honeycomb SVG pattern for background
  const honeycombPattern = `
    <svg xmlns="http://www.w3.org/2000/svg" width="56" height="100">
      <path d="M28 66L0 50L0 16L28 0L56 16L56 50L28 66Z" fill="none" stroke="rgba(201,162,39,0.15)" stroke-width="1"/>
      <path d="M28 100L0 84L0 50L28 34L56 50L56 84L28 100Z" fill="none" stroke="rgba(201,162,39,0.15)" stroke-width="1"/>
    </svg>
  `;
  const encodedPattern = `data:image/svg+xml,${encodeURIComponent(honeycombPattern)}`;

  return (
    <div 
      className="relative rounded-lg border-2 border-[#c9a227]/30 overflow-hidden"
      style={{ 
        background: "linear-gradient(135deg, #1a1812 0%, #2a2418 50%, #1a1812 100%)",
      }}
    >
      {/* Honeycomb pattern overlay */}
      <div 
        className="absolute inset-0 opacity-50 pointer-events-none"
        style={{ 
          backgroundImage: `url("${encodedPattern}")`,
          backgroundSize: "28px 50px",
        }}
      />
      
      {/* Content */}
      <div className="relative z-10 space-y-1 max-h-[300px] overflow-y-auto p-3">
        {/* Header row */}
        <div className="flex items-center text-xs text-[#c9a227] py-1 px-2 border-b border-[#c9a227]/30 mb-1">
          <span className="w-8"></span>
          <span className="flex-1 font-semibold">Bee</span>
          <span className="w-12 text-center text-amber-400 font-semibold">Gifted</span>
          <span className="w-12 text-center font-semibold">Normal</span>
        </div>
        {sortedBees.map((beeData) => {
          const beeDef = BEE_REGISTRY[beeData.name];
          const rarity = beeDef?.rarity || "common";
          const rarityBgColor = getRarityBgColor(rarity);
          const faceUrl = getBeeFaceAsset(beeData.name);

          return (
            <div
              key={beeData.name}
              className="flex items-center text-sm py-1.5 px-2 rounded hover:bg-[#c9a227]/10 transition-colors"
            >
              {/* Bee Face with rarity background hexagon */}
              <div className="w-9 h-9 shrink-0 mr-2 relative">
                <svg viewBox="0 0 36 36" className="w-full h-full">
                  <polygon
                    points="9,0 27,0 36,18 27,36 9,36 0,18"
                    fill={rarityBgColor}
                    stroke="#c9a227"
                    strokeWidth="1.5"
                  />
                  {faceUrl && (
                    <image
                      href={faceUrl}
                      x="6"
                      y="4"
                      width="24"
                      height="24"
                      preserveAspectRatio="xMidYMid meet"
                    />
                  )}
                </svg>
              </div>
              {/* Bee Name */}
              <span className="flex-1 truncate font-medium text-[#f5f0e1]">
                {beeData.name}
              </span>
              {/* Gifted Count */}
              <span className={cn(
                "w-12 text-center font-bold",
                beeData.gifted > 0 ? "text-amber-400" : "text-[#3d3526]"
              )}>
                {beeData.gifted > 0 ? beeData.gifted : "-"}
              </span>
              {/* Normal Count */}
              <span className={cn(
                "w-12 text-center font-bold",
                beeData.normal > 0 ? "text-[#f5f0e1]" : "text-[#3d3526]"
              )}>
                {beeData.normal > 0 ? beeData.normal : "-"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
