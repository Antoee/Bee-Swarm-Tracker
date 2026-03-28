// Bee Swarm Simulator - Crafting Recipe Data
// Source: bee_swarm_crafting_cleaned.json

export type RecipeCategory = "gear" | "planter" | "crafting";

export interface CraftingIngredient {
  name: string;
  count: number;
}

export interface CraftingRecipe {
  id: string;
  name: string;
  category: RecipeCategory;
  oneTimeCraft: boolean;
  materials: CraftingIngredient[];
  baseMaterials: CraftingIngredient[];
}

function parseHoney(val: string | number): number {
  if (typeof val === "number") return val;
  const s = val.toUpperCase().trim();
  if (s.endsWith("T")) return parseFloat(s) * 1e12;
  if (s.endsWith("B")) return parseFloat(s) * 1e9;
  if (s.endsWith("M")) return parseFloat(s) * 1e6;
  if (s.endsWith("K")) return parseFloat(s) * 1e3;
  return parseFloat(s) || 0;
}

function m(name: string, count: number | string): CraftingIngredient {
  return { name, count: typeof count === "string" ? parseHoney(count) : count };
}

// ============================================
// GEAR & PLANTER RECIPES (one-time craft)
// ============================================

const GEAR_AND_PLANTERS: CraftingRecipe[] = [
  {
    id: "petal_wand", name: "Petal Wand", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "1.5B"), m("Star Jelly", 10), m("Glitter", 25), m("Enzymes", 75), m("Spirit Petal", 1)],
    baseMaterials: [m("Honey", "1.5B"), m("Royal Jelly", 3125), m("Pineapple", 31250), m("Strawberry", 20625), m("Blueberry", 20625), m("Magic Bean", 55), m("Spirit Petal", 1)],
  },
  {
    id: "dark_scythe", name: "Dark Scythe", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "2.5T"), m("Red Extract", 1500), m("Stinger", 150), m("Hard Wax", 100), m("Caustic Wax", 50), m("Super Smoothie", 50), m("Invigorating Vial", 3)],
    baseMaterials: [m("Honey", "2.5T"), m("Royal Jelly", 385400), m("Strawberry", 333750), m("Stinger", 150), m("Honeysuckle", 5250), m("Sunflower Seed", 82500), m("Pineapple", 440000), m("Bitterberry", 11550), m("Neonberry", 1850), m("Blueberry", 258750), m("Magic Bean", 450), m("Coconut", 3000), m("Invigorating Vial", 3)],
  },
  {
    id: "tide_popper", name: "Tide Popper", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "2.5T"), m("Blue Extract", 1500), m("Stinger", 150), m("Tropical Drink", 150), m("Swirled Wax", 75), m("Super Smoothie", 50), m("Comforting Vial", 3)],
    baseMaterials: [m("Honey", "2.5T"), m("Royal Jelly", 417900), m("Blueberry", 603750), m("Stinger", 150), m("Coconut", 4500), m("Pineapple", 641250), m("Sunflower Seed", 112500), m("Honeysuckle", 6750), m("Bitterberry", 7425), m("Neonberry", 1950), m("Strawberry", 528750), m("Magic Bean", 450), m("Comforting Vial", 3)],
  },
  {
    id: "gummyballer", name: "Gummyballer", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "10T"), m("Glue", 1500), m("Gumdrop", 2000), m("Caustic Wax", 50), m("Super Smoothie", 50), m("Turpentine", 5), m("Satisfying Vial", 3)],
    baseMaterials: [m("Honey", "10T"), m("Royal Jelly", 812700), m("Pineapple", 1801000), m("Strawberry", 1311000), m("Blueberry", 1311000), m("Honeysuckle", 12500), m("Sunflower Seed", 135000), m("Bitterberry", 16500), m("Neonberry", 3700), m("Magic Bean", 2400), m("Coconut", 6000), m("Satisfying Vial", 3)],
  },
  {
    id: "coconut_canister", name: "Coconut Canister", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "25B"), m("Coconut", 250), m("Tropical Drink", 150), m("Red Extract", 150), m("Blue Extract", 150), m("Refreshing Vial", 2)],
    baseMaterials: [m("Honey", "25B"), m("Coconut", 1750), m("Royal Jelly", 9000), m("Pineapple", 15000), m("Sunflower Seed", 15000), m("Strawberry", 7500), m("Blueberry", 7500), m("Refreshing Vial", 2)],
  },
  {
    id: "planter_of_plenty", name: "The Planter of Plenty", category: "planter", oneTimeCraft: true,
    materials: [m("Honey", "100T"), m("Magic Bean", 500), m("Super Smoothie", 100), m("Swirled Wax", 100), m("Caustic Wax", 100), m("Turpentine", 25)],
    baseMaterials: [m("Honey", "100T"), m("Magic Bean", 11150), m("Neonberry", 14750), m("Royal Jelly", 3383400), m("Pineapple", 7025000), m("Strawberry", 4983750), m("Blueberry", 4983750), m("Coconut", 21000), m("Sunflower Seed", 562500), m("Honeysuckle", 60250), m("Bitterberry", 67650)],
  },
  {
    id: "petal_planter", name: "Petal Planter", category: "planter", oneTimeCraft: true,
    materials: [m("Honey", "5T"), m("Magic Bean", 100), m("Glitter", 100), m("Soft Wax", 250), m("Swirled Wax", 50), m("Super Smoothie", 25)],
    baseMaterials: [m("Honey", "5T"), m("Magic Bean", 425), m("Royal Jelly", 265975), m("Pineapple", 426250), m("Strawberry", 346875), m("Blueberry", 346875), m("Honeysuckle", 5750), m("Sunflower Seed", 72500), m("Bitterberry", 4950), m("Neonberry", 1200), m("Coconut", 1500)],
  },
  {
    id: "hydroponic_planter", name: "Hydroponic Planter", category: "planter", oneTimeCraft: true,
    materials: [m("Honey", "750B"), m("Magic Bean", 75), m("Blue Extract", 750), m("Soft Wax", 500), m("Caustic Wax", 25), m("Turpentine", 1)],
    baseMaterials: [m("Honey", "750B"), m("Magic Bean", 465), m("Royal Jelly", 262695), m("Blueberry", 201750), m("Honeysuckle", 6125), m("Sunflower Seed", 57250), m("Pineapple", 300750), m("Bitterberry", 5775), m("Neonberry", 995), m("Strawberry", 164250), m("Coconut", 600)],
  },
  {
    id: "heat_treated_planter", name: "Heat-Treated Planter", category: "planter", oneTimeCraft: true,
    materials: [m("Honey", "750B"), m("Magic Bean", 75), m("Red Extract", 750), m("Hard Wax", 150), m("Swirled Wax", 25), m("Turpentine", 1)],
    baseMaterials: [m("Honey", "750B"), m("Magic Bean", 465), m("Royal Jelly", 234020), m("Strawberry", 291750), m("Honeysuckle", 6250), m("Sunflower Seed", 58500), m("Pineapple", 378250), m("Bitterberry", 9075), m("Neonberry", 820), m("Blueberry", 254250), m("Coconut", 600)],
  },
  {
    id: "pesticide_planter", name: "Pesticide Planter", category: "planter", oneTimeCraft: true,
    materials: [m("Honey", 750000000), m("Magic Bean", 25), m("Neonberry", 25), m("Glue", 15), m("Caustic Wax", 3), m("Hard Wax", 10)],
    baseMaterials: [m("Honey", 750000000), m("Magic Bean", 25), m("Neonberry", 100), m("Royal Jelly", 19881), m("Pineapple", 10500), m("Strawberry", 2250), m("Blueberry", 2250), m("Honeysuckle", 375), m("Sunflower Seed", 3750), m("Bitterberry", 825)],
  },
  {
    id: "tacky_planter", name: "Tacky Planter", category: "planter", oneTimeCraft: true,
    materials: [m("Honey", 50000000), m("Magic Bean", 10), m("Purple Potion", 1), m("Hard Wax", 5), m("Soft Wax", 20)],
    baseMaterials: [m("Honey", 50000000), m("Magic Bean", 10), m("Neonberry", 3), m("Royal Jelly", 1455), m("Strawberry", 600), m("Blueberry", 600), m("Pineapple", 2950), m("Honeysuckle", 175), m("Sunflower Seed", 1750), m("Bitterberry", 165)],
  },
  {
    id: "red_clay_planter", name: "Red Clay Planter", category: "planter", oneTimeCraft: true,
    materials: [m("Honey", 10000000), m("Magic Bean", 5), m("Red Extract", 15), m("Soft Wax", 20)],
    baseMaterials: [m("Honey", 10000000), m("Magic Bean", 5), m("Royal Jelly", 750), m("Strawberry", 750), m("Honeysuckle", 100), m("Sunflower Seed", 1000), m("Pineapple", 1000)],
  },
  {
    id: "blue_clay_planter", name: "Blue Clay Planter", category: "planter", oneTimeCraft: true,
    materials: [m("Honey", 10000000), m("Magic Bean", 5), m("Blue Extract", 15), m("Soft Wax", 20)],
    baseMaterials: [m("Honey", 10000000), m("Magic Bean", 5), m("Royal Jelly", 750), m("Blueberry", 750), m("Honeysuckle", 100), m("Sunflower Seed", 1000), m("Pineapple", 1000)],
  },
  {
    id: "candy_planter", name: "Candy Planter", category: "planter", oneTimeCraft: true,
    materials: [m("Honey", 5000000), m("Magic Bean", 5), m("Gumdrop", 30), m("Jelly Bean", 3), m("Soft Wax", 5)],
    baseMaterials: [m("Honey", 5000000), m("Magic Bean", 5), m("Pineapple", 340), m("Strawberry", 90), m("Blueberry", 90), m("Jelly Bean", 3), m("Honeysuckle", 25), m("Royal Jelly", 150), m("Sunflower Seed", 250)],
  },
  {
    id: "plastic_planter", name: "Plastic Planter", category: "planter", oneTimeCraft: true,
    materials: [m("Honey", 750000), m("Magic Bean", 3), m("Soft Wax", 1)],
    baseMaterials: [m("Honey", 750000), m("Magic Bean", 3), m("Honeysuckle", 5), m("Royal Jelly", 30), m("Sunflower Seed", 50), m("Pineapple", 50)],
  },
  {
    id: "coconut_belt", name: "Coconut Belt", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "7.5T"), m("Coconut", 500), m("Tropical Drink", 1500), m("Purple Potion", 200), m("Hard Wax", 200), m("Turpentine", 3), m("Refreshing Vial", 3)],
    baseMaterials: [m("Honey", "7.5T"), m("Coconut", 17300), m("Royal Jelly", 374160), m("Pineapple", 996000), m("Sunflower Seed", 220500), m("Neonberry", 1710), m("Strawberry", 612750), m("Blueberry", 612750), m("Honeysuckle", 8250), m("Bitterberry", 11550), m("Magic Bean", 1170), m("Refreshing Vial", 3)],
  },
  {
    id: "petal_belt", name: "Petal Belt", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "15B"), m("Star Jelly", 25), m("Glitter", 50), m("Glue", 100), m("Spirit Petal", 1)],
    baseMaterials: [m("Honey", "15B"), m("Royal Jelly", 6625), m("Pineapple", 77500), m("Strawberry", 61875), m("Blueberry", 61875), m("Magic Bean", 125), m("Spirit Petal", 1)],
  },
  {
    id: "honeycomb_belt", name: "Honeycomb Belt", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", 75000000), m("Enzymes", 50), m("Glue", 50), m("Oil", 25)],
    baseMaterials: [m("Honey", 75000000), m("Royal Jelly", 1250), m("Pineapple", 10000), m("Strawberry", 7500), m("Blueberry", 7500), m("Sunflower Seed", 1250)],
  },
  {
    id: "gummy_mask", name: "Gummy Mask", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "5B"), m("Glue", 250), m("Enzymes", 100), m("Oil", 100), m("Glitter", 100), m("Satisfying Vial", 1)],
    baseMaterials: [m("Honey", "5B"), m("Royal Jelly", 7000), m("Pineapple", 92500), m("Strawberry", 75000), m("Blueberry", 75000), m("Sunflower Seed", 5000), m("Magic Bean", 100), m("Satisfying Vial", 1)],
  },
  {
    id: "diamond_mask", name: "Diamond Mask", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "5B"), m("Blue Extract", 250), m("Oil", 150), m("Glitter", 100), m("Diamond Egg", 5), m("Comforting Vial", 1)],
    baseMaterials: [m("Honey", "5B"), m("Royal Jelly", 6500), m("Blueberry", 50000), m("Sunflower Seed", 7500), m("Pineapple", 50000), m("Strawberry", 37500), m("Magic Bean", 100), m("Diamond Egg", 5), m("Comforting Vial", 1)],
  },
  {
    id: "demon_mask", name: "Demon Mask", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "5B"), m("Stinger", 500), m("Red Extract", 250), m("Enzymes", 150), m("Glue", 100), m("Invigorating Vial", 1)],
    baseMaterials: [m("Honey", "5B"), m("Stinger", 500), m("Royal Jelly", 5000), m("Strawberry", 27500), m("Pineapple", 22500), m("Blueberry", 15000), m("Invigorating Vial", 1)],
  },
  {
    id: "gummy_boots", name: "Gummy Boots", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "100B"), m("Glue", 500), m("Glitter", 250), m("Red Extract", 250), m("Blue Extract", 250), m("Satisfying Vial", 1), m("Motivating Vial", 1)],
    baseMaterials: [m("Honey", "100B"), m("Royal Jelly", 16250), m("Pineapple", 200000), m("Strawberry", 181250), m("Blueberry", 181250), m("Magic Bean", 250), m("Satisfying Vial", 1), m("Motivating Vial", 1)],
  },
  {
    id: "coconut_clogs", name: "Coconut Clogs", category: "gear", oneTimeCraft: true,
    materials: [m("Honey", "10B"), m("Coconut", 150), m("Tropical Drink", 50), m("Glue", 100), m("Oil", 100), m("Refreshing Vial", 1)],
    baseMaterials: [m("Honey", "10B"), m("Coconut", 650), m("Royal Jelly", 4000), m("Pineapple", 20000), m("Sunflower Seed", 10000), m("Strawberry", 15000), m("Blueberry", 15000), m("Refreshing Vial", 1)],
  },
];

// ============================================
// CRAFTING RECIPES (repeatable)
// ============================================

const REPEATABLE_RECIPES: CraftingRecipe[] = [
  {
    id: "red_extract", name: "Red Extract", category: "crafting", oneTimeCraft: false,
    materials: [m("Royal Jelly", 10), m("Strawberry", 50)],
    baseMaterials: [m("Royal Jelly", 10), m("Strawberry", 50)],
  },
  {
    id: "blue_extract", name: "Blue Extract", category: "crafting", oneTimeCraft: false,
    materials: [m("Royal Jelly", 10), m("Blueberry", 50)],
    baseMaterials: [m("Royal Jelly", 10), m("Blueberry", 50)],
  },
  {
    id: "enzymes", name: "Enzymes", category: "crafting", oneTimeCraft: false,
    materials: [m("Royal Jelly", 10), m("Pineapple", 50)],
    baseMaterials: [m("Royal Jelly", 10), m("Pineapple", 50)],
  },
  {
    id: "oil", name: "Oil", category: "crafting", oneTimeCraft: false,
    materials: [m("Royal Jelly", 10), m("Sunflower Seed", 50)],
    baseMaterials: [m("Royal Jelly", 10), m("Sunflower Seed", 50)],
  },
  {
    id: "glue", name: "Glue", category: "crafting", oneTimeCraft: false,
    materials: [m("Royal Jelly", 10), m("Gumdrop", 50)],
    baseMaterials: [m("Royal Jelly", 10), m("Gumdrop", 50)],
  },
  {
    id: "tropical_drink", name: "Tropical Drink", category: "crafting", oneTimeCraft: false,
    materials: [m("Coconut", 10), m("Enzymes", 2), m("Oil", 2)],
    baseMaterials: [m("Coconut", 10), m("Royal Jelly", 40), m("Pineapple", 100), m("Sunflower Seed", 100)],
  },
  {
    id: "gumdrops", name: "Gumdrop", category: "crafting", oneTimeCraft: false,
    materials: [m("Pineapple", 3), m("Strawberry", 3), m("Blueberry", 3)],
    baseMaterials: [m("Pineapple", 3), m("Strawberry", 3), m("Blueberry", 3)],
  },
  {
    id: "moon_charm", name: "Moon Charm", category: "crafting", oneTimeCraft: false,
    materials: [m("Royal Jelly", 1), m("Pineapple", 5), m("Gumdrop", 5)],
    baseMaterials: [m("Royal Jelly", 1), m("Pineapple", 20), m("Strawberry", 15), m("Blueberry", 15)],
  },
  {
    id: "glitter", name: "Glitter", category: "crafting", oneTimeCraft: false,
    materials: [m("Moon Charm", 25), m("Magic Bean", 1)],
    baseMaterials: [m("Royal Jelly", 25), m("Pineapple", 500), m("Strawberry", 375), m("Blueberry", 375), m("Magic Bean", 1)],
  },
  {
    id: "star_jelly", name: "Star Jelly", category: "crafting", oneTimeCraft: false,
    materials: [m("Royal Jelly", 100), m("Glitter", 3)],
    baseMaterials: [m("Royal Jelly", 175), m("Pineapple", 1500), m("Strawberry", 1125), m("Blueberry", 1125), m("Magic Bean", 3)],
  },
  {
    id: "purple_potion", name: "Purple Potion", category: "crafting", oneTimeCraft: false,
    materials: [m("Neonberry", 3), m("Red Extract", 3), m("Blue Extract", 3), m("Glue", 3)],
    baseMaterials: [m("Neonberry", 3), m("Royal Jelly", 90), m("Strawberry", 600), m("Blueberry", 600), m("Pineapple", 450)],
  },
  {
    id: "soft_wax", name: "Soft Wax", category: "crafting", oneTimeCraft: false,
    materials: [m("Honeysuckle", 5), m("Oil", 1), m("Enzymes", 1), m("Royal Jelly", 10)],
    baseMaterials: [m("Honeysuckle", 5), m("Royal Jelly", 30), m("Sunflower Seed", 50), m("Pineapple", 50)],
  },
  {
    id: "hard_wax", name: "Hard Wax", category: "crafting", oneTimeCraft: false,
    materials: [m("Soft Wax", 3), m("Enzymes", 3), m("Bitterberry", 33), m("Royal Jelly", 33)],
    baseMaterials: [m("Honeysuckle", 15), m("Royal Jelly", 153), m("Sunflower Seed", 150), m("Pineapple", 300), m("Bitterberry", 33)],
  },
  {
    id: "swirled_wax", name: "Swirled Wax", category: "crafting", oneTimeCraft: false,
    materials: [m("Hard Wax", 3), m("Soft Wax", 9), m("Purple Potion", 6), m("Royal Jelly", 3333)],
    baseMaterials: [m("Honeysuckle", 90), m("Royal Jelly", 4602), m("Sunflower Seed", 900), m("Pineapple", 4050), m("Strawberry", 3600), m("Blueberry", 3600), m("Bitterberry", 99), m("Neonberry", 18)],
  },
  {
    id: "caustic_wax", name: "Caustic Wax", category: "crafting", oneTimeCraft: false,
    materials: [m("Hard Wax", 5), m("Enzymes", 5), m("Neonberry", 25), m("Royal Jelly", 5252)],
    baseMaterials: [m("Honeysuckle", 75), m("Royal Jelly", 6067), m("Sunflower Seed", 750), m("Pineapple", 1750), m("Bitterberry", 165), m("Neonberry", 25)],
  },
  {
    id: "field_dice", name: "Field Dice", category: "crafting", oneTimeCraft: false,
    materials: [m("Soft Wax", 1), m("Whirligig", 1), m("Red Extract", 1), m("Blue Extract", 1)],
    baseMaterials: [m("Honeysuckle", 5), m("Royal Jelly", 50), m("Sunflower Seed", 50), m("Pineapple", 50), m("Strawberry", 50), m("Blueberry", 50), m("Whirligig", 1)],
  },
  {
    id: "smooth_dice", name: "Smooth Dice", category: "crafting", oneTimeCraft: false,
    materials: [m("Field Dice", 3), m("Soft Wax", 3), m("Whirligig", 3), m("Oil", 3)],
    baseMaterials: [m("Honeysuckle", 30), m("Royal Jelly", 270), m("Sunflower Seed", 450), m("Pineapple", 300), m("Strawberry", 150), m("Blueberry", 150), m("Whirligig", 6)],
  },
  {
    id: "loaded_dice", name: "Loaded Dice", category: "crafting", oneTimeCraft: false,
    materials: [m("Smooth Dice", 3), m("Hard Wax", 3), m("Oil", 3), m("Glue", 1)],
    baseMaterials: [m("Honeysuckle", 135), m("Royal Jelly", 1309), m("Sunflower Seed", 1950), m("Pineapple", 1950), m("Strawberry", 600), m("Blueberry", 600), m("Whirligig", 18), m("Bitterberry", 99)],
  },
  {
    id: "super_smoothie", name: "Super Smoothie", category: "crafting", oneTimeCraft: false,
    materials: [m("Neonberry", 3), m("Star Jelly", 3), m("Purple Potion", 3), m("Tropical Drink", 6)],
    baseMaterials: [m("Neonberry", 12), m("Royal Jelly", 1035), m("Pineapple", 6450), m("Strawberry", 5175), m("Blueberry", 5175), m("Magic Bean", 9), m("Coconut", 60), m("Sunflower Seed", 600)],
  },
  {
    id: "turpentine", name: "Turpentine", category: "crafting", oneTimeCraft: false,
    materials: [m("Super Smoothie", 10), m("Caustic Wax", 10), m("Star Jelly", 100), m("Honeysuckle", 1000)],
    baseMaterials: [m("Neonberry", 370), m("Royal Jelly", 88520), m("Pineapple", 232000), m("Strawberry", 164250), m("Blueberry", 164250), m("Magic Bean", 390), m("Coconut", 600), m("Sunflower Seed", 13500), m("Honeysuckle", 1750), m("Bitterberry", 1650)],
  },
];

// ============================================
// ALL RECIPES
// ============================================

export const CRAFTING_RECIPES: CraftingRecipe[] = [...GEAR_AND_PLANTERS, ...REPEATABLE_RECIPES];

export function getRecipeById(id: string): CraftingRecipe | undefined {
  return CRAFTING_RECIPES.find((r) => r.id === id);
}

export function getRecipeByName(name: string): CraftingRecipe | undefined {
  return CRAFTING_RECIPES.find((r) => r.name.toLowerCase() === name.toLowerCase());
}

export function getRecipesByCategory(category: RecipeCategory): CraftingRecipe[] {
  return CRAFTING_RECIPES.filter((r) => r.category === category);
}

export function getOneTimeCrafts(): CraftingRecipe[] {
  return CRAFTING_RECIPES.filter((r) => r.oneTimeCraft);
}

export function getRepeatableCrafts(): CraftingRecipe[] {
  return CRAFTING_RECIPES.filter((r) => !r.oneTimeCraft);
}

/**
 * Calculate how many times a repeatable recipe can be crafted given inventory.
 * Uses base materials for calculation.
 */
export function getMaxCraftable(
  recipe: CraftingRecipe,
  inventory: Record<string, number>
): number {
  if (recipe.oneTimeCraft) return inventory ? 1 : 0;

  let maxCraftable = Infinity;
  for (const mat of recipe.baseMaterials) {
    const owned = inventory[mat.name] || 0;
    const canMake = Math.floor(owned / mat.count);
    maxCraftable = Math.min(maxCraftable, canMake);
  }
  return maxCraftable === Infinity ? 0 : maxCraftable;
}
