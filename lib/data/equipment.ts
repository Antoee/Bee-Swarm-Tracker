/**
 * EQUIPMENT CONFIGURATION
 * 
 * Add new equipment (masks, guards, belts, boots, bags, tools, gliders) here.
 * Each slot has its own section in the registry.
 * 
 * To add new equipment:
 * 1. Add entry to the appropriate section in EQUIPMENT_REGISTRY
 * 2. Specify stats, requirements, and how to obtain
 */

import type { EquipmentItem } from "../types";

// Equipment slot types
export type EquipmentSlot = "mask" | "belt" | "leftGuard" | "rightGuard" | "boots" | "bag" | "tool" | "glider";

// Equipment rarity
export type EquipmentRarity = "common" | "uncommon" | "rare" | "epic" | "legendary" | "mythic" | "event";

// Equipment stat effect
export interface EquipmentStat {
  name: string;
  value: number;
  unit: "%" | "x" | "flat";
}

// Full equipment definition
export interface EquipmentDefinition {
  id: string;
  name: string;
  slot: EquipmentSlot;
  rarity: EquipmentRarity;
  description?: string;
  stats: EquipmentStat[];
  requirements?: {
    honey?: number;
    items?: { id: string; count: number }[];
    quests?: string[];
    bees?: number;
  };
  obtainedFrom?: string;
  icon?: string;
  /**
   * Path to the PNG image for this equipment
   * Format: /assets/Accessories/{Slot}/{filename}.png
   * Slots: Hats, Guards, Belts, Boots, Bags
   * Tools: /assets/tools/{filename}.png
   */
  image?: string;
  setBonus?: string; // If part of a set
}

// ============================================
// EQUIPMENT REGISTRY - Add new equipment here!
// ============================================
export const EQUIPMENT_REGISTRY: Record<string, EquipmentDefinition> = {
  // -------- MASKS --------
  "basic_mask": {
    id: "basic_mask",
    name: "Basic Mask",
    slot: "mask",
    rarity: "common",
    description: "A simple beekeeper mask.",
    stats: [],
    obtainedFrom: "Starting equipment",
  },
  "mondo_belt_bag_mask": {
    id: "mondo_belt_bag_mask",
    name: "Mondo Belt Bag Mask",
    slot: "mask",
    rarity: "epic",
    description: "Stylish mask with a pouch.",
    stats: [
      { name: "Pollen", value: 15, unit: "%" },
      { name: "Capacity", value: 50000, unit: "flat" },
    ],
    obtainedFrom: "Pro Shop",
  },
  "demon_mask": {
    id: "demon_mask",
    name: "Demon Mask",
    slot: "mask",
    rarity: "legendary",
    description: "A fearsome demonic mask.",
    stats: [
      { name: "Red Pollen", value: 150, unit: "%" },
      { name: "Bee Attack", value: 15, unit: "%" },
      { name: "Convert Rate", value: 50, unit: "%" },
    ],
    requirements: {
      honey: 500000000000,
      items: [
        { id: "red_extract", count: 500 },
        { id: "enzymes", count: 150 },
        { id: "glitter", count: 100 },
      ],
    },
    obtainedFrom: "Crafted at Blender",
  },
  "diamond_mask": {
    id: "diamond_mask",
    name: "Diamond Mask",
    slot: "mask",
    rarity: "legendary",
    description: "A mask made of pure diamond.",
    stats: [
      { name: "Blue Pollen", value: 150, unit: "%" },
      { name: "Convert Amount", value: 100, unit: "%" },
      { name: "Capacity", value: 250000, unit: "flat" },
    ],
    requirements: {
      honey: 500000000000,
      items: [
        { id: "blue_extract", count: 500 },
        { id: "glitter", count: 250 },
      ],
    },
    obtainedFrom: "Crafted at Blender",
  },
  "gummy_mask": {
    id: "gummy_mask",
    name: "Gummy Mask",
    slot: "mask",
    rarity: "legendary",
    description: "A mask made of gummy material.",
    stats: [
      { name: "Goo", value: 100, unit: "%" },
      { name: "Pollen", value: 50, unit: "%" },
      { name: "Capacity", value: 100000, unit: "flat" },
    ],
    requirements: {
      honey: 5000000000000,
      items: [
        { id: "glue", count: 2500 },
        { id: "gumdrops", count: 50000 },
        { id: "enzymes", count: 500 },
      ],
    },
    obtainedFrom: "Crafted at Blender",
  },

  // -------- BELTS --------
  "basic_belt": {
    id: "basic_belt",
    name: "Basic Belt",
    slot: "belt",
    rarity: "common",
    description: "A simple belt.",
    stats: [],
    obtainedFrom: "Starting equipment",
  },
  "honey_belt": {
    id: "honey_belt",
    name: "Honey Belt",
    slot: "belt",
    rarity: "rare",
    description: "Belt dripping with honey.",
    stats: [
      { name: "Honey From Tokens", value: 25, unit: "%" },
      { name: "Capacity", value: 15000, unit: "flat" },
    ],
    obtainedFrom: "Mountain Top Shop",
  },
  "petal_belt": {
    id: "petal_belt",
    name: "Petal Belt",
    slot: "belt",
    rarity: "legendary",
    description: "A belt made of spirit petals.",
    stats: [
      { name: "Pollen", value: 100, unit: "%" },
      { name: "Bee Ability Rate", value: 10, unit: "%" },
      { name: "Capacity", value: 250000, unit: "flat" },
    ],
    requirements: {
      items: [
        { id: "spirit_petal", count: 1 },
      ],
    },
    obtainedFrom: "Spirit Bear Quest",
  },

  // -------- GUARDS --------
  "basic_guards": {
    id: "basic_guards",
    name: "Basic Guards",
    slot: "leftGuard",
    rarity: "common",
    description: "Simple arm guards.",
    stats: [],
    obtainedFrom: "Starting equipment",
  },
  "coconut_guard": {
    id: "coconut_guard",
    name: "Coconut Guard",
    slot: "leftGuard",
    rarity: "legendary",
    description: "Guard made from coconut shell.",
    stats: [
      { name: "Coconut Field Pollen", value: 100, unit: "%" },
      { name: "Defense", value: 15, unit: "%" },
    ],
    requirements: {
      honey: 50000000000,
      items: [
        { id: "coconut", count: 150 },
        { id: "tropical_drink", count: 50 },
      ],
    },
    obtainedFrom: "Coconut Crab drop / Crafted",
  },
  "riley_guard": {
    id: "riley_guard",
    name: "Riley Guard",
    slot: "leftGuard",
    rarity: "epic",
    description: "Red-themed arm guard.",
    stats: [
      { name: "Red Pollen", value: 30, unit: "%" },
      { name: "Bee Attack", value: 5, unit: "%" },
    ],
    obtainedFrom: "Red HQ Shop",
  },
  "bucko_guard": {
    id: "bucko_guard",
    name: "Bucko Guard",
    slot: "rightGuard",
    rarity: "epic",
    description: "Blue-themed arm guard.",
    stats: [
      { name: "Blue Pollen", value: 30, unit: "%" },
      { name: "Convert Rate", value: 10, unit: "%" },
    ],
    obtainedFrom: "Blue HQ Shop",
  },

  // -------- BOOTS --------
  "basic_boots": {
    id: "basic_boots",
    name: "Basic Boots",
    slot: "boots",
    rarity: "common",
    description: "Simple boots.",
    stats: [
      { name: "Move Speed", value: 5, unit: "%" },
    ],
    obtainedFrom: "Starting equipment",
  },
  "hiking_boots": {
    id: "hiking_boots",
    name: "Hiking Boots",
    slot: "boots",
    rarity: "rare",
    description: "Sturdy boots for mountain climbing.",
    stats: [
      { name: "Move Speed", value: 10, unit: "%" },
      { name: "Jump Power", value: 10, unit: "%" },
    ],
    obtainedFrom: "Mountain Top Shop",
  },
  "gummy_boots": {
    id: "gummy_boots",
    name: "Gummy Boots",
    slot: "boots",
    rarity: "legendary",
    description: "Bouncy gummy boots.",
    stats: [
      { name: "Move Speed", value: 18, unit: "%" },
      { name: "Jump Power", value: 25, unit: "%" },
      { name: "Goo", value: 50, unit: "%" },
    ],
    requirements: {
      honey: 100000000000,
      items: [
        { id: "glue", count: 500 },
        { id: "gumdrops", count: 25000 },
        { id: "oil", count: 200 },
      ],
    },
    obtainedFrom: "Gummy Bear Quest / Crafted",
  },
  "coconut_clogs": {
    id: "coconut_clogs",
    name: "Coconut Clogs",
    slot: "boots",
    rarity: "legendary",
    description: "Tropical coconut footwear.",
    stats: [
      { name: "Move Speed", value: 15, unit: "%" },
      { name: "Coconut Field Pollen", value: 50, unit: "%" },
      { name: "Hive Instant Conversion", value: 5, unit: "%" },
    ],
    requirements: {
      honey: 150000000000,
      items: [
        { id: "coconut", count: 200 },
        { id: "tropical_drink", count: 75 },
      ],
    },
    obtainedFrom: "Coconut Crab drop",
  },

  // -------- BAGS (BACKPACKS) --------
  "basic_bag": {
    id: "basic_bag",
    name: "Basic Bag",
    slot: "bag",
    rarity: "common",
    description: "A simple backpack.",
    stats: [
      { name: "Capacity", value: 5000, unit: "flat" },
    ],
    obtainedFrom: "Starting equipment",
  },
  "jar": {
    id: "jar",
    name: "Jar",
    slot: "bag",
    rarity: "uncommon",
    description: "A honey jar bag.",
    stats: [
      { name: "Capacity", value: 10000, unit: "flat" },
    ],
    obtainedFrom: "Noob Shop",
  },
  "coconut_canister": {
    id: "coconut_canister",
    name: "Coconut Canister",
    slot: "bag",
    rarity: "legendary",
    description: "A massive coconut-shaped container.",
    stats: [
      { name: "Capacity", value: 10000000, unit: "flat" },
      { name: "Instant Conversion", value: 5, unit: "%" },
    ],
    requirements: {
      honey: 25000000000000,
      items: [
        { id: "coconut", count: 500 },
        { id: "tropical_drink", count: 150 },
        { id: "hard_wax", count: 100 },
      ],
    },
    obtainedFrom: "Crafted at Blender",
  },
  "porcelain_port_o_hive": {
    id: "porcelain_port_o_hive",
    name: "Porcelain Port-O-Hive",
    slot: "bag",
    rarity: "legendary",
    description: "A portable hive bag.",
    stats: [
      { name: "Capacity", value: 6000000, unit: "flat" },
      { name: "Convert Rate", value: 50, unit: "%" },
    ],
    requirements: {
      honey: 5000000000000,
      items: [
        { id: "hard_wax", count: 50 },
        { id: "soft_wax", count: 200 },
        { id: "enzymes", count: 100 },
      ],
    },
    obtainedFrom: "Crafted at Blender",
  },

  // -------- TOOLS (COLLECTORS) --------
  "basic_scooper": {
    id: "basic_scooper",
    name: "Scooper",
    slot: "tool",
    rarity: "common",
    description: "Basic pollen collector.",
    stats: [
      { name: "Pollen Per Swing", value: 2, unit: "flat" },
      { name: "Collect Rate", value: 1, unit: "flat" },
    ],
    obtainedFrom: "Starting equipment",
  },
  "scissors": {
    id: "scissors",
    name: "Scissors",
    slot: "tool",
    rarity: "rare",
    description: "Fast cutting tool.",
    stats: [
      { name: "Pollen Per Swing", value: 5, unit: "flat" },
      { name: "Collect Rate", value: 2, unit: "flat" },
    ],
    requirements: {
      honey: 500000,
    },
    obtainedFrom: "Noob Shop",
  },
  "tide_popper": {
    id: "tide_popper",
    name: "Tide Popper",
    slot: "tool",
    rarity: "legendary",
    description: "Creates tidal waves of pollen.",
    stats: [
      { name: "Pollen Per Swing", value: 350, unit: "flat" },
      { name: "Collect Rate", value: 1.8, unit: "flat" },
      { name: "Blue Pollen", value: 50, unit: "%" },
    ],
    requirements: {
      honey: 2500000000000,
      items: [
        { id: "blue_extract", count: 750 },
        { id: "glitter", count: 150 },
        { id: "hard_wax", count: 75 },
      ],
    },
    obtainedFrom: "Crafted at Blender",
  },
  "dark_scythe": {
    id: "dark_scythe",
    name: "Dark Scythe",
    slot: "tool",
    rarity: "legendary",
    description: "A dark and powerful scythe.",
    stats: [
      { name: "Pollen Per Swing", value: 350, unit: "flat" },
      { name: "Collect Rate", value: 1.8, unit: "flat" },
      { name: "Red Pollen", value: 50, unit: "%" },
    ],
    requirements: {
      honey: 2500000000000,
      items: [
        { id: "red_extract", count: 750 },
        { id: "glitter", count: 150 },
        { id: "stinger", count: 250 },
      ],
    },
    obtainedFrom: "Crafted at Blender",
  },
  "petal_wand": {
    id: "petal_wand",
    name: "Petal Wand",
    slot: "tool",
    rarity: "legendary",
    description: "A magical wand made from spirit petals.",
    stats: [
      { name: "Pollen Per Swing", value: 500, unit: "flat" },
      { name: "Collect Rate", value: 1.5, unit: "flat" },
      { name: "Pollen", value: 25, unit: "%" },
      { name: "Bee Ability Rate", value: 5, unit: "%" },
    ],
    requirements: {
      items: [
        { id: "spirit_petal", count: 1 },
      ],
    },
    obtainedFrom: "Spirit Bear Quest",
  },

  // -------- GLIDERS --------
  "basic_parachute": {
    id: "basic_parachute",
    name: "Parachute",
    slot: "glider",
    rarity: "common",
    description: "Basic glider.",
    stats: [
      { name: "Glide Speed", value: 10, unit: "%" },
    ],
    obtainedFrom: "Pro Shop",
  },
  "porcelain_dipper": {
    id: "porcelain_dipper",
    name: "Porcelain Dipper",
    slot: "glider",
    rarity: "epic",
    description: "A porcelain glider that collects pollen.",
    stats: [
      { name: "Glide Speed", value: 25, unit: "%" },
      { name: "Pollen While Gliding", value: 50, unit: "%" },
    ],
    requirements: {
      honey: 1000000000,
      items: [
        { id: "soft_wax", count: 100 },
        { id: "hard_wax", count: 25 },
      ],
    },
    obtainedFrom: "Crafted at Blender",
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get all equipment for a specific slot
 */
export function getEquipmentBySlot(slot: EquipmentSlot): EquipmentDefinition[] {
  return Object.values(EQUIPMENT_REGISTRY).filter(eq => eq.slot === slot);
}

/**
 * Get equipment by ID
 */
export function getEquipment(id: string): EquipmentDefinition | undefined {
  return EQUIPMENT_REGISTRY[id];
}

/**
 * Get all equipment by rarity
 */
export function getEquipmentByRarity(rarity: EquipmentRarity): EquipmentDefinition[] {
  return Object.values(EQUIPMENT_REGISTRY).filter(eq => eq.rarity === rarity);
}

/**
 * Create an equipment item instance
 */
export function createEquipmentItem(id: string): EquipmentItem | null {
  const definition = EQUIPMENT_REGISTRY[id];
  if (!definition) return null;

  return {
    id: `${id}-${Date.now()}`,
    name: definition.name,
    rarity: definition.rarity as "common" | "rare" | "epic" | "legendary" | "mythic",
  };
}

/**
 * Calculate total stats from equipment loadout
 */
export function calculateEquipmentStats(equipmentIds: string[]): Record<string, number> {
  const totals: Record<string, number> = {};

  equipmentIds.forEach(id => {
    const equipment = EQUIPMENT_REGISTRY[id];
    if (!equipment) return;

    equipment.stats.forEach(stat => {
      if (!totals[stat.name]) totals[stat.name] = 0;
      totals[stat.name] += stat.value;
    });
  });

  return totals;
}
