"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Bee } from "@/lib/types";
import { getRarityBgColor, HIVE_LAYOUT } from "@/lib/data/constants";
import { BEE_FACES } from "@/lib/data/faces";
import { BEE_REGISTRY } from "@/lib/data/bees";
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
  
  // Get face data from bee registry -> faces lookup
  const beeDef = bee ? BEE_REGISTRY[bee.name] : null;
  const faceId = beeDef?.face || "basic";
  const faceData = bee ? BEE_FACES[faceId] || { eyes: "happy", mouth: "smile" } : null;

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

        {/* Bee Face - rendered directly inside SVG at center (50, 43.5) */}
        {bee && faceData && (
          <g transform="translate(50, 43.5)">
            <BeeFaceSVG faceData={faceData} />
          </g>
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

interface BeeFaceProps {
  faceData: { eyes: string; mouth: string };
}

// SVG group version of bee face - renders at origin, use transform to position
function BeeFaceSVG({ faceData }: BeeFaceProps) {
  const faceColor = "#1a1a1a";
  
  // Face is centered at 0,0 - eyes at y=-10, mouth at y=10
  // All coordinates are relative to center (0,0)
  return (
    <g>
      {/* Eyes - centered around y=-10 */}
      <g fill={faceColor}>
        {faceData.eyes === "happy" && (
          <>
            <ellipse cx="-10" cy="-10" rx="5" ry="6" />
            <ellipse cx="10" cy="-10" rx="5" ry="6" />
          </>
        )}
        {faceData.eyes === "angry" && (
          <>
            <ellipse cx="-10" cy="-10" rx="5" ry="5" />
            <ellipse cx="10" cy="-10" rx="5" ry="5" />
            <line x1="-16" y1="-16" x2="-4" y2="-12" stroke={faceColor} strokeWidth="2.5" />
            <line x1="16" y1="-16" x2="4" y2="-12" stroke={faceColor} strokeWidth="2.5" />
          </>
        )}
        {faceData.eyes === "cool" && (
          <>
            <rect x="-18" y="-13" width="14" height="7" rx="1" />
            <rect x="4" y="-13" width="14" height="7" rx="1" />
          </>
        )}
        {faceData.eyes === "wide" && (
          <>
            <circle cx="-10" cy="-10" r="6" />
            <circle cx="10" cy="-10" r="6" />
            <circle cx="-10" cy="-10" r="2.5" fill="white" />
            <circle cx="10" cy="-10" r="2.5" fill="white" />
          </>
        )}
        {faceData.eyes === "big" && (
          <>
            <circle cx="-10" cy="-10" r="7" />
            <circle cx="10" cy="-10" r="7" />
            <circle cx="-9" cy="-11" r="2.5" fill="white" />
            <circle cx="11" cy="-11" r="2.5" fill="white" />
          </>
        )}
        {faceData.eyes === "tired" && (
          <>
            <path d="M -16 -8 Q -10 -14 -4 -8" fill="none" stroke={faceColor} strokeWidth="2.5" />
            <path d="M 4 -8 Q 10 -14 16 -8" fill="none" stroke={faceColor} strokeWidth="2.5" />
          </>
        )}
        {faceData.eyes === "shocked" && (
          <>
            <circle cx="-10" cy="-10" r="6" fill="none" stroke={faceColor} strokeWidth="2.5" />
            <circle cx="10" cy="-10" r="6" fill="none" stroke={faceColor} strokeWidth="2.5" />
            <circle cx="-10" cy="-10" r="2.5" />
            <circle cx="10" cy="-10" r="2.5" />
          </>
        )}
        {faceData.eyes === "cute" && (
          <>
            <ellipse cx="-10" cy="-10" rx="6" ry="7" />
            <ellipse cx="10" cy="-10" rx="6" ry="7" />
            <ellipse cx="-8" cy="-12" rx="2.5" ry="3" fill="white" />
            <ellipse cx="12" cy="-12" rx="2.5" ry="3" fill="white" />
          </>
        )}
        {faceData.eyes === "ninja" && (
          <>
            <line x1="-18" y1="-10" x2="-2" y2="-10" stroke={faceColor} strokeWidth="4" />
            <line x1="2" y1="-10" x2="18" y2="-10" stroke={faceColor} strokeWidth="4" />
          </>
        )}
        {faceData.eyes === "evil" && (
          <>
            <polygon points="-14,-6 -10,-16 -6,-6" />
            <polygon points="6,-6 10,-16 14,-6" />
          </>
        )}
        {faceData.eyes === "digital" && (
          <>
            <rect x="-16" y="-14" width="10" height="10" />
            <rect x="6" y="-14" width="10" height="10" />
          </>
        )}
        {(faceData.eyes === "determined" || faceData.eyes === "stern" || faceData.eyes === "fierce") && (
          <>
            <ellipse cx="-10" cy="-10" rx="5" ry="5" />
            <ellipse cx="10" cy="-10" rx="5" ry="5" />
            <line x1="-16" y1="-16" x2="-4" y2="-13" stroke={faceColor} strokeWidth="2.5" />
            <line x1="16" y1="-16" x2="4" y2="-13" stroke={faceColor} strokeWidth="2.5" />
          </>
        )}
        {(faceData.eyes === "mischief" || faceData.eyes === "shy") && (
          <>
            <path d="M -14 -10 Q -10 -6 -6 -10" fill="none" stroke={faceColor} strokeWidth="2.5" />
            <path d="M 6 -10 Q 10 -6 14 -10" fill="none" stroke={faceColor} strokeWidth="2.5" />
          </>
        )}
        {faceData.eyes === "cat" && (
          <>
            <ellipse cx="-10" cy="-10" rx="5" ry="6" />
            <ellipse cx="10" cy="-10" rx="5" ry="6" />
            <ellipse cx="-10" cy="-10" rx="2" ry="5" fill="white" />
            <ellipse cx="10" cy="-10" rx="2" ry="5" fill="white" />
          </>
        )}
        {faceData.eyes === "puppy" && (
          <>
            <ellipse cx="-10" cy="-10" rx="6" ry="7" />
            <ellipse cx="10" cy="-10" rx="6" ry="7" />
            <ellipse cx="-8" cy="-12" rx="3" ry="3.5" fill="white" />
            <ellipse cx="12" cy="-12" rx="3" ry="3.5" fill="white" />
          </>
        )}
        {(faceData.eyes === "glow" || faceData.eyes === "sparkle") && (
          <>
            <circle cx="-10" cy="-10" r="6" fill="none" stroke={faceColor} strokeWidth="2" />
            <circle cx="10" cy="-10" r="6" fill="none" stroke={faceColor} strokeWidth="2" />
            <circle cx="-10" cy="-10" r="4" />
            <circle cx="10" cy="-10" r="4" />
          </>
        )}
        {(faceData.eyes === "gummy" || faceData.eyes === "swirl" || faceData.eyes === "fuzzy" || faceData.eyes === "focus" || faceData.eyes === "rage") && (
          <>
            <ellipse cx="-10" cy="-10" rx="5" ry="6" />
            <ellipse cx="10" cy="-10" rx="5" ry="6" />
          </>
        )}
      </g>

      {/* Mouth - centered around y=10 */}
      <g fill={faceColor}>
        {faceData.mouth === "smile" && (
          <path d="M -10 8 Q 0 18 10 8" fill="none" stroke={faceColor} strokeWidth="2.5" strokeLinecap="round" />
        )}
        {faceData.mouth === "grin" && (
          <path d="M -12 6 Q 0 18 12 6" fill="none" stroke={faceColor} strokeWidth="3" strokeLinecap="round" />
        )}
        {faceData.mouth === "teeth" && (
          <>
            <path d="M -12 6 Q 0 16 12 6" fill="none" stroke={faceColor} strokeWidth="2.5" />
            <rect x="-8" y="6" width="4" height="5" fill="white" />
            <rect x="-2" y="6" width="4" height="5" fill="white" />
            <rect x="4" y="6" width="4" height="5" fill="white" />
          </>
        )}
        {faceData.mouth === "frown" && (
          <path d="M -10 14 Q 0 6 10 14" fill="none" stroke={faceColor} strokeWidth="2.5" strokeLinecap="round" />
        )}
        {faceData.mouth === "o" && (
          <ellipse cx="0" cy="10" rx="5" ry="6" />
        )}
        {faceData.mouth === "small" && (
          <ellipse cx="0" cy="10" rx="3" ry="3" />
        )}
        {faceData.mouth === "open" && (
          <ellipse cx="0" cy="10" rx="6" ry="5" />
        )}
        {faceData.mouth === "tongue" && (
          <>
            <path d="M -10 8 Q 0 14 10 8" fill="none" stroke={faceColor} strokeWidth="2.5" />
            <ellipse cx="0" cy="14" rx="4" ry="5" fill="#ff6b6b" />
          </>
        )}
        {faceData.mouth === "line" && (
          <line x1="-8" y1="10" x2="8" y2="10" stroke={faceColor} strokeWidth="2.5" strokeLinecap="round" />
        )}
        {faceData.mouth === "smirk" && (
          <path d="M -8 10 Q 4 14 10 6" fill="none" stroke={faceColor} strokeWidth="2.5" strokeLinecap="round" />
        )}
        {faceData.mouth === "sing" && (
          <ellipse cx="0" cy="10" rx="4" ry="5" fill="none" stroke={faceColor} strokeWidth="2.5" />
        )}
        {faceData.mouth === "roar" && (
          <>
            <ellipse cx="0" cy="10" rx="8" ry="6" />
            <rect x="-10" y="7" width="5" height="4" fill="white" />
            <rect x="5" y="7" width="5" height="4" fill="white" />
          </>
        )}
        {faceData.mouth === "binary" && (
          <>
            <rect x="-8" y="8" width="3" height="5" />
            <rect x="-3" y="8" width="3" height="5" />
            <rect x="2" y="8" width="3" height="5" />
            <rect x="7" y="8" width="3" height="5" />
          </>
        )}
        {faceData.mouth === "pant" && (
          <>
            <path d="M -10 8 Q 0 16 10 8" fill="none" stroke={faceColor} strokeWidth="2.5" />
            <ellipse cx="0" cy="14" rx="5" ry="4" fill="#ff8888" />
          </>
        )}
        {faceData.mouth === "meow" && (
          <path d="M -6 10 L 0 14 L 6 10" fill="none" stroke={faceColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {faceData.mouth === "blow" && (
          <>
            <ellipse cx="0" cy="10" rx="4" ry="4" fill="none" stroke={faceColor} strokeWidth="2.5" />
            <circle cx="10" cy="8" r="2" fill="#87ceeb" />
            <circle cx="15" cy="5" r="1.5" fill="#87ceeb" />
          </>
        )}
      </g>
    </g>
  );
}

// Legacy BeeFace for popup (uses div/svg wrapper)
function BeeFace({ faceData }: BeeFaceProps) {
  return (
    <svg viewBox="-25 -25 50 50" className="w-8 h-8">
      <BeeFaceSVG faceData={faceData} />
    </svg>
  );
}

interface BeeDetailPopupProps {
  bee: Bee;
  onClose: () => void;
}

function BeeDetailPopup({ bee, onClose }: BeeDetailPopupProps) {
  const rarityColor = getRarityBgColor(bee.type);
  const borderColor = "#c9a227";
  // Get face from BEE_REGISTRY -> BEE_FACES lookup
  const beeDef = BEE_REGISTRY[bee.name];
  const faceId = beeDef?.face || "basic";
  const faceData = BEE_FACES[faceId] || { eyes: "happy", mouth: "smile" };
  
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
                  points="50,0 100,25 100,62 50,87 0,62 0,25"
                  fill={rarityColor}
                  stroke={bee.gifted ? "#ffd509" : borderColor}
                  strokeWidth={bee.gifted ? "4" : "3"}
                  style={{ filter: bee.gifted ? "drop-shadow(0 0 6px rgba(255, 213, 9, 0.7))" : undefined }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center" style={{ paddingBottom: "4px" }}>
                <BeeFace faceData={faceData} />
              </div>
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
          // Get face data and rarity for this bee
          const beeDef = BEE_REGISTRY[beeData.name];
          const faceId = beeDef?.face || "basic";
          const faceData = BEE_FACES[faceId] || { eyes: "happy", mouth: "smile" };
          const rarity = beeDef?.rarity || "common";
          const rarityBgColor = getRarityBgColor(rarity);
          
          return (
            <div
              key={beeData.name}
              className="flex items-center text-sm py-1.5 px-2 rounded hover:bg-[#c9a227]/10 transition-colors"
            >
              {/* Bee Face with rarity background hexagon */}
              <div className="w-9 h-9 shrink-0 mr-2 relative">
                <svg viewBox="0 0 36 36" className="w-full h-full">
                  {/* Hexagon background with rarity color */}
                  <polygon
                    points="9,0 27,0 36,18 27,36 9,36 0,18"
                    fill={rarityBgColor}
                    stroke="#c9a227"
                    strokeWidth="1.5"
                  />
                  {/* Face centered in hexagon */}
                  <g transform="translate(18, 18) scale(0.45)">
                    <BeeFaceSVG faceData={faceData} />
                  </g>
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
