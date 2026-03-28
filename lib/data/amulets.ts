/**
 * AMULET CONFIGURATION
 * 
 * All amulet types and their variants.
 * 
 * Amulet Types:
 * - Star Amulet (with Supreme variant)
 * - Moon Amulet
 * - Ant Amulet
 * - Stickbug Amulet
 * - Cog Amulet
 * - King Beetle Amulet
 * - Shell Amulet
 */

import type { Amulet } from "../types";

// Amulet type IDs
export type AmuletType = 
  | "star" 
  | "supreme_star" // Supreme is a variant of Star
  | "moon" 
  | "ant" 
  | "stickbug" 
  | "cog" 
  | "king_beetle" 
  | "shell";

// Amulet stat definition
export interface AmuletStat {
  name: string;
  value: number;
  unit?: "%" | "x" | "flat";
}

// Full amulet definition
export interface AmuletDefinition {
  id: string;
  name: string;
  type: AmuletType;
  description?: string;
  icon: string;
  /**
   * Path to the PNG image for this amulet
   * Format: /assets/Accessories/Amulets/{filename}.png
   */
  image?: string;
  color: string;
  obtainedFrom: string;
  possibleStats: string[]; // Stats that can roll on this amulet
  maxStats?: number; // Max number of stat lines
}

// ============================================
// AMULET REGISTRY - All amulet types
// ============================================
export const AMULET_REGISTRY: Record<string, AmuletDefinition> = {
  // Star Amulet (can upgrade to Supreme)
  "star": {
    id: "star",
    name: "Star Amulet",
    type: "star",
    description: "A shimmering amulet obtained from Star Journey quests.",
    icon: "star",
    color: "#ffff00",
    obtainedFrom: "Star Journey Quests (Spirit Bear)",
    possibleStats: [
      "Convert Rate",
      "Pollen",
      "Capacity",
      "Bee Attack",
      "Gifted Bee Pollen",
      "Honey From Tokens",
      "Blue Pollen",
      "Red Pollen",
      "White Pollen",
    ],
    maxStats: 5,
  },
  
  // Supreme Star Amulet (upgraded Star Amulet)
  "supreme_star": {
    id: "supreme_star",
    name: "Supreme Star Amulet",
    type: "supreme_star",
    description: "The ultimate star amulet with a guaranteed Passive.",
    icon: "star",
    color: "#ffd700",
    obtainedFrom: "Upgraded from Star Amulet (Petal Shop)",
    possibleStats: [
      "Capacity",
      "Honey From Tokens",
      "Bee Attack",
      "Convert Rate",
      "Pollen",
      "Instant Conversion",
      "Critical Power",
      "Super-Crit Power",
    ],
    maxStats: 6,
  },
  
  // Moon Amulet
  "moon": {
    id: "moon",
    name: "Moon Amulet",
    type: "moon",
    description: "A lunar amulet that enhances moon-related abilities.",
    icon: "moon",
    color: "#c0c0ff",
    obtainedFrom: "Tunnel Bear (Lvl 10+) or Moon Amulet Generator",
    possibleStats: [
      "Pollen",
      "Capacity",
      "Bond From Treats",
      "Convert Amount",
      "Bee Ability Rate",
      "Loot Luck",
    ],
    maxStats: 4,
  },
  
  // Ant Amulet
  "ant": {
    id: "ant",
    name: "Ant Amulet",
    type: "ant",
    description: "An amulet forged from ant parts.",
    icon: "ant",
    color: "#ff6600",
    obtainedFrom: "Ant Challenge (requires high scores)",
    possibleStats: [
      "Convert Amount",
      "Ant Field Pollen",
      "Pollen",
      "Bee Attack",
      "Movespeed",
      "Loot Luck",
    ],
    maxStats: 4,
  },
  
  // Stickbug Amulet
  "stickbug": {
    id: "stickbug",
    name: "Stickbug Amulet",
    type: "stickbug",
    description: "A camouflaged amulet from the Stickbug Challenge.",
    icon: "bug",
    color: "#00ff00",
    obtainedFrom: "Stickbug Challenge",
    possibleStats: [
      "Convert Rate",
      "Pollen",
      "Capacity",
      "Bee Ability Pollen",
      "Haste",
      "Mark Duration",
    ],
    maxStats: 4,
  },
  
  // Cog Amulet
  "cog": {
    id: "cog",
    name: "Cog Amulet",
    type: "cog",
    description: "A mechanical amulet from the Robo Bear Challenge.",
    icon: "cog",
    color: "#888888",
    obtainedFrom: "Robo Bear Challenge",
    possibleStats: [
      "Convert Rate",
      "Pollen",
      "Capacity",
      "Instant Conversion",
      "White Pollen",
      "Bee Attack",
    ],
    maxStats: 4,
  },
  
  // King Beetle Amulet
  "king_beetle": {
    id: "king_beetle",
    name: "King Beetle Amulet",
    type: "king_beetle",
    description: "An amulet dropped by the King Beetle boss.",
    icon: "beetle",
    color: "#00cc00",
    obtainedFrom: "King Beetle (Boss)",
    possibleStats: [
      "Convert Rate",
      "Clover Field Pollen",
      "Blue Flower Field Pollen",
      "Pollen",
      "Capacity",
    ],
    maxStats: 3,
  },
  
  // Shell Amulet
  "shell": {
    id: "shell",
    name: "Shell Amulet",
    type: "shell",
    description: "A protective amulet from Coconut Crab.",
    icon: "shell",
    color: "#ff99cc",
    obtainedFrom: "Coconut Crab (Boss)",
    possibleStats: [
      "Pollen From Bees",
      "Defense",
      "Coconut Field Pollen",
      "Capacity",
      "Pollen",
    ],
    maxStats: 3,
  },
};

// Amulet colors for UI
export const AMULET_COLORS: Record<string, string> = {
  star: "#ffff00",
  supreme_star: "#ffd700",
  moon: "#c0c0ff",
  ant: "#ff6600",
  stickbug: "#00ff00",
  cog: "#888888",
  king_beetle: "#00cc00",
  shell: "#ff99cc",
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get all amulet definitions
 */
export function getAllAmulets(): AmuletDefinition[] {
  return Object.values(AMULET_REGISTRY);
}

/**
 * Get amulet by type
 */
export function getAmuletByType(type: AmuletType): AmuletDefinition | undefined {
  return AMULET_REGISTRY[type];
}

/**
 * Get amulet color
 */
export function getAmuletColor(type: string): string {
  return AMULET_COLORS[type] || "#ffffff";
}

/**
 * Create a sample amulet instance
 */
export function createAmuletInstance(
  type: AmuletType,
  stats: AmuletStat[]
): Amulet {
  const def = AMULET_REGISTRY[type];
  if (!def) throw new Error(`Unknown amulet type: ${type}`);
  
  return {
    id: `${type}-${Date.now()}`,
    name: def.name,
    type: type,
    icon: def.icon,
    stats: stats,
  };
}
