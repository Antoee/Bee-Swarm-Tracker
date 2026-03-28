/**
 * BEE CONFIGURATION
 * 
 * Add new bees by adding entries to BEE_REGISTRY.
 * Each bee needs: rarity, face type, and optional color override.
 * 
 * Face types available: basic, bomber, brave, bumble, cool, hasty, looker, rad, stubborn,
 * rascal, bubble, bucko, commander, demo, exhausted, fire, frosty, honey, rage, riley,
 * shocked, baby, carpenter, demon, diamond, lion, music, ninja, shy, buoyant, fuzzy,
 * precise, spicy, tadpole, vector, bear, cobalt, crimson, digital, festive, gummy,
 * photon, puppy, tabby, vicious, windy
 * 
 * To add a new bee:
 * 1. Add entry to BEE_REGISTRY with unique name
 * 2. If using a new face, add face definition to BEE_FACES in faces.ts
 */

import type { Bee } from "../types";

// Rarity type for bees
export type BeeRarity = "common" | "rare" | "epic" | "legendary" | "mythic" | "event";

// Bee definition interface
export interface BeeDefinition {
  rarity: BeeRarity;
  face: string;
  description?: string;
  abilities?: string[];
  baseStats?: {
    attack?: number;
    gather?: number;
    speed?: number;
    energy?: number;
    convert?: number;
  };
  colorOverride?: { r: number; g: number; b: number }; // Override rarity color
  /**
   * Path to the PNG face image for this bee
   * Format: /assets/bee_faces/{filename}.png
   */
  image?: string;
}

// ============================================
// BEE REGISTRY - Add new bees here!
// ============================================
export const BEE_REGISTRY: Record<string, BeeDefinition> = {
  // -------- COMMON BEES --------
  "Basic Bee": { 
    rarity: "common", 
    face: "basic",
    description: "A basic bee with no special abilities.",
    baseStats: { attack: 1, gather: 1, speed: 14, energy: 20 }
  },
  "Bomber Bee": { 
    rarity: "common", 
    face: "bomber",
    description: "Drops bombs that collect pollen in an area.",
    abilities: ["Buzz Bomb"],
    baseStats: { attack: 1, gather: 1, speed: 14, energy: 20 }
  },
  "Brave Bee": { 
    rarity: "common", 
    face: "brave",
    description: "A courageous bee that leads the charge.",
    abilities: ["Brave Bash"],
    baseStats: { attack: 2, gather: 1, speed: 14, energy: 20 }
  },
  "Bumble Bee": { 
    rarity: "common", 
    face: "bumble",
    description: "A large, fluffy bee.",
    baseStats: { attack: 1, gather: 2, speed: 12, energy: 25 }
  },
  "Cool Bee": { 
    rarity: "common", 
    face: "cool",
    description: "A bee with sunglasses.",
    abilities: ["Blue Boost"],
    baseStats: { attack: 1, gather: 1, speed: 15, energy: 20 }
  },
  "Hasty Bee": { 
    rarity: "common", 
    face: "hasty",
    description: "An extremely fast bee.",
    abilities: ["Haste"],
    baseStats: { attack: 1, gather: 1, speed: 18, energy: 15 }
  },
  "Looker Bee": { 
    rarity: "common", 
    face: "looker",
    description: "A bee with enhanced vision.",
    abilities: ["Focus"],
    baseStats: { attack: 1, gather: 1, speed: 14, energy: 20 }
  },
  "Rad Bee": { 
    rarity: "common", 
    face: "rad",
    description: "A totally radical bee.",
    abilities: ["Red Boost"],
    baseStats: { attack: 1, gather: 1, speed: 15, energy: 20 }
  },
  "Stubborn Bee": { 
    rarity: "common", 
    face: "stubborn",
    description: "A stubborn bee that won't give up.",
    abilities: ["Persist"],
    baseStats: { attack: 1, gather: 1, speed: 12, energy: 30 }
  },

  // -------- RARE BEES --------
  "Rascal Bee": { 
    rarity: "rare", 
    face: "rascal",
    description: "A mischievous bee.",
    abilities: ["Rascal Trick"],
    baseStats: { attack: 2, gather: 2, speed: 15, energy: 20 }
  },
  "Bubble Bee": { 
    rarity: "rare", 
    face: "bubble",
    description: "Creates bubbles that collect pollen.",
    abilities: ["Bubble Bomb"],
    baseStats: { attack: 1, gather: 3, speed: 14, energy: 20 }
  },
  "Bucko Bee": { 
    rarity: "rare", 
    face: "bucko",
    description: "A blue bee that commands blue bees.",
    abilities: ["Blue Bomb"],
    baseStats: { attack: 2, gather: 2, speed: 14, energy: 20 }
  },
  "Commander Bee": { 
    rarity: "rare", 
    face: "commander",
    description: "Commands other bees to work harder.",
    abilities: ["Command"],
    baseStats: { attack: 3, gather: 1, speed: 14, energy: 20 }
  },
  "Demo Bee": { 
    rarity: "rare", 
    face: "demo",
    description: "An explosive specialist.",
    abilities: ["Bomb Sync"],
    baseStats: { attack: 2, gather: 2, speed: 14, energy: 20 }
  },
  "Exhausted Bee": { 
    rarity: "rare", 
    face: "exhausted",
    description: "Always tired but powerful when awake.",
    abilities: ["Grogginess"],
    baseStats: { attack: 1, gather: 3, speed: 10, energy: 40 }
  },
  "Fire Bee": { 
    rarity: "rare", 
    face: "fire",
    description: "A flaming hot bee.",
    abilities: ["Flame Heat", "Warm Up"],
    baseStats: { attack: 3, gather: 1, speed: 14, energy: 20 }
  },
  "Frosty Bee": { 
    rarity: "rare", 
    face: "frosty",
    description: "An ice-cold bee.",
    abilities: ["Freeze Aura"],
    baseStats: { attack: 2, gather: 2, speed: 13, energy: 20 }
  },
  "Honey Bee": { 
    rarity: "rare", 
    face: "honey",
    description: "Produces extra honey.",
    abilities: ["Honey Gift", "Honey Mark"],
    baseStats: { attack: 1, gather: 2, speed: 14, energy: 25, convert: 150 }
  },
  "Rage Bee": { 
    rarity: "rare", 
    face: "rage",
    description: "Gets angry and attacks faster.",
    abilities: ["Rage"],
    baseStats: { attack: 4, gather: 1, speed: 14, energy: 20 }
  },
  "Riley Bee": { 
    rarity: "rare", 
    face: "riley",
    description: "A red bee that commands red bees.",
    abilities: ["Red Bomb"],
    baseStats: { attack: 2, gather: 2, speed: 14, energy: 20 }
  },
  "Shocked Bee": { 
    rarity: "rare", 
    face: "shocked",
    description: "Shocks enemies with electricity.",
    abilities: ["Static Shock"],
    baseStats: { attack: 2, gather: 2, speed: 16, energy: 18 }
  },

  // -------- EPIC BEES --------
  "Baby Bee": { 
    rarity: "epic", 
    face: "baby",
    description: "A cute baby bee that finds treats.",
    abilities: ["Baby Love"],
    baseStats: { attack: 1, gather: 3, speed: 13, energy: 25 }
  },
  "Carpenter Bee": { 
    rarity: "epic", 
    face: "carpenter",
    description: "Builds structures to help gather.",
    abilities: ["Carpentry"],
    baseStats: { attack: 2, gather: 3, speed: 14, energy: 25 }
  },
  "Demon Bee": { 
    rarity: "epic", 
    face: "demon",
    description: "A demonic bee with dark powers.",
    abilities: ["Dark Scythe"],
    baseStats: { attack: 5, gather: 1, speed: 15, energy: 20 }
  },
  "Diamond Bee": { 
    rarity: "epic", 
    face: "diamond",
    description: "A bee made of pure diamond.",
    abilities: ["Diamonds"],
    baseStats: { attack: 2, gather: 4, speed: 14, energy: 30 }
  },
  "Lion Bee": { 
    rarity: "epic", 
    face: "lion",
    description: "A fierce lion-like bee.",
    abilities: ["Roar"],
    baseStats: { attack: 4, gather: 2, speed: 14, energy: 25 }
  },
  "Music Bee": { 
    rarity: "epic", 
    face: "music",
    description: "Creates melody tokens.",
    abilities: ["Melody", "Rhythm"],
    baseStats: { attack: 1, gather: 4, speed: 14, energy: 25 }
  },
  "Ninja Bee": { 
    rarity: "epic", 
    face: "ninja",
    description: "A stealthy ninja bee.",
    abilities: ["Ninja Stars", "Haste+"],
    baseStats: { attack: 4, gather: 2, speed: 18, energy: 20 }
  },

  // -------- LEGENDARY BEES --------
  "Shy Bee": { 
    rarity: "legendary", 
    face: "shy",
    description: "A shy bee that hides but is powerful.",
    abilities: ["Red/Blue Boost"],
    baseStats: { attack: 2, gather: 5, speed: 14, energy: 30 }
  },
  "Buoyant Bee": { 
    rarity: "legendary", 
    face: "buoyant",
    description: "Floats and creates balloons.",
    abilities: ["Balloon", "Inflate"],
    baseStats: { attack: 2, gather: 5, speed: 15, energy: 30 }
  },
  "Fuzzy Bee": { 
    rarity: "legendary", 
    face: "fuzzy",
    description: "An extremely fluffy bee.",
    abilities: ["Fuzz Bombs"],
    baseStats: { attack: 3, gather: 5, speed: 13, energy: 35 }
  },
  "Precise Bee": { 
    rarity: "legendary", 
    face: "precise",
    description: "Has perfect accuracy.",
    abilities: ["Precision", "Target Practice"],
    baseStats: { attack: 4, gather: 4, speed: 14, energy: 25 }
  },

  // -------- MYTHIC BEES --------
  "Spicy Bee": { 
    rarity: "mythic", 
    face: "spicy",
    description: "An extremely spicy bee.",
    abilities: ["Inferno", "Flame Fuel"],
    baseStats: { attack: 5, gather: 5, speed: 15, energy: 30 }
  },
  "Tadpole Bee": { 
    rarity: "mythic", 
    face: "tadpole",
    description: "A frog-like bee that summons frogs.",
    abilities: ["Summon Frog", "Bubble Bomb+"],
    baseStats: { attack: 4, gather: 6, speed: 14, energy: 35 }
  },
  "Vector Bee": { 
    rarity: "mythic", 
    face: "vector",
    description: "A geometric bee with math powers.",
    abilities: ["Vector", "Mark Surge"],
    baseStats: { attack: 5, gather: 5, speed: 16, energy: 30 }
  },

  // -------- EVENT BEES --------
  "Bear Bee": { 
    rarity: "event", 
    face: "bear",
    description: "A bear-themed event bee.",
    abilities: ["Bear Morph"],
    baseStats: { attack: 4, gather: 5, speed: 14, energy: 35 }
  },
  "Cobalt Bee": { 
    rarity: "event", 
    face: "cobalt",
    description: "A blue commander bee.",
    abilities: ["Blue Pulse", "Triangle of Blue"],
    baseStats: { attack: 4, gather: 5, speed: 15, energy: 30 }
  },
  "Crimson Bee": { 
    rarity: "event", 
    face: "crimson",
    description: "A red commander bee.",
    abilities: ["Red Pulse", "Triangle of Red"],
    baseStats: { attack: 5, gather: 4, speed: 15, energy: 30 }
  },
  "Digital Bee": { 
    rarity: "event", 
    face: "digital",
    description: "A digital/cyber bee.",
    abilities: ["Mind Hack", "Glitch"],
    baseStats: { attack: 4, gather: 5, speed: 17, energy: 30 }
  },
  "Festive Bee": { 
    rarity: "event", 
    face: "festive",
    description: "A festive holiday bee.",
    abilities: ["Festive Gift", "Festive Blessing"],
    baseStats: { attack: 3, gather: 6, speed: 14, energy: 35 }
  },
  "Gummy Bee": { 
    rarity: "event", 
    face: "gummy",
    description: "A gummy bear bee.",
    abilities: ["Gummy Morph", "Gummy Barrage"],
    baseStats: { attack: 4, gather: 5, speed: 14, energy: 40 }
  },
  "Photon Bee": { 
    rarity: "event", 
    face: "photon",
    description: "A bee made of pure light.",
    abilities: ["Beamstorm", "Shine"],
    baseStats: { attack: 5, gather: 5, speed: 18, energy: 25 }
  },
  "Puppy Bee": { 
    rarity: "event", 
    face: "puppy",
    description: "An adorable puppy bee.",
    abilities: ["Fetch", "Puppy Love"],
    baseStats: { attack: 2, gather: 5, speed: 15, energy: 35 }
  },
  "Tabby Bee": { 
    rarity: "event", 
    face: "tabby",
    description: "A cat bee with tabby love.",
    abilities: ["Scratch", "Tabby Love"],
    baseStats: { attack: 4, gather: 5, speed: 16, energy: 30 }
  },
  "Vicious Bee": { 
    rarity: "event", 
    face: "vicious",
    description: "A vicious killer bee.",
    abilities: ["Impale"],
    baseStats: { attack: 8, gather: 3, speed: 14, energy: 30 }
  },
  "Windy Bee": { 
    rarity: "event", 
    face: "windy",
    description: "Controls the wind.",
    abilities: ["Tornado", "Wind Gust"],
    baseStats: { attack: 5, gather: 5, speed: 17, energy: 30 }
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get all bee names as an array
 */
export function getAllBeeNames(): string[] {
  return Object.keys(BEE_REGISTRY);
}

/**
 * Get bees filtered by rarity
 */
export function getBeesByRarity(rarity: BeeRarity): string[] {
  return Object.entries(BEE_REGISTRY)
    .filter(([_, def]) => def.rarity === rarity)
    .map(([name]) => name);
}

/**
 * Get bee definition by name
 */
export function getBeeDefinition(name: string): BeeDefinition | undefined {
  return BEE_REGISTRY[name];
}

/**
 * Create a new Bee instance from registry
 */
export function createBee(
  name: string, 
  options: { 
    level?: number; 
    gifted?: boolean; 
    hiveIndex?: number;
    mutation?: string;
  } = {}
): Bee | null {
  const definition = BEE_REGISTRY[name];
  if (!definition) return null;

  return {
    id: `bee-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name,
    type: definition.rarity,
    level: options.level ?? 1,
    gifted: options.gifted ?? false,
    hiveIndex: options.hiveIndex,
    mutation: options.mutation,
  };
}

/**
 * Generate random bees for testing
 */
export function generateRandomBees(count: number): Bee[] {
  const beeNames = getAllBeeNames();
  const bees: Bee[] = [];

  for (let i = 0; i < count; i++) {
    const randomBee = beeNames[Math.floor(Math.random() * beeNames.length)];
    const bee = createBee(randomBee, {
      level: Math.floor(Math.random() * 15) + 8,
      gifted: Math.random() > 0.7,
      hiveIndex: i,
    });
    if (bee) bees.push(bee);
  }

  return bees;
}
