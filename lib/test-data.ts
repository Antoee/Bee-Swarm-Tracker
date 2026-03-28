import type { Account, Bee, Quest, Planter, Amulet, InventoryItem, NectarTimer, Sticker, Beequip, Equipment } from "./types";

// Import from new data configuration system
import { BEE_REGISTRY, generateRandomBees } from "./data/bees";
import { BEE_FACES } from "./data/faces";

// Legacy BEE_DATA for backwards compatibility
// Now references the centralized BEE_REGISTRY
export const BEE_DATA: Record<string, { rarity: "common" | "rare" | "epic" | "legendary" | "mythic" | "event"; face: string }> = 
  Object.fromEntries(
    Object.entries(BEE_REGISTRY).map(([name, def]) => [
      name, 
      { rarity: def.rarity, face: def.face }
    ])
  );

// Rarity background colors (RGB values from user)
export const RARITY_COLORS = {
  common: { r: 245, g: 208, b: 16 },
  rare: { r: 220, g: 221, b: 228 },
  epic: { r: 245, g: 208, b: 16 },
  legendary: { r: 75, g: 246, b: 224 },
  mythic: { r: 189, g: 164, b: 255 },
  event: { r: 158, g: 234, b: 106 },
  gifted: { r: 255, g: 213, b: 9 },
};

export function getRarityBgColor(rarity: string): string {
  const colors = RARITY_COLORS[rarity as keyof typeof RARITY_COLORS];
  if (!colors) return "rgb(245, 208, 16)";
  return `rgb(${colors.r}, ${colors.g}, ${colors.b})`;
}

// Test amulets - 7 amulet types
export const TEST_AMULETS: Amulet[] = [
  {
    id: "supreme-star",
    name: "Supreme Star Amulet",
    type: "supreme_star",
    icon: "star",
    stats: [
      { name: "Capacity", value: 50, unit: "%" },
      { name: "Honey From Tokens", value: 25, unit: "%" },
      { name: "Bee Attack", value: 15, unit: "%" },
    ],
  },
  {
    id: "star-amulet",
    name: "Star Amulet",
    type: "star",
    icon: "star",
    stats: [
      { name: "Convert Rate", value: 35, unit: "%" },
      { name: "Gifted Bee Pollen", value: 20, unit: "%" },
    ],
  },
  {
    id: "moon-amulet",
    name: "Moon Amulet",
    type: "moon",
    icon: "moon",
    stats: [
      { name: "Pollen", value: 25, unit: "%" },
      { name: "Capacity", value: 100000 },
      { name: "Bond From Treats", value: 10, unit: "%" },
    ],
  },
  {
    id: "shell-amulet",
    name: "Shell Amulet",
    type: "shell",
    icon: "shell",
    stats: [
      { name: "Pollen From Bees", value: 15, unit: "%" },
      { name: "Defense", value: 20, unit: "%" },
    ],
  },
  {
    id: "ant-amulet",
    name: "Ant Amulet",
    type: "ant",
    icon: "ant",
    stats: [
      { name: "Convert Amount", value: 100, unit: "%" },
      { name: "Ant Field Pollen", value: 50, unit: "%" },
    ],
  },
  {
    id: "stickbug-amulet",
    name: "Stickbug Amulet",
    type: "stickbug",
    icon: "bug",
    stats: [
      { name: "Convert Rate", value: 25, unit: "%" },
      { name: "Bee Ability Pollen", value: 15, unit: "%" },
      { name: "Mark Duration", value: 10, unit: "%" },
    ],
  },
  {
    id: "cog-amulet",
    name: "Cog Amulet",
    type: "cog",
    icon: "cog",
    stats: [
      { name: "Convert Rate", value: 30, unit: "%" },
      { name: "Instant Conversion", value: 5, unit: "%" },
      { name: "White Pollen", value: 20, unit: "%" },
    ],
  },
  {
    id: "king-beetle-amulet",
    name: "King Beetle Amulet",
    type: "king_beetle",
    icon: "beetle",
    stats: [
      { name: "Convert Rate", value: 74, unit: "%" },
      { name: "Clover Field Pollen", value: 39, unit: "%" },
      { name: "Blue Flower Field Pollen", value: 38, unit: "%" },
    ],
  },
];

// Test nectars (with time remaining out of 24 hours)
export const TEST_NECTARS: NectarTimer[] = [
  { type: "comforting", timeRemaining: 43200, totalTime: 86400 }, // 12h left, 50%
  { type: "motivating", timeRemaining: 64800, totalTime: 86400 }, // 18h left, 75%
  { type: "satisfying", timeRemaining: 21600, totalTime: 86400 }, // 6h left, 25%
  { type: "refreshing", timeRemaining: 86400, totalTime: 86400 }, // Full 24h
  { type: "invigorating", timeRemaining: 0, totalTime: 86400 }, // Expired
];

// Test inventory items - flat list
export const TEST_INVENTORY: InventoryItem[] = [
  { id: "honey", name: "Honey", count: 127700000000, category: "Currency" },
  { id: "treats", name: "Treats", count: 197976, category: "Currency" },
  { id: "tickets", name: "Tickets", count: 523, category: "Currency" },
  { id: "gumdrops", name: "Gumdrops", count: 45230, category: "Crafting" },
  { id: "glue", name: "Glue", count: 312, category: "Crafting" },
  { id: "oil", name: "Oil", count: 256, category: "Crafting" },
  { id: "enzymes", name: "Enzymes", count: 189, category: "Crafting" },
  { id: "red_extract", name: "Red Extract", count: 2341, category: "Crafting" },
  { id: "blue_extract", name: "Blue Extract", count: 1892, category: "Crafting" },
  { id: "glitter", name: "Glitter", count: 95, category: "Crafting" },
  { id: "soft_wax", name: "Soft Wax", count: 234, category: "Wax" },
  { id: "hard_wax", name: "Hard Wax", count: 87, category: "Wax" },
  { id: "swirled_wax", name: "Swirled Wax", count: 43, category: "Wax" },
  { id: "caustic_wax", name: "Caustic Wax", count: 21, category: "Wax" },
  { id: "magic_bean", name: "Magic Bean", count: 65, category: "Planting" },
  { id: "coconut", name: "Coconut", count: 312, category: "Food" },
  { id: "tropical_drink", name: "Tropical Drink", count: 78, category: "Food" },
  { id: "super_smoothie", name: "Super Smoothie", count: 34, category: "Food" },
  { id: "royal_jelly", name: "Royal Jelly", count: 1523, category: "Bee Items" },
  { id: "star_jelly", name: "Star Jelly", count: 45, category: "Bee Items" },
  { id: "gold_egg", name: "Gold Egg", count: 12, category: "Eggs" },
  { id: "diamond_egg", name: "Diamond Egg", count: 3, category: "Eggs" },
  { id: "mythic_egg", name: "Mythic Egg", count: 1, category: "Eggs" },
  { id: "stinger", name: "Stinger", count: 892, category: "Materials" },
  { id: "moon_charm", name: "Moon Charm", count: 156, category: "Charms" },
  { id: "star_treat", name: "Star Treat", count: 2, category: "Special" },
  { id: "gifted_gold_egg", name: "Gifted Gold Egg", count: 5, category: "Eggs" },
  { id: "cloud_vial", name: "Cloud Vial", count: 47, category: "Materials" },
  { id: "purple_potion", name: "Purple Potion", count: 23, category: "Potions" },
  { id: "night_bell", name: "Night Bell", count: 89, category: "Materials" },
];

// New items gained since session start (resets when offline)
export const TEST_NEW_ITEMS: InventoryItem[] = [
  { id: "honey_new", name: "Honey", count: 5421000000, category: "Currency" },
  { id: "treats_new", name: "Treats", count: 1250, category: "Currency" },
  { id: "gumdrops_new", name: "Gumdrops", count: 523, category: "Crafting" },
  { id: "red_extract_new", name: "Red Extract", count: 45, category: "Crafting" },
  { id: "blue_extract_new", name: "Blue Extract", count: 38, category: "Crafting" },
  { id: "royal_jelly_new", name: "Royal Jelly", count: 23, category: "Bee Items" },
];

// Test equipment (what's currently equipped)
export const TEST_EQUIPMENT: Equipment = {
  mask: { id: "gummy-mask", name: "Gummy Mask", rarity: "legendary" },
  belt: { id: "petal-belt", name: "Petal Belt", rarity: "legendary" },
  leftGuard: { id: "coconut-guard-l", name: "Coconut Guard", rarity: "legendary" },
  rightGuard: { id: "coconut-guard-r", name: "Coconut Guard", rarity: "legendary" },
  boots: { id: "gummy-boots", name: "Gummy Boots", rarity: "legendary" },
  bag: { id: "coconut-canister", name: "Coconut Canister", rarity: "legendary" },
  tool: { id: "tide-popper", name: "Tide Popper", rarity: "legendary" },
  glider: { id: "glider", name: "Porcelain Dipper", rarity: "epic" },
};

// Test planters
export const TEST_PLANTERS: Planter[] = [
  {
    id: "planter-1",
    name: "Petal Planter",
    field: "Pine Tree Forest",
    timeRemaining: 3600,
    nectarType: "comforting",
    progress: 75,
  },
  {
    id: "planter-2",
    name: "Pesticide Planter",
    field: "Pumpkin Patch",
    timeRemaining: 7200,
    nectarType: "motivating",
    progress: 45,
  },
  {
    id: "planter-3",
    name: "Plastic Planter",
    field: "Strawberry Field",
    timeRemaining: 1800,
    nectarType: "satisfying",
    progress: 90,
  },
];

// Test account data
export const TEST_ACCOUNT: Account = {
  id: "test-account",
  name: "TestAccount",
  lastUpdated: new Date(),
  isOnline: true,
  honey: 127700000000,
  pollen: 5000000,
  hiveSlots: 50,
  planterCount: 3,
  stickerCount: 45,
  beequipCount: 32,
  questCount: 12,
  version: "1.0.0",
  uptime: 7293, // 02:01:33
  sessionTime: 7293,
  honeyPerHour: 5421000000,
  questProgress: 37,
  nectars: TEST_NECTARS,
  amulets: TEST_AMULETS,
  inventory: TEST_INVENTORY,
  newItems: TEST_NEW_ITEMS,
  equipment: TEST_EQUIPMENT,
  treatsInInventory: 197976,
  bondFromTreats: 10,
  hasGiftedPuppy: false,
  hasReindeerAntlers: false,
  hasMoonAmulet: true,
  ticketsBought: 156,
};

// Generate test bees for the hive
// Now uses the centralized data system
export function generateTestBees(): Bee[] {
  return generateRandomBees(50);
}

// Test quests
export const TEST_QUESTS: Quest[] = [
  {
    id: "quest-1",
    giver: "Black Bear",
    name: "The Basics",
    type: "normal",
    tasks: [
      { id: "t1", description: "Collect 10,000 Pollen", current: 7500, required: 10000, isCompleted: false },
      { id: "t2", description: "Defeat 5 Ladybugs", current: 5, required: 5, isCompleted: true },
    ],
    isCompleted: false,
  },
  {
    id: "quest-2",
    giver: "Brown Bear",
    name: "Pollen Collector",
    type: "normal",
    tasks: [
      { id: "t1", description: "Collect 50,000 Dandelion Pollen", current: 50000, required: 50000, isCompleted: true },
    ],
    isCompleted: true,
  },
  {
    id: "quest-3",
    giver: "Mother Bear",
    name: "Sweet Tooth",
    type: "normal",
    tasks: [
      { id: "t1", description: "Collect 100,000 Strawberry Pollen", current: 65000, required: 100000, isCompleted: false },
      { id: "t2", description: "Use 10 Gumdrops", current: 4, required: 10, isCompleted: false },
    ],
    isCompleted: false,
  },
];

// Test stickers (for sticker stack collection)
export const TEST_STICKER_COLLECTION: Sticker[] = [
  { id: "sticker-1", name: "Basic Bee", category: "sticker", rarity: "common", owned: true, stackCount: 5 },
  { id: "sticker-2", name: "Bomber Bee", category: "sticker", rarity: "common", owned: true, stackCount: 3 },
  { id: "sticker-3", name: "Diamond Bee", category: "sticker", rarity: "epic", owned: true, stackCount: 1 },
  { id: "sticker-4", name: "Spicy Bee", category: "sticker", rarity: "mythic", owned: false, stackCount: 0 },
  { id: "sticker-5", name: "Vector Bee", category: "sticker", rarity: "mythic", owned: true, stackCount: 2 },
  { id: "sticker-6", name: "Cool Bee", category: "sticker", rarity: "common", owned: true, stackCount: 8 },
  { id: "sticker-7", name: "Tadpole Bee", category: "sticker", rarity: "mythic", owned: false, stackCount: 0 },
  { id: "sticker-8", name: "Gummy Bee", category: "sticker", rarity: "event", owned: true, stackCount: 1 },
];

// Test current stickers in inventory
export const TEST_CURRENT_STICKERS: Sticker[] = [
  { id: "inv-sticker-1", name: "Basic Bee", category: "sticker", rarity: "common", owned: true, stackCount: 2 },
  { id: "inv-sticker-2", name: "Fire Bee", category: "sticker", rarity: "rare", owned: true, stackCount: 1 },
];

// Test beequips
export const TEST_BEEQUIPS: Beequip[] = [
  { id: "beequip-1", name: "Red Bandana", rarity: "epic", stats: { attack: 5, gatherPollen: 10 }, potential: 85, waxes: 3 },
  { id: "beequip-2", name: "Blue Bandana", rarity: "epic", stats: { attack: 5, gatherPollen: 10 }, potential: 72, waxes: 2 },
  { id: "beequip-3", name: "Pink Bandana", rarity: "legendary", stats: { attack: 8, gatherPollen: 15 }, potential: 95, waxes: 5 },
  { id: "beequip-4", name: "Single Mitten", rarity: "rare", stats: { gatherPollen: 5 }, potential: 45, waxes: 1 },
  { id: "beequip-5", name: "Beekeeper's Boots", rarity: "legendary", stats: { movespeed: 10, gatherPollen: 20 }, potential: 88, waxes: 4 },
];

// Hive slot costs (from user's data)
export const HIVE_SLOT_COSTS: { slots: number; bees: number; cost: number; totalCost: number }[] = [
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

// Bond requirements per level - CORRECT VALUES from user's data
// Key = current level, Value = bond required to reach the NEXT level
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

// Ticket shop honey to tickets formula
export function calculateHoneyPerTicket(ticketNumber: number): number {
  if (ticketNumber <= 500) {
    return 100000 + 1000 * Math.pow(ticketNumber, 1.2);
  }
  return 100000 + 1000 * Math.pow(ticketNumber, 1.7);
}

export function calculateTotalHoneyForTickets(startTicket: number, count: number): number {
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += calculateHoneyPerTicket(startTicket + i);
  }
  return total;
}

// How many tickets can be bought with a given amount of honey
export function calculateTicketsAffordable(startTicket: number, honeyAvailable: number): { count: number; spent: number } {
  let count = 0;
  let spent = 0;
  let ticketNum = startTicket;

  while (spent + calculateHoneyPerTicket(ticketNum) <= honeyAvailable) {
    spent += calculateHoneyPerTicket(ticketNum);
    count++;
    ticketNum++;
    if (count > 100000) break;
  }

  return { count, spent };
}

// Nectar colors for display
export const NECTAR_COLORS: Record<string, string> = {
  comforting: "#ff9999",
  motivating: "#ffcc66",
  satisfying: "#99ff99",
  refreshing: "#66ccff",
  invigorating: "#cc99ff",
};

// Amulet colors for display
export const AMULET_COLORS: Record<string, string> = {
  supreme: "#ffd700",
  supreme_star: "#ffd700",
  star: "#ffff00",
  moon: "#c0c0ff",
  shell: "#ff99cc",
  coconut: "#8b4513",
  ant: "#ff6600",
  king_beetle: "#00cc00",
  stickbug: "#00ff00",
  stick_bug: "#00ff00",
  cub_buddy: "#ffcc99",
};
