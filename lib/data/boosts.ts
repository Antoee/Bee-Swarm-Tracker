/**
 * BOOSTS CONFIGURATION
 * 
 * Add new boosts by adding entries to BOOST_REGISTRY.
 * Boosts include field boosts, bee boosts, consumable effects, etc.
 * 
 * To add a new boost:
 * 1. Add entry to the appropriate section in BOOST_REGISTRY
 * 2. Specify duration, effects, and how to obtain
 */

// Boost type categories
export type BoostType = 
  | "field" 
  | "bee" 
  | "pollen" 
  | "honey" 
  | "capacity" 
  | "attack" 
  | "defense" 
  | "speed" 
  | "luck" 
  | "conversion" 
  | "critical"
  | "nectar"
  | "special";

// Boost source (how it's obtained)
export type BoostSource = 
  | "consumable" 
  | "amulet" 
  | "beequip" 
  | "buff" 
  | "quest" 
  | "passive" 
  | "event"
  | "ability";

// Single effect of a boost
export interface BoostEffect {
  stat: string;
  value: number;
  unit: "%" | "x" | "flat";
  isMultiplicative?: boolean;
}

// Boost definition
export interface BoostDefinition {
  id: string;
  name: string;
  type: BoostType;
  source: BoostSource;
  description: string;
  duration?: number; // Duration in seconds (undefined = permanent)
  effects: BoostEffect[];
  stackable?: boolean;
  maxStacks?: number;
  icon?: string;
  color?: string;
  obtainedFrom?: string[];
}

// ============================================
// BOOST REGISTRY - Add new boosts here!
// ============================================
export const BOOST_REGISTRY: Record<string, BoostDefinition> = {
  // -------- CONSUMABLE BOOSTS --------
  "super_smoothie": {
    id: "super_smoothie",
    name: "Super Smoothie",
    type: "special",
    source: "consumable",
    description: "A powerful consumable granting multiple buffs.",
    duration: 1200, // 20 minutes
    effects: [
      { stat: "Bee Attack", value: 200, unit: "%" },
      { stat: "Pollen", value: 200, unit: "%" },
      { stat: "Convert Rate", value: 200, unit: "%" },
      { stat: "Bee Ability Rate", value: 50, unit: "%" },
      { stat: "White Pollen", value: 300, unit: "%" },
    ],
    stackable: false,
    color: "#ff69b4",
    obtainedFrom: ["Crafted", "Stump Snail"],
  },
  "tropical_drink": {
    id: "tropical_drink",
    name: "Tropical Drink",
    type: "special",
    source: "consumable",
    description: "Refreshing coconut drink.",
    duration: 600, // 10 minutes
    effects: [
      { stat: "Coconut Field Pollen", value: 100, unit: "%" },
      { stat: "Capacity", value: 50, unit: "%" },
      { stat: "Instant Conversion", value: 10, unit: "%" },
    ],
    stackable: false,
    color: "#ffa500",
    obtainedFrom: ["Coconut Crab", "Coconut Field"],
  },
  "purple_potion": {
    id: "purple_potion",
    name: "Purple Potion",
    type: "special",
    source: "consumable",
    description: "Magical purple potion.",
    duration: 900, // 15 minutes
    effects: [
      { stat: "Bee Attack", value: 50, unit: "%" },
      { stat: "Pollen", value: 50, unit: "%" },
      { stat: "Defense", value: 25, unit: "%" },
    ],
    stackable: false,
    color: "#9932cc",
    obtainedFrom: ["Crafted", "Mondo Chick"],
  },
  "oil_buff": {
    id: "oil_buff",
    name: "Oil",
    type: "speed",
    source: "consumable",
    description: "Increases player speed temporarily.",
    duration: 600,
    effects: [
      { stat: "Player Speed", value: 10, unit: "%" },
    ],
    stackable: true,
    maxStacks: 10,
    color: "#333333",
    obtainedFrom: ["Oil item"],
  },
  "glue_buff": {
    id: "glue_buff",
    name: "Glue",
    type: "special",
    source: "consumable",
    description: "Creates a goo trail behind you.",
    duration: 600,
    effects: [
      { stat: "Goo", value: 1, unit: "flat" },
    ],
    stackable: true,
    maxStacks: 10,
    color: "#ffffff",
    obtainedFrom: ["Glue item"],
  },

  // -------- NECTAR BOOSTS --------
  "comforting_nectar": {
    id: "comforting_nectar",
    name: "Comforting Nectar",
    type: "nectar",
    source: "buff",
    description: "Boost from Comforting nectar.",
    duration: 86400, // 24 hours
    effects: [
      { stat: "Honey From Tokens", value: 100, unit: "%" },
      { stat: "Bond From Treats", value: 50, unit: "%" },
    ],
    stackable: false,
    color: "#ff9999",
    obtainedFrom: ["Planters in white/colorless fields"],
  },
  "motivating_nectar": {
    id: "motivating_nectar",
    name: "Motivating Nectar",
    type: "nectar",
    source: "buff",
    description: "Boost from Motivating nectar.",
    duration: 86400,
    effects: [
      { stat: "Pollen", value: 100, unit: "%" },
      { stat: "Instant Conversion", value: 10, unit: "%" },
    ],
    stackable: false,
    color: "#ffcc66",
    obtainedFrom: ["Planters in red fields"],
  },
  "satisfying_nectar": {
    id: "satisfying_nectar",
    name: "Satisfying Nectar",
    type: "nectar",
    source: "buff",
    description: "Boost from Satisfying nectar.",
    duration: 86400,
    effects: [
      { stat: "Capacity", value: 100, unit: "%" },
      { stat: "Loot Luck", value: 50, unit: "%" },
    ],
    stackable: false,
    color: "#99ff99",
    obtainedFrom: ["Planters in blue fields"],
  },
  "refreshing_nectar": {
    id: "refreshing_nectar",
    name: "Refreshing Nectar",
    type: "nectar",
    source: "buff",
    description: "Boost from Refreshing nectar.",
    duration: 86400,
    effects: [
      { stat: "Bee Ability Rate", value: 20, unit: "%" },
      { stat: "Blue Pollen", value: 100, unit: "%" },
    ],
    stackable: false,
    color: "#66ccff",
    obtainedFrom: ["Planters in blue fields"],
  },
  "invigorating_nectar": {
    id: "invigorating_nectar",
    name: "Invigorating Nectar",
    type: "nectar",
    source: "buff",
    description: "Boost from Invigorating nectar.",
    duration: 86400,
    effects: [
      { stat: "Red Pollen", value: 100, unit: "%" },
      { stat: "Bee Attack", value: 50, unit: "%" },
    ],
    stackable: false,
    color: "#cc99ff",
    obtainedFrom: ["Planters in red fields"],
  },

  // -------- PASSIVE BOOSTS --------
  "gifted_basic_bee_hive": {
    id: "gifted_basic_bee_hive",
    name: "Gifted Basic Bee Hive Bonus",
    type: "pollen",
    source: "passive",
    description: "Bonus from having a Gifted Basic Bee.",
    effects: [
      { stat: "Pollen From Bees", value: 20, unit: "%" },
    ],
    stackable: false,
    color: "#ffd700",
    obtainedFrom: ["Gifted Basic Bee in hive"],
  },
  "gifted_puppy_bee_bonus": {
    id: "gifted_puppy_bee_bonus",
    name: "Gifted Puppy Bee Bonus",
    type: "special",
    source: "passive",
    description: "Bonus from having a Gifted Puppy Bee.",
    effects: [
      { stat: "Bond From Treats", value: 50, unit: "%" },
    ],
    stackable: false,
    color: "#ffd700",
    obtainedFrom: ["Gifted Puppy Bee in hive"],
  },

  // -------- ABILITY BOOSTS --------
  "bear_morph": {
    id: "bear_morph",
    name: "Bear Morph",
    type: "special",
    source: "ability",
    description: "Transform into a bear temporarily.",
    duration: 30,
    effects: [
      { stat: "Pollen", value: 50, unit: "%" },
      { stat: "Move Speed", value: 20, unit: "%" },
    ],
    stackable: false,
    color: "#8b4513",
    obtainedFrom: ["Bear Bee ability"],
  },
  "gummy_morph": {
    id: "gummy_morph",
    name: "Gummy Morph",
    type: "special",
    source: "ability",
    description: "Transform into gummy bear temporarily.",
    duration: 30,
    effects: [
      { stat: "Pollen", value: 100, unit: "%" },
      { stat: "Goo", value: 100, unit: "%" },
    ],
    stackable: false,
    color: "#00ff00",
    obtainedFrom: ["Gummy Bee ability"],
  },
  "rage_stack": {
    id: "rage_stack",
    name: "Rage",
    type: "attack",
    source: "ability",
    description: "Stacking attack buff from Rage Bee.",
    duration: 30,
    effects: [
      { stat: "Bee Attack", value: 3, unit: "%" },
    ],
    stackable: true,
    maxStacks: 100,
    color: "#ff0000",
    obtainedFrom: ["Rage Bee ability"],
  },
  "melody": {
    id: "melody",
    name: "Melody",
    type: "pollen",
    source: "ability",
    description: "Melodic boost from Music Bee.",
    duration: 15,
    effects: [
      { stat: "Pollen", value: 100, unit: "%" },
    ],
    stackable: false,
    color: "#ff69b4",
    obtainedFrom: ["Music Bee ability"],
  },
  "precision": {
    id: "precision",
    name: "Precision",
    type: "critical",
    source: "ability",
    description: "Critical hit boost from Precise Bee.",
    duration: 20,
    effects: [
      { stat: "Critical Chance", value: 25, unit: "%" },
      { stat: "Critical Power", value: 50, unit: "%" },
    ],
    stackable: false,
    color: "#00ff00",
    obtainedFrom: ["Precise Bee ability"],
  },

  // -------- FIELD BOOSTS --------
  "field_boost_x3": {
    id: "field_boost_x3",
    name: "Field Boost x3",
    type: "field",
    source: "buff",
    description: "3x pollen from a specific field.",
    duration: 900, // 15 minutes
    effects: [
      { stat: "Field Pollen", value: 300, unit: "%" },
    ],
    stackable: false,
    color: "#ffd700",
    obtainedFrom: ["Field Boosters", "Buffs"],
  },
  "field_boost_x5": {
    id: "field_boost_x5",
    name: "Field Boost x5",
    type: "field",
    source: "buff",
    description: "5x pollen from a specific field.",
    duration: 900,
    effects: [
      { stat: "Field Pollen", value: 500, unit: "%" },
    ],
    stackable: false,
    color: "#ff4500",
    obtainedFrom: ["Wind Shrine", "Digital Bee"],
  },

  // -------- EVENT BOOSTS --------
  "beesmas_cheer": {
    id: "beesmas_cheer",
    name: "Beesmas Cheer",
    type: "special",
    source: "event",
    description: "Holiday spirit boost.",
    duration: 3600,
    effects: [
      { stat: "Honey", value: 25, unit: "%" },
      { stat: "Pollen", value: 25, unit: "%" },
      { stat: "Capacity", value: 25, unit: "%" },
    ],
    stackable: false,
    color: "#ff0000",
    obtainedFrom: ["Beesmas Event"],
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get all boosts of a specific type
 */
export function getBoostsByType(type: BoostType): BoostDefinition[] {
  return Object.values(BOOST_REGISTRY).filter(boost => boost.type === type);
}

/**
 * Get all boosts from a specific source
 */
export function getBoostsBySource(source: BoostSource): BoostDefinition[] {
  return Object.values(BOOST_REGISTRY).filter(boost => boost.source === source);
}

/**
 * Get boost by ID
 */
export function getBoost(id: string): BoostDefinition | undefined {
  return BOOST_REGISTRY[id];
}

/**
 * Calculate total effect value from multiple boosts
 */
export function calculateTotalBoostEffect(boostIds: string[], stat: string): number {
  let additive = 0;
  let multiplicative = 1;

  boostIds.forEach(id => {
    const boost = BOOST_REGISTRY[id];
    if (!boost) return;

    boost.effects.forEach(effect => {
      if (effect.stat === stat) {
        if (effect.isMultiplicative) {
          multiplicative *= (1 + effect.value / 100);
        } else {
          additive += effect.value;
        }
      }
    });
  });

  return additive * multiplicative;
}

/**
 * Format duration for display
 */
export function formatBoostDuration(seconds: number): string {
  if (seconds >= 86400) {
    const hours = Math.floor(seconds / 3600);
    return `${hours}h`;
  }
  if (seconds >= 3600) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  }
  return `${seconds}s`;
}

/**
 * Get all stackable boosts
 */
export function getStackableBoosts(): BoostDefinition[] {
  return Object.values(BOOST_REGISTRY).filter(boost => boost.stackable);
}
