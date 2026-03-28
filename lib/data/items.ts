/**
 * ITEMS CONFIGURATION
 * 
 * Add new items by adding entries to ITEM_REGISTRY.
 * Items are organized by category for easy management.
 * 
 * To add a new item:
 * 1. Add entry to the appropriate category in ITEM_REGISTRY
 * 2. Optionally add crafting recipe in recipes.ts
 */

import type { InventoryItem } from "../types";

// Item rarity
export type ItemRarity = "common" | "uncommon" | "rare" | "epic" | "legendary" | "mythic" | "special";

// Item category
export type ItemCategory = 
  | "Currency" 
  | "Crafting" 
  | "Wax" 
  | "Planting" 
  | "Food" 
  | "Bee Items" 
  | "Eggs" 
  | "Materials" 
  | "Charms" 
  | "Special" 
  | "Potions"
  | "Tools"
  | "Consumables"
  | "Event";

// Item definition
export interface ItemDefinition {
  id: string;
  name: string;
  category: ItemCategory;
  rarity?: ItemRarity;
  description?: string;
  icon?: string;
  /**
   * Path to the PNG image for this item
   * Format: /assets/items/{filename}.png
   */
  image?: string;
  stackable?: boolean;
  maxStack?: number;
  sellPrice?: number; // Honey value when sold
  obtainedFrom?: string[]; // Where to get this item
}

// ============================================
// ITEM REGISTRY - Add new items here!
// ============================================
export const ITEM_REGISTRY: Record<string, ItemDefinition> = {
  // -------- CURRENCY --------
  "honey": {
    id: "honey",
    name: "Honey",
    category: "Currency",
    rarity: "common",
    description: "The main currency in Bee Swarm.",
    stackable: true,
    maxStack: Infinity,
  },
  "treats": {
    id: "treats",
    name: "Treats",
    category: "Currency",
    rarity: "uncommon",
    description: "Used to feed bees and increase bond.",
    stackable: true,
    sellPrice: 500,
    obtainedFrom: ["Shops", "Quests", "Sprouts", "Mobs"],
  },
  "tickets": {
    id: "tickets",
    name: "Tickets",
    category: "Currency",
    rarity: "rare",
    description: "Used to purchase special items.",
    stackable: true,
    obtainedFrom: ["Ticket Shop", "Quests", "Memory Match"],
  },
  "gingerbread_bears": {
    id: "gingerbread_bears",
    name: "Gingerbread Bears",
    category: "Currency",
    rarity: "special",
    description: "Beesmas currency.",
    stackable: true,
    obtainedFrom: ["Beesmas Event"],
  },

  // -------- CRAFTING --------
  "gumdrops": {
    id: "gumdrops",
    name: "Gumdrops",
    category: "Crafting",
    rarity: "common",
    description: "Sticky candy for crafting.",
    stackable: true,
    sellPrice: 100,
    obtainedFrom: ["Gummy Bear", "Gummy Sprout", "Quests"],
  },
  "glue": {
    id: "glue",
    name: "Glue",
    category: "Crafting",
    rarity: "rare",
    description: "Sticky substance for crafting.",
    stackable: true,
    sellPrice: 5000,
    obtainedFrom: ["Crafted", "Gummy Bear", "Sprouts"],
  },
  "oil": {
    id: "oil",
    name: "Oil",
    category: "Crafting",
    rarity: "rare",
    description: "Slippery oil for crafting.",
    stackable: true,
    sellPrice: 5000,
    obtainedFrom: ["Crafted", "Sprouts", "Leaves"],
  },
  "enzymes": {
    id: "enzymes",
    name: "Enzymes",
    category: "Crafting",
    rarity: "rare",
    description: "Digestive enzymes for crafting.",
    stackable: true,
    sellPrice: 5000,
    obtainedFrom: ["Crafted", "Sprouts", "Leaves"],
  },
  "red_extract": {
    id: "red_extract",
    name: "Red Extract",
    category: "Crafting",
    rarity: "uncommon",
    description: "Concentrated red pollen.",
    stackable: true,
    sellPrice: 2000,
    obtainedFrom: ["Crafted", "Red Flowers"],
  },
  "blue_extract": {
    id: "blue_extract",
    name: "Blue Extract",
    category: "Crafting",
    rarity: "uncommon",
    description: "Concentrated blue pollen.",
    stackable: true,
    sellPrice: 2000,
    obtainedFrom: ["Crafted", "Blue Flowers"],
  },
  "glitter": {
    id: "glitter",
    name: "Glitter",
    category: "Crafting",
    rarity: "epic",
    description: "Sparkly crafting material.",
    stackable: true,
    sellPrice: 10000,
    obtainedFrom: ["Crafted", "Diamond Sprout"],
  },
  "tropical_drink": {
    id: "tropical_drink",
    name: "Tropical Drink",
    category: "Crafting",
    rarity: "rare",
    description: "A refreshing tropical beverage.",
    stackable: true,
    sellPrice: 8000,
    obtainedFrom: ["Coconut Crab", "Coconut Field"],
  },

  // -------- WAX --------
  "soft_wax": {
    id: "soft_wax",
    name: "Soft Wax",
    category: "Wax",
    rarity: "uncommon",
    description: "Soft wax for beequip enhancement.",
    stackable: true,
    sellPrice: 1000,
    obtainedFrom: ["Planters", "Wax Moths"],
  },
  "hard_wax": {
    id: "hard_wax",
    name: "Hard Wax",
    category: "Wax",
    rarity: "rare",
    description: "Hard wax for beequip enhancement.",
    stackable: true,
    sellPrice: 5000,
    obtainedFrom: ["Planters", "Crafted"],
  },
  "swirled_wax": {
    id: "swirled_wax",
    name: "Swirled Wax",
    category: "Wax",
    rarity: "epic",
    description: "Swirled wax for beequip enhancement.",
    stackable: true,
    sellPrice: 15000,
    obtainedFrom: ["Planters", "Crafted"],
  },
  "caustic_wax": {
    id: "caustic_wax",
    name: "Caustic Wax",
    category: "Wax",
    rarity: "legendary",
    description: "Caustic wax for beequip enhancement.",
    stackable: true,
    sellPrice: 50000,
    obtainedFrom: ["Planters", "Crafted"],
  },
  "turpentine": {
    id: "turpentine",
    name: "Turpentine",
    category: "Wax",
    rarity: "mythic",
    description: "Removes all waxes from beequips.",
    stackable: true,
    sellPrice: 500000,
    obtainedFrom: ["Crafted"],
  },

  // -------- PLANTING --------
  "magic_bean": {
    id: "magic_bean",
    name: "Magic Bean",
    category: "Planting",
    rarity: "rare",
    description: "Plant to grow a sprout.",
    stackable: true,
    sellPrice: 5000,
    obtainedFrom: ["Quests", "Shops", "Sprouts"],
  },

  // -------- FOOD --------
  "coconut": {
    id: "coconut",
    name: "Coconut",
    category: "Food",
    rarity: "uncommon",
    description: "A tropical fruit.",
    stackable: true,
    sellPrice: 1000,
    obtainedFrom: ["Coconut Field", "Coconut Crab"],
  },
  "super_smoothie": {
    id: "super_smoothie",
    name: "Super Smoothie",
    category: "Food",
    rarity: "legendary",
    description: "Grants powerful buffs for 20 minutes.",
    stackable: true,
    sellPrice: 100000,
    obtainedFrom: ["Crafted"],
  },
  "purple_potion": {
    id: "purple_potion",
    name: "Purple Potion",
    category: "Potions",
    rarity: "rare",
    description: "Boosts bee attack and pollen.",
    stackable: true,
    sellPrice: 10000,
    obtainedFrom: ["Crafted", "Mondo Chick"],
  },

  // -------- BEE ITEMS --------
  "royal_jelly": {
    id: "royal_jelly",
    name: "Royal Jelly",
    category: "Bee Items",
    rarity: "uncommon",
    description: "Transforms a bee into a random bee.",
    stackable: true,
    sellPrice: 1000,
    obtainedFrom: ["Jelly Dispenser", "Quests", "Mobs"],
  },
  "star_jelly": {
    id: "star_jelly",
    name: "Star Jelly",
    category: "Bee Items",
    rarity: "legendary",
    description: "Makes a bee gifted.",
    stackable: true,
    sellPrice: 500000,
    obtainedFrom: ["Memory Match", "Quests", "Tunnel Bear"],
  },
  "star_treat": {
    id: "star_treat",
    name: "Star Treat",
    category: "Special",
    rarity: "mythic",
    description: "Makes any bee gifted.",
    stackable: true,
    obtainedFrom: ["Quests", "Shops (2000 tickets)"],
  },
  "neonberry": {
    id: "neonberry",
    name: "Neonberry",
    category: "Bee Items",
    rarity: "epic",
    description: "Feeds to bees for neon aura.",
    stackable: true,
    sellPrice: 25000,
    obtainedFrom: ["Neon Bees"],
  },
  "atomic_treat": {
    id: "atomic_treat",
    name: "Atomic Treat",
    category: "Bee Items",
    rarity: "legendary",
    description: "Gives bees atomic power.",
    stackable: true,
    sellPrice: 100000,
    obtainedFrom: ["Quests", "Crafted"],
  },

  // -------- EGGS --------
  "basic_egg": {
    id: "basic_egg",
    name: "Basic Egg",
    category: "Eggs",
    rarity: "common",
    description: "Hatches into a common bee.",
    stackable: true,
    sellPrice: 1000,
    obtainedFrom: ["Basic Bee Gate", "Quests"],
  },
  "silver_egg": {
    id: "silver_egg",
    name: "Silver Egg",
    category: "Eggs",
    rarity: "rare",
    description: "Hatches into a rare or better bee.",
    stackable: true,
    sellPrice: 10000,
    obtainedFrom: ["Shops", "Quests"],
  },
  "gold_egg": {
    id: "gold_egg",
    name: "Gold Egg",
    category: "Eggs",
    rarity: "epic",
    description: "Hatches into an epic or better bee.",
    stackable: true,
    sellPrice: 50000,
    obtainedFrom: ["Shops", "Quests"],
  },
  "diamond_egg": {
    id: "diamond_egg",
    name: "Diamond Egg",
    category: "Eggs",
    rarity: "legendary",
    description: "Hatches into a legendary or better bee.",
    stackable: true,
    sellPrice: 250000,
    obtainedFrom: ["Shops", "Quests"],
  },
  "mythic_egg": {
    id: "mythic_egg",
    name: "Mythic Egg",
    category: "Eggs",
    rarity: "mythic",
    description: "Hatches into a mythic bee.",
    stackable: true,
    obtainedFrom: ["Crafted (250B honey + materials)"],
  },
  "gifted_gold_egg": {
    id: "gifted_gold_egg",
    name: "Gifted Gold Egg",
    category: "Eggs",
    rarity: "legendary",
    description: "Hatches into a gifted epic+ bee.",
    stackable: true,
    obtainedFrom: ["Memory Match", "Quests"],
  },
  "gifted_diamond_egg": {
    id: "gifted_diamond_egg",
    name: "Gifted Diamond Egg",
    category: "Eggs",
    rarity: "legendary",
    description: "Hatches into a gifted legendary+ bee.",
    stackable: true,
    obtainedFrom: ["Memory Match", "Quests"],
  },
  "gifted_mythic_egg": {
    id: "gifted_mythic_egg",
    name: "Gifted Mythic Egg",
    category: "Eggs",
    rarity: "mythic",
    description: "Hatches into a gifted mythic bee.",
    stackable: true,
    obtainedFrom: ["Quests", "Rare Drops"],
  },

  // -------- MATERIALS --------
  "stinger": {
    id: "stinger",
    name: "Stinger",
    category: "Materials",
    rarity: "uncommon",
    description: "Bee stinger for crafting.",
    stackable: true,
    sellPrice: 500,
    obtainedFrom: ["Vicious Bee", "Scorpions", "Werewolves"],
  },
  "moon_charm": {
    id: "moon_charm",
    name: "Moon Charm",
    category: "Charms",
    rarity: "rare",
    description: "A magical moon charm.",
    stackable: true,
    sellPrice: 5000,
    obtainedFrom: ["Night time activities", "Moon Sprout"],
  },
  "cloud_vial": {
    id: "cloud_vial",
    name: "Cloud Vial",
    category: "Materials",
    rarity: "epic",
    description: "Contains essence of clouds.",
    stackable: true,
    sellPrice: 15000,
    obtainedFrom: ["Wind Shrine", "Windy Bee"],
  },
  "night_bell": {
    id: "night_bell",
    name: "Night Bell",
    category: "Materials",
    rarity: "rare",
    description: "Rings during nighttime.",
    stackable: true,
    sellPrice: 5000,
    obtainedFrom: ["Night time activities"],
  },
  "spirit_petal": {
    id: "spirit_petal",
    name: "Spirit Petal",
    category: "Materials",
    rarity: "mythic",
    description: "Petal from a spirit flower.",
    stackable: true,
    obtainedFrom: ["Spirit Bear Quests"],
  },
  "star_fragment": {
    id: "star_fragment",
    name: "Star Fragment",
    category: "Materials",
    rarity: "legendary",
    description: "A fragment of a fallen star.",
    stackable: true,
    sellPrice: 25000,
    obtainedFrom: ["Star Shower", "Quests"],
  },

  // -------- EVENT ITEMS --------
  "festive_bean": {
    id: "festive_bean",
    name: "Festive Bean",
    category: "Event",
    rarity: "rare",
    description: "Plant during Beesmas for special sprout.",
    stackable: true,
    obtainedFrom: ["Beesmas Event"],
  },
  "snowflake": {
    id: "snowflake",
    name: "Snowflake",
    category: "Event",
    rarity: "uncommon",
    description: "A frozen snowflake.",
    stackable: true,
    obtainedFrom: ["Beesmas Event"],
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get all items in a category
 */
export function getItemsByCategory(category: ItemCategory): ItemDefinition[] {
  return Object.values(ITEM_REGISTRY).filter(item => item.category === category);
}

/**
 * Get all categories
 */
export function getAllCategories(): ItemCategory[] {
  const categories = new Set<ItemCategory>();
  Object.values(ITEM_REGISTRY).forEach(item => categories.add(item.category));
  return Array.from(categories);
}

/**
 * Get item by ID
 */
export function getItem(id: string): ItemDefinition | undefined {
  return ITEM_REGISTRY[id];
}

/**
 * Create inventory item instance
 */
export function createInventoryItem(id: string, count: number): InventoryItem | null {
  const definition = ITEM_REGISTRY[id];
  if (!definition) return null;

  return {
    id: `${id}-${Date.now()}`,
    name: definition.name,
    count,
    category: definition.category,
  };
}

/**
 * Get items by rarity
 */
export function getItemsByRarity(rarity: ItemRarity): ItemDefinition[] {
  return Object.values(ITEM_REGISTRY).filter(item => item.rarity === rarity);
}
