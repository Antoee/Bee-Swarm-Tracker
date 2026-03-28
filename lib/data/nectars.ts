/**
 * NECTAR CONFIGURATION
 * 
 * All nectar types and their associated fields.
 * 
 * Nectar Types:
 * - Refreshing: Blue Flower Field, Strawberry Field, Coconut Field
 * - Comforting: Dandelion Field, Bamboo Field, Pine Tree Field
 * - Satisfying: Sunflower Field, Pineapple Patch, Pumpkin Patch
 * - Motivating: Mushroom Field, Spider Field, Stump Field, Rose Field
 * - Invigorating: Clover Field, Ant Field, Cactus Field, Mountain Top Field, Pepper Patch
 */

// Nectar type IDs
export type NectarType = 
  | "refreshing" 
  | "comforting" 
  | "satisfying" 
  | "motivating" 
  | "invigorating";

// Field definition
export interface FieldDefinition {
  id: string;
  name: string;
  nectarType: NectarType;
  color?: string;
  tier?: "starter" | "mid" | "endgame";
}

// Nectar definition
export interface NectarDefinition {
  id: NectarType;
  name: string;
  color: string;
  description: string;
  fields: string[]; // Field names that give this nectar
  boostEffect: string;
}

// ============================================
// NECTAR REGISTRY
// ============================================
export const NECTAR_REGISTRY: Record<NectarType, NectarDefinition> = {
  refreshing: {
    id: "refreshing",
    name: "Refreshing Nectar",
    color: "#66ccff",
    description: "Boosts blue-related abilities and pollen collection.",
    fields: ["Blue Flower Field", "Strawberry Field", "Coconut Field"],
    boostEffect: "+10% Blue Pollen, +5% Capacity",
  },
  
  comforting: {
    id: "comforting",
    name: "Comforting Nectar",
    color: "#ff9999",
    description: "Enhances white pollen and provides steady bonuses.",
    fields: ["Dandelion Field", "Bamboo Field", "Pine Tree Field"],
    boostEffect: "+10% White Pollen, +5% Convert Rate",
  },
  
  satisfying: {
    id: "satisfying",
    name: "Satisfying Nectar",
    color: "#99ff99",
    description: "Boosts overall pollen collection efficiency.",
    fields: ["Sunflower Field", "Pineapple Patch", "Pumpkin Patch"],
    boostEffect: "+10% Pollen, +5% Honey From Tokens",
  },
  
  motivating: {
    id: "motivating",
    name: "Motivating Nectar",
    color: "#ffcc66",
    description: "Enhances red pollen and attack capabilities.",
    fields: ["Mushroom Field", "Spider Field", "Stump Field", "Rose Field"],
    boostEffect: "+10% Red Pollen, +5% Bee Attack",
  },
  
  invigorating: {
    id: "invigorating",
    name: "Invigorating Nectar",
    color: "#cc99ff",
    description: "Provides diverse boosts for versatile play.",
    fields: ["Clover Field", "Ant Field", "Cactus Field", "Mountain Top Field", "Pepper Patch"],
    boostEffect: "+5% All Pollen, +5% Movespeed",
  },
};

// ============================================
// FIELD REGISTRY - All fields in the game
// ============================================
export const FIELD_REGISTRY: Record<string, FieldDefinition> = {
  // Refreshing Nectar Fields
  "blue_flower_field": {
    id: "blue_flower_field",
    name: "Blue Flower Field",
    nectarType: "refreshing",
    color: "#4488ff",
    tier: "starter",
  },
  "strawberry_field": {
    id: "strawberry_field",
    name: "Strawberry Field",
    nectarType: "refreshing",
    color: "#ff6688",
    tier: "mid",
  },
  "coconut_field": {
    id: "coconut_field",
    name: "Coconut Field",
    nectarType: "refreshing",
    color: "#8b5a2b",
    tier: "endgame",
  },
  
  // Comforting Nectar Fields
  "dandelion_field": {
    id: "dandelion_field",
    name: "Dandelion Field",
    nectarType: "comforting",
    color: "#ffff66",
    tier: "starter",
  },
  "bamboo_field": {
    id: "bamboo_field",
    name: "Bamboo Field",
    nectarType: "comforting",
    color: "#66cc66",
    tier: "mid",
  },
  "pine_tree_field": {
    id: "pine_tree_field",
    name: "Pine Tree Field",
    nectarType: "comforting",
    color: "#228b22",
    tier: "endgame",
  },
  
  // Satisfying Nectar Fields
  "sunflower_field": {
    id: "sunflower_field",
    name: "Sunflower Field",
    nectarType: "satisfying",
    color: "#ffcc00",
    tier: "starter",
  },
  "pineapple_patch": {
    id: "pineapple_patch",
    name: "Pineapple Patch",
    nectarType: "satisfying",
    color: "#ffaa00",
    tier: "mid",
  },
  "pumpkin_patch": {
    id: "pumpkin_patch",
    name: "Pumpkin Patch",
    nectarType: "satisfying",
    color: "#ff8800",
    tier: "endgame",
  },
  
  // Motivating Nectar Fields
  "mushroom_field": {
    id: "mushroom_field",
    name: "Mushroom Field",
    nectarType: "motivating",
    color: "#cc4444",
    tier: "starter",
  },
  "spider_field": {
    id: "spider_field",
    name: "Spider Field",
    nectarType: "motivating",
    color: "#333333",
    tier: "mid",
  },
  "stump_field": {
    id: "stump_field",
    name: "Stump Field",
    nectarType: "motivating",
    color: "#8b4513",
    tier: "mid",
  },
  "rose_field": {
    id: "rose_field",
    name: "Rose Field",
    nectarType: "motivating",
    color: "#ff4466",
    tier: "endgame",
  },
  
  // Invigorating Nectar Fields
  "clover_field": {
    id: "clover_field",
    name: "Clover Field",
    nectarType: "invigorating",
    color: "#44aa44",
    tier: "starter",
  },
  "ant_field": {
    id: "ant_field",
    name: "Ant Field",
    nectarType: "invigorating",
    color: "#884422",
    tier: "mid",
  },
  "cactus_field": {
    id: "cactus_field",
    name: "Cactus Field",
    nectarType: "invigorating",
    color: "#22aa44",
    tier: "mid",
  },
  "mountain_top_field": {
    id: "mountain_top_field",
    name: "Mountain Top Field",
    nectarType: "invigorating",
    color: "#aaaacc",
    tier: "endgame",
  },
  "pepper_patch": {
    id: "pepper_patch",
    name: "Pepper Patch",
    nectarType: "invigorating",
    color: "#ff2222",
    tier: "endgame",
  },
};

// Nectar colors for UI (exported for backwards compatibility)
export const NECTAR_COLORS: Record<string, string> = {
  refreshing: "#66ccff",
  comforting: "#ff9999",
  satisfying: "#99ff99",
  motivating: "#ffcc66",
  invigorating: "#cc99ff",
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get all nectar types
 */
export function getAllNectarTypes(): NectarType[] {
  return Object.keys(NECTAR_REGISTRY) as NectarType[];
}

/**
 * Get nectar definition by type
 */
export function getNectarByType(type: NectarType): NectarDefinition {
  return NECTAR_REGISTRY[type];
}

/**
 * Get nectar color
 */
export function getNectarColor(type: string): string {
  return NECTAR_COLORS[type] || "#ffffff";
}

/**
 * Get all fields that give a specific nectar
 */
export function getFieldsForNectar(nectarType: NectarType): FieldDefinition[] {
  return Object.values(FIELD_REGISTRY).filter(f => f.nectarType === nectarType);
}

/**
 * Get nectar type for a field
 */
export function getNectarForField(fieldName: string): NectarType | undefined {
  const field = Object.values(FIELD_REGISTRY).find(
    f => f.name.toLowerCase() === fieldName.toLowerCase()
  );
  return field?.nectarType;
}

/**
 * Get all fields organized by tier
 */
export function getFieldsByTier(): Record<string, FieldDefinition[]> {
  const fields = Object.values(FIELD_REGISTRY);
  return {
    starter: fields.filter(f => f.tier === "starter"),
    mid: fields.filter(f => f.tier === "mid"),
    endgame: fields.filter(f => f.tier === "endgame"),
  };
}
