/**
 * DATA CONFIGURATION INDEX
 * 
 * This file exports all game data configurations.
 * Import from here to access any game data.
 * 
 * Example usage:
 * import { BEE_REGISTRY, ITEM_REGISTRY, getBeesByRarity } from "@/lib/data";
 * 
 * To add new data:
 * 1. Create a new file in /lib/data/ (e.g., quests.ts)
 * 2. Define your registry and helper functions
 * 3. Export from this index file
 */

// Bees - All bee types and their definitions
export * from "./bees";

// Items - All inventory items
export * from "./items";

// Boosts - All buff effects and consumables
export * from "./boosts";

// Equipment - Masks, tools, bags, etc.
export * from "./equipment";

// Faces - Bee face styles (eyes + mouth)
export * from "./faces";

// Constants - Game balance values, colors, formulas
export * from "./constants";

// Amulets - All amulet types and definitions
export * from "./amulets";

// Nectars - Nectar types and field mappings
export * from "./nectars";

// Planters - All planter types
export * from "./planters";

// Beequips - Bee equipment items
export * from "./beequips";

// Badges - Achievement badges and tiers
export * from "./badges";

// Ability Tokens - Bee ability tokens
export * from "./ability-tokens";

// Quest Givers - NPCs that give quests
export * from "./quest-givers";

// Re-export commonly used registries for convenience
export { BEE_REGISTRY } from "./bees";
export { ITEM_REGISTRY } from "./items";
export { BOOST_REGISTRY } from "./boosts";
export { EQUIPMENT_REGISTRY } from "./equipment";
export { BEE_FACES } from "./faces";
export { AMULET_REGISTRY, AMULET_COLORS } from "./amulets";
export { NECTAR_REGISTRY, FIELD_REGISTRY, NECTAR_COLORS } from "./nectars";
export { PLANTER_REGISTRY } from "./planters";
export { BEEQUIP_REGISTRY } from "./beequips";
export { BADGE_REGISTRY, BADGE_TIER_COLORS } from "./badges";
export { ABILITY_TOKEN_REGISTRY, TOKEN_TYPE_COLORS } from "./ability-tokens";
export { QUEST_GIVER_REGISTRY } from "./quest-givers";
export { RARITY_COLORS, BOND_PER_LEVEL, HIVE_SLOT_COSTS, GAME_LIMITS } from "./constants";
