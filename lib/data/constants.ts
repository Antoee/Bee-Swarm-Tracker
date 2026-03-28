/**
 * GAME CONSTANTS CONFIGURATION
 * 
 * All game constants, formulas, and progression values.
 * Modify these to adjust game balance without touching logic.
 */

// ============================================
// RARITY COLORS - RGB values for each rarity
// ============================================
export const RARITY_COLORS = {
  common: { r: 245, g: 208, b: 16 },    // Yellow
  rare: { r: 220, g: 221, b: 228 },     // Silver/White
  epic: { r: 245, g: 208, b: 16 },      // Yellow (same as common in BSS)
  legendary: { r: 75, g: 246, b: 224 }, // Cyan/Teal
  mythic: { r: 189, g: 164, b: 255 },   // Purple/Lavender
  event: { r: 158, g: 234, b: 106 },    // Green
  gifted: { r: 255, g: 213, b: 9 },     // Golden
} as const;

/**
 * Get RGB color string for a rarity
 */
export function getRarityBgColor(rarity: string): string {
  const colors = RARITY_COLORS[rarity as keyof typeof RARITY_COLORS];
  if (!colors) return "rgb(245, 208, 16)";
  return `rgb(${colors.r}, ${colors.g}, ${colors.b})`;
}

/**
 * Get hex color for a rarity
 */
export function getRarityHexColor(rarity: string): string {
  const colors = RARITY_COLORS[rarity as keyof typeof RARITY_COLORS];
  if (!colors) return "#f5d010";
  return `#${colors.r.toString(16).padStart(2, '0')}${colors.g.toString(16).padStart(2, '0')}${colors.b.toString(16).padStart(2, '0')}`;
}

// ============================================
// NECTAR COLORS
// ============================================
export const NECTAR_COLORS: Record<string, string> = {
  comforting: "#ff9999",
  motivating: "#ffcc66",
  satisfying: "#99ff99",
  refreshing: "#66ccff",
  invigorating: "#cc99ff",
};

// ============================================
// AMULET COLORS
// ============================================
export const AMULET_COLORS: Record<string, string> = {
  supreme_star: "#ffd700",
  star: "#ffff00",
  moon: "#c0c0ff",
  shell: "#ff99cc",
  ant: "#ff6600",
  king_beetle: "#00cc00",
  stickbug: "#00ff00",
  cog: "#888888",
};

// ============================================
// BOND PER LEVEL - Bond required to reach NEXT level
// ============================================
export const BOND_PER_LEVEL: Record<number, number> = {
  1: 10,                    // Level 1 -> 2
  2: 40,                    // Level 2 -> 3
  3: 200,                   // Level 3 -> 4
  4: 750,                   // Level 4 -> 5
  5: 4000,                  // Level 5 -> 6
  6: 15000,                 // Level 6 -> 7
  7: 60000,                 // Level 7 -> 8
  8: 270000,                // Level 8 -> 9
  9: 450000,                // Level 9 -> 10
  10: 1200000,              // Level 10 -> 11
  11: 2000000,              // Level 11 -> 12
  12: 4000000,              // Level 12 -> 13
  13: 7000000,              // Level 13 -> 14
  14: 15000000,             // Level 14 -> 15
  15: 120000000,            // Level 15 -> 16
  16: 450000000,            // Level 16 -> 17
  17: 1900000000,           // Level 17 -> 18
  18: 7500000000,           // Level 18 -> 19
  19: 15000000000,          // Level 19 -> 20
  20: 475000000000,         // Level 20 -> 21
  21: 4500000000000,        // Level 21 -> 22
  22: 95000000000000,       // Level 22 -> 23
  23: 900000000000000,      // Level 23 -> 24
  24: 9000000000000000,     // Level 24 -> 25
};

/**
 * Get total bond needed to reach a target level from level 1
 */
export function getTotalBondForLevel(targetLevel: number): number {
  let total = 0;
  for (let i = 1; i < targetLevel; i++) {
    total += BOND_PER_LEVEL[i] || 0;
  }
  return total;
}

/**
 * Calculate treats needed to reach target level
 */
export function calculateTreatsNeeded(
  currentLevel: number, 
  targetLevel: number, 
  bondPerTreat: number = 10
): number {
  let totalBond = 0;
  for (let i = currentLevel; i < targetLevel; i++) {
    totalBond += BOND_PER_LEVEL[i] || 0;
  }
  return Math.ceil(totalBond / bondPerTreat);
}

// ============================================
// HIVE SLOT COSTS
// ============================================
export interface HiveSlotCost {
  slots: number;       // How many slots purchased so far
  bees: number;        // Total bee capacity after purchase
  cost: number;        // Cost of this slot
  totalCost: number;   // Total spent to reach this point
}

export const HIVE_SLOT_COSTS: HiveSlotCost[] = [
  { slots: 1, bees: 26, cost: 3000000, totalCost: 3000000 },
  { slots: 2, bees: 27, cost: 7750000, totalCost: 10750000 },
  { slots: 3, bees: 28, cost: 14562500, totalCost: 25312500 },
  { slots: 4, bees: 29, cost: 24057292, totalCost: 49369792 },
  { slots: 5, bees: 30, cost: 37085938, totalCost: 86455730 },
  { slots: 6, bees: 31, cost: 54774609, totalCost: 141230339 },
  { slots: 7, bees: 32, cost: 78597363, totalCost: 219827702 },
  { slots: 8, bees: 33, cost: 110474899, totalCost: 330302601 },
  { slots: 9, bees: 34, cost: 152902986, totalCost: 483205587 },
  { slots: 10, bees: 35, cost: 209117953, totalCost: 692323540 },
  { slots: 11, bees: 36, cost: 283309237, totalCost: 975632777 },
  { slots: 12, bees: 37, cost: 380891931, totalCost: 1356524708 },
  { slots: 13, bees: 38, cost: 508855908, totalCost: 1865380616 },
  { slots: 14, bees: 39, cost: 676212647, totalCost: 2541593263 },
  { slots: 15, bees: 40, cost: 894566712, totalCost: 3436159975 },
  { slots: 16, bees: 41, cost: 1327768458, totalCost: 4763928433 },
  { slots: 17, bees: 42, cost: 2375844017, totalCost: 7139772450 },
  { slots: 18, bees: 43, cost: 4554611273, totalCost: 11694383723 },
  { slots: 19, bees: 44, cost: 9296140310, totalCost: 20990524033 },
  { slots: 20, bees: 45, cost: 20132877003, totalCost: 41123401036 },
  { slots: 21, bees: 46, cost: 46154052716, totalCost: 87277453752 },
  { slots: 22, bees: 47, cost: 111775127496, totalCost: 199052581248 },
  { slots: 23, bees: 48, cost: 285456003884, totalCost: 484508585132 },
  { slots: 24, bees: 49, cost: 767503162196, totalCost: 1252011747328 },
  { slots: 25, bees: 50, cost: 2169203229760, totalCost: 3421214977088 },
];

/**
 * Get hive slot cost for a specific slot number
 */
export function getHiveSlotCost(slotNumber: number): HiveSlotCost | undefined {
  return HIVE_SLOT_COSTS.find(s => s.slots === slotNumber);
}

/**
 * Calculate total cost to reach a certain number of bees
 */
export function getTotalCostForBees(targetBees: number): number {
  const slot = HIVE_SLOT_COSTS.find(s => s.bees === targetBees);
  return slot?.totalCost || 0;
}

// ============================================
// TICKET SHOP FORMULAS
// ============================================

/**
 * Calculate honey cost for a specific ticket number
 */
export function calculateHoneyPerTicket(ticketNumber: number): number {
  if (ticketNumber <= 500) {
    return 100000 + 1000 * Math.pow(ticketNumber, 1.2);
  }
  return 100000 + 1000 * Math.pow(ticketNumber, 1.7);
}

/**
 * Calculate total honey needed for multiple tickets
 */
export function calculateTotalHoneyForTickets(startTicket: number, count: number): number {
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += calculateHoneyPerTicket(startTicket + i);
  }
  return total;
}

/**
 * Calculate how many tickets can be bought with honey
 */
export function calculateTicketsAffordable(
  startTicket: number, 
  honeyAvailable: number
): { count: number; spent: number } {
  let count = 0;
  let spent = 0;
  let ticketNum = startTicket;

  while (spent + calculateHoneyPerTicket(ticketNum) <= honeyAvailable) {
    spent += calculateHoneyPerTicket(ticketNum);
    count++;
    ticketNum++;
    if (count > 100000) break; // Safety limit
  }

  return { count, spent };
}

// ============================================
// HIVE LAYOUT CONSTANTS
// ============================================
export const HIVE_LAYOUT = {
  SLOT_WIDTH: 75,
  SLOT_HEIGHT: 65,
  COLUMN_OFFSET: 35,      // Alternate columns offset
  HORIZONTAL_OVERLAP: 14, // Overlap between columns
  VERTICAL_GAP: 4,        // Gap between slots in column
  SLOT_GAP: 2,            // Visual gap between hexagons
  COLUMNS: 5,
  ROWS_PER_COLUMN: 10,
  TOTAL_SLOTS: 50,
  OUTER_PADDING: 8,
  INNER_PADDING: { left: 12, top: 8, bottom: 8 },
} as const;

// ============================================
// MAX VALUES / LIMITS
// ============================================
export const GAME_LIMITS = {
  MAX_BEE_LEVEL: 25,
  MAX_HIVE_SLOTS: 50,
  MAX_BEEQUIP_POTENTIAL: 100,
  MAX_BEEQUIP_WAXES: 5,
  MAX_AMULETS: 7,
  MAX_PLANTERS: 3,
  BASE_HIVE_SLOTS: 25,
  NECTAR_DURATION: 86400, // 24 hours in seconds
} as const;

// ============================================
// FORMATTING HELPERS
// ============================================

/**
 * Format large numbers with suffixes (K, M, B, T, etc.)
 */
export function formatNumber(num: number): string {
  if (num < 1000) return num.toString();
  
  const suffixes = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc"];
  const tier = Math.floor(Math.log10(Math.abs(num)) / 3);
  
  if (tier === 0) return num.toString();
  if (tier >= suffixes.length) return num.toExponential(2);
  
  const suffix = suffixes[tier];
  const scale = Math.pow(10, tier * 3);
  const scaled = num / scale;
  
  return scaled.toFixed(scaled < 10 ? 2 : scaled < 100 ? 1 : 0) + suffix;
}

/**
 * Format time duration
 */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
