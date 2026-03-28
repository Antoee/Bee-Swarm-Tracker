/**
 * ABILITY TOKENS CONFIGURATION
 * 
 * Ability tokens are spawned by bees and grant various effects.
 * 
 * To add a new ability token:
 * 1. Add entry to ABILITY_TOKEN_REGISTRY
 * 2. Add image to /assets/Ability_Tokens/{filename}.png
 */

// Token type (color-based)
export type TokenType = "red" | "blue" | "white" | "special";

// Ability token definition
export interface AbilityTokenDefinition {
  id: string;
  name: string;
  type: TokenType;
  description: string;
  effect: string;
  duration?: number; // seconds, if applicable
  stackable?: boolean;
  maxStacks?: number;
  spawnedBy: string[]; // Which bees spawn this token
  /**
   * Path to the PNG image for this token
   * Format: /assets/Ability_Tokens/{filename}.png
   */
  image?: string;
}

// ============================================
// ABILITY TOKEN REGISTRY - All ability tokens
// ============================================
export const ABILITY_TOKEN_REGISTRY: Record<string, AbilityTokenDefinition> = {
  // -------- RED TOKENS --------
  "red_boost": {
    id: "red_boost",
    name: "Red Boost",
    type: "red",
    description: "Boosts red pollen collection.",
    effect: "+100% Red Pollen for 15s",
    duration: 15,
    stackable: true,
    maxStacks: 10,
    spawnedBy: ["Riley Bee", "Rad Bee", "Fire Bee", "Demon Bee", "Spicy Bee"],
    image: "/assets/Ability_Tokens/Red_Boost.png",
  },
  "rage": {
    id: "rage",
    name: "Rage",
    type: "red",
    description: "Increases bee attack damage.",
    effect: "+1 Bee Attack per stack",
    duration: 30,
    stackable: true,
    maxStacks: 100,
    spawnedBy: ["Rage Bee", "Spicy Bee", "Lion Bee", "Vicious Bee"],
    image: "/assets/Ability_Tokens/Rage.png",
  },
  "red_bomb": {
    id: "red_bomb",
    name: "Red Bomb",
    type: "red",
    description: "Collects red pollen in an area.",
    effect: "Instant red pollen collection",
    spawnedBy: ["Fire Bee", "Demon Bee", "Riley Bee"],
    image: "/assets/Ability_Tokens/Red_Bomb.png",
  },
  "flame": {
    id: "flame",
    name: "Flame",
    type: "red",
    description: "Creates fire that damages mobs.",
    effect: "Area damage over time",
    duration: 10,
    spawnedBy: ["Fire Bee", "Demon Bee", "Spicy Bee"],
    image: "/assets/Ability_Tokens/Flame.png",
  },
  
  // -------- BLUE TOKENS --------
  "blue_boost": {
    id: "blue_boost",
    name: "Blue Boost",
    type: "blue",
    description: "Boosts blue pollen collection.",
    effect: "+100% Blue Pollen for 15s",
    duration: 15,
    stackable: true,
    maxStacks: 10,
    spawnedBy: ["Bucko Bee", "Cool Bee", "Frosty Bee", "Bubble Bee", "Tadpole Bee"],
    image: "/assets/Ability_Tokens/Blue_Boost.png",
  },
  "blue_bomb": {
    id: "blue_bomb",
    name: "Blue Bomb",
    type: "blue",
    description: "Collects blue pollen in an area.",
    effect: "Instant blue pollen collection",
    spawnedBy: ["Frosty Bee", "Bubble Bee", "Bucko Bee"],
    image: "/assets/Ability_Tokens/Blue_Bomb.png",
  },
  "bubble": {
    id: "bubble",
    name: "Bubble",
    type: "blue",
    description: "Creates bubbles that collect pollen.",
    effect: "Floating pollen collectors",
    spawnedBy: ["Bubble Bee", "Tadpole Bee"],
    image: "/assets/Ability_Tokens/Bubble.png",
  },
  "fuzz_bomb": {
    id: "fuzz_bomb",
    name: "Fuzz Bomb",
    type: "blue",
    description: "Creates fuzzy explosion.",
    effect: "Large area pollen collection",
    spawnedBy: ["Fuzzy Bee"],
    image: "/assets/Ability_Tokens/Fuzz_Bomb.png",
  },
  
  // -------- WHITE TOKENS --------
  "haste": {
    id: "haste",
    name: "Haste",
    type: "white",
    description: "Increases movement speed.",
    effect: "+10% Movespeed per stack",
    duration: 20,
    stackable: true,
    maxStacks: 100,
    spawnedBy: ["Hasty Bee", "Ninja Bee", "Photon Bee", "Vector Bee"],
    image: "/assets/Ability_Tokens/Haste.png",
  },
  "focus": {
    id: "focus",
    name: "Focus",
    type: "white",
    description: "Increases critical chance.",
    effect: "+3% Critical Chance per stack",
    duration: 20,
    stackable: true,
    maxStacks: 50,
    spawnedBy: ["Looker Bee", "Precise Bee", "Commander Bee"],
    image: "/assets/Ability_Tokens/Focus.png",
  },
  "token_link": {
    id: "token_link",
    name: "Token Link",
    type: "white",
    description: "Links tokens together for bonus.",
    effect: "Collect all linked tokens at once",
    spawnedBy: ["Vector Bee"],
    image: "/assets/Ability_Tokens/Token_Link.png",
  },
  "melody": {
    id: "melody",
    name: "Melody",
    type: "white",
    description: "Musical notes that boost abilities.",
    effect: "+50% Bee Ability Rate for 30s",
    duration: 30,
    spawnedBy: ["Music Bee"],
    image: "/assets/Ability_Tokens/Melody.png",
  },
  "bomb": {
    id: "bomb",
    name: "Bomb",
    type: "white",
    description: "Standard bomb token.",
    effect: "Area pollen collection",
    spawnedBy: ["Bomber Bee", "Demo Bee"],
    image: "/assets/Ability_Tokens/Bomb.png",
  },
  
  // -------- SPECIAL TOKENS --------
  "inspire": {
    id: "inspire",
    name: "Inspire",
    type: "special",
    description: "Inspires nearby bees.",
    effect: "+1 Inspire stack (bee ability multiplier)",
    duration: 60,
    stackable: true,
    maxStacks: 25,
    spawnedBy: ["Commander Bee", "Music Bee"],
    image: "/assets/Ability_Tokens/Inspire.png",
  },
  "mark": {
    id: "mark",
    name: "Mark",
    type: "special",
    description: "Marks a flower for bonus pollen.",
    effect: "+100% Pollen from marked flower",
    duration: 8,
    spawnedBy: ["All bees can mark"],
    image: "/assets/Ability_Tokens/Mark.png",
  },
  "honey_gift": {
    id: "honey_gift",
    name: "Honey Gift",
    type: "special",
    description: "Grants instant honey.",
    effect: "Instant honey based on bee level",
    spawnedBy: ["Honey Bee", "Festive Bee", "Tabby Bee"],
    image: "/assets/Ability_Tokens/Honey_Gift.png",
  },
  "inferno": {
    id: "inferno",
    name: "Inferno",
    type: "special",
    description: "Powerful fire attack.",
    effect: "Extreme damage + red pollen",
    duration: 5,
    spawnedBy: ["Spicy Bee"],
    image: "/assets/Ability_Tokens/Inferno.png",
  },
  "gummy_blob": {
    id: "gummy_blob",
    name: "Gummy Blob",
    type: "special",
    description: "Creates sticky goo.",
    effect: "+100% Goo and Honey",
    spawnedBy: ["Gummy Bee"],
    image: "/assets/Ability_Tokens/Gummy_Blob.png",
  },
  "triangulate": {
    id: "triangulate",
    name: "Triangulate",
    type: "special",
    description: "Forms triangles for bonus.",
    effect: "Massive pollen in triangle area",
    spawnedBy: ["Vector Bee"],
    image: "/assets/Ability_Tokens/Triangulate.png",
  },
};

// Token type colors
export const TOKEN_TYPE_COLORS: Record<TokenType, string> = {
  red: "#ff4444",
  blue: "#4444ff",
  white: "#ffffff",
  special: "#ffd700",
};

// Helper functions
export function getTokensByType(type: TokenType): AbilityTokenDefinition[] {
  return Object.values(ABILITY_TOKEN_REGISTRY).filter(t => t.type === type);
}

export function getTokensByBee(beeName: string): AbilityTokenDefinition[] {
  return Object.values(ABILITY_TOKEN_REGISTRY).filter(t => 
    t.spawnedBy.some(b => b.toLowerCase().includes(beeName.toLowerCase()))
  );
}

export function getTokenById(id: string): AbilityTokenDefinition | undefined {
  return ABILITY_TOKEN_REGISTRY[id];
}
