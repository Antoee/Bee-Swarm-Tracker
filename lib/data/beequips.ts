/**
 * BEEQUIPS CONFIGURATION
 * 
 * Beequips are items that can be equipped to bees for stat bonuses.
 * 
 * To add a new beequip:
 * 1. Add entry to BEEQUIP_REGISTRY
 * 2. Add image to /assets/Beequips/{filename}.png
 */

// Beequip rarity
export type BeequipRarity = "common" | "rare" | "epic" | "legendary" | "mythic" | "event";

// Beequip slot
export type BeequipSlot = "head" | "body" | "back" | "feet";

// Beequip stat
export interface BeequipStat {
  name: string;
  min: number;
  max: number;
  unit: "%" | "x" | "flat";
}

// Beequip definition
export interface BeequipDefinition {
  id: string;
  name: string;
  rarity: BeequipRarity;
  slot: BeequipSlot;
  description?: string;
  stats: BeequipStat[];
  specialAbility?: string;
  obtainedFrom: string[];
  /**
   * Path to the PNG image for this beequip
   * Format: /assets/Beequips/{filename}.png
   */
  image?: string;
}

// ============================================
// BEEQUIP REGISTRY - All beequips
// ============================================
export const BEEQUIP_REGISTRY: Record<string, BeequipDefinition> = {
  // -------- HEAD BEEQUIPS --------
  "cap": {
    id: "cap",
    name: "Cap",
    rarity: "common",
    slot: "head",
    description: "A simple cap for your bee.",
    stats: [
      { name: "Gather Amount", min: 1, max: 5, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases", "Quests"],
    image: "/assets/Beequips/Cap.png",
  },
  "bandana": {
    id: "bandana",
    name: "Bandana",
    rarity: "rare",
    slot: "head",
    description: "A stylish bandana.",
    stats: [
      { name: "Gather Amount", min: 3, max: 8, unit: "%" },
      { name: "Bee Ability Rate", min: 1, max: 3, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases", "Quests"],
    image: "/assets/Beequips/Bandana.png",
  },
  "helmet": {
    id: "helmet",
    name: "Helmet",
    rarity: "rare",
    slot: "head",
    description: "A protective helmet.",
    stats: [
      { name: "Attack", min: 2, max: 5, unit: "%" },
      { name: "Bee Ability Pollen", min: 2, max: 6, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases"],
    image: "/assets/Beequips/Helmet.png",
  },
  "antenna": {
    id: "antenna",
    name: "Antenna",
    rarity: "epic",
    slot: "head",
    description: "Enhances bee senses.",
    stats: [
      { name: "Bee Ability Rate", min: 3, max: 8, unit: "%" },
      { name: "Energy", min: 5, max: 15, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases", "Mythic Meteor Shower"],
    image: "/assets/Beequips/Antenna.png",
  },
  "crown": {
    id: "crown",
    name: "Crown",
    rarity: "legendary",
    slot: "head",
    description: "A royal crown for your best bees.",
    stats: [
      { name: "Gather Amount", min: 8, max: 15, unit: "%" },
      { name: "Convert Amount", min: 5, max: 10, unit: "%" },
      { name: "Bee Ability Rate", min: 3, max: 6, unit: "%" },
    ],
    obtainedFrom: ["Diamond Eggs", "Mythic Meteor Shower"],
    image: "/assets/Beequips/Crown.png",
  },
  
  // -------- BODY BEEQUIPS --------
  "bead": {
    id: "bead",
    name: "Bead",
    rarity: "common",
    slot: "body",
    description: "A simple bead accessory.",
    stats: [
      { name: "Convert Amount", min: 1, max: 4, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases", "Quests"],
    image: "/assets/Beequips/Bead.png",
  },
  "tie": {
    id: "tie",
    name: "Tie",
    rarity: "rare",
    slot: "body",
    description: "A professional look.",
    stats: [
      { name: "Convert Amount", min: 3, max: 7, unit: "%" },
      { name: "Instant Conversion", min: 1, max: 3, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases"],
    image: "/assets/Beequips/Tie.png",
  },
  "scarf": {
    id: "scarf",
    name: "Scarf",
    rarity: "epic",
    slot: "body",
    description: "A warm scarf.",
    stats: [
      { name: "Energy", min: 10, max: 25, unit: "%" },
      { name: "Convert Amount", min: 5, max: 10, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases", "Beesmas"],
    image: "/assets/Beequips/Scarf.png",
  },
  
  // -------- BACK BEEQUIPS --------
  "propeller": {
    id: "propeller",
    name: "Propeller",
    rarity: "common",
    slot: "back",
    description: "A small propeller.",
    stats: [
      { name: "Movespeed", min: 1, max: 3, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases", "Quests"],
    image: "/assets/Beequips/Propeller.png",
  },
  "wings": {
    id: "wings",
    name: "Wings",
    rarity: "rare",
    slot: "back",
    description: "Extra wings for speed.",
    stats: [
      { name: "Movespeed", min: 3, max: 7, unit: "%" },
      { name: "Gather Amount", min: 2, max: 5, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases"],
    image: "/assets/Beequips/Wings.png",
  },
  "cape": {
    id: "cape",
    name: "Cape",
    rarity: "epic",
    slot: "back",
    description: "A heroic cape.",
    stats: [
      { name: "Bee Ability Pollen", min: 5, max: 12, unit: "%" },
      { name: "Attack", min: 3, max: 8, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases", "Bosses"],
    image: "/assets/Beequips/Cape.png",
  },
  "jetpack": {
    id: "jetpack",
    name: "Jetpack",
    rarity: "legendary",
    slot: "back",
    description: "High-tech propulsion.",
    stats: [
      { name: "Movespeed", min: 8, max: 15, unit: "%" },
      { name: "Energy", min: 10, max: 20, unit: "%" },
      { name: "Gather Amount", min: 5, max: 10, unit: "%" },
    ],
    obtainedFrom: ["Mythic Meteor Shower", "Diamond Eggs"],
    image: "/assets/Beequips/Jetpack.png",
  },
  
  // -------- FEET BEEQUIPS --------
  "socks": {
    id: "socks",
    name: "Socks",
    rarity: "common",
    slot: "feet",
    description: "Cozy socks for your bee.",
    stats: [
      { name: "Energy", min: 2, max: 5, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases", "Quests"],
    image: "/assets/Beequips/Socks.png",
  },
  "shoes": {
    id: "shoes",
    name: "Shoes",
    rarity: "rare",
    slot: "feet",
    description: "Sturdy shoes.",
    stats: [
      { name: "Movespeed", min: 2, max: 5, unit: "%" },
      { name: "Energy", min: 3, max: 8, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases"],
    image: "/assets/Beequips/Shoes.png",
  },
  "boots": {
    id: "boots",
    name: "Boots",
    rarity: "epic",
    slot: "feet",
    description: "Heavy-duty boots.",
    stats: [
      { name: "Movespeed", min: 4, max: 8, unit: "%" },
      { name: "Gather Amount", min: 3, max: 7, unit: "%" },
      { name: "Energy", min: 5, max: 12, unit: "%" },
    ],
    obtainedFrom: ["Beequip Cases", "Bosses"],
    image: "/assets/Beequips/Boots.png",
  },
};

// Helper functions
export function getBeequipsBySlot(slot: BeequipSlot): BeequipDefinition[] {
  return Object.values(BEEQUIP_REGISTRY).filter(b => b.slot === slot);
}

export function getBeequipsByRarity(rarity: BeequipRarity): BeequipDefinition[] {
  return Object.values(BEEQUIP_REGISTRY).filter(b => b.rarity === rarity);
}

export function getBeequipById(id: string): BeequipDefinition | undefined {
  return BEEQUIP_REGISTRY[id];
}
