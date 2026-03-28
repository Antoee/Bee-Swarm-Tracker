/**
 * QUEST GIVERS CONFIGURATION
 * 
 * All NPCs that give quests in the game.
 * 
 * To add a new quest giver:
 * 1. Add entry to QUEST_GIVER_REGISTRY
 * 2. Add image to /assets/quest_givers/{filename}.png
 */

// Quest giver type
export type QuestGiverType = "bear" | "bee" | "special" | "event";

// Quest giver definition
export interface QuestGiverDefinition {
  id: string;
  name: string;
  type: QuestGiverType;
  location: string;
  description: string;
  requirements?: string; // What's needed to access this quest giver
  totalQuests?: number;
  rewardTypes?: string[]; // Types of rewards given
  /**
   * Path to the PNG image for this quest giver
   * Format: /assets/quest_givers/{filename}.png
   */
  image?: string;
}

// ============================================
// QUEST GIVER REGISTRY - All quest givers
// ============================================
export const QUEST_GIVER_REGISTRY: Record<string, QuestGiverDefinition> = {
  // -------- BEARS --------
  "black_bear": {
    id: "black_bear",
    name: "Black Bear",
    type: "bear",
    location: "Starting Area",
    description: "A friendly black bear who teaches beginners.",
    requirements: "None",
    totalQuests: 215,
    rewardTypes: ["Treats", "Tickets", "Royal Jelly", "Eggs"],
    image: "/assets/quest_givers/Black_Bear.png",
  },
  "brown_bear": {
    id: "brown_bear",
    name: "Brown Bear",
    type: "bear",
    location: "Starting Area",
    description: "A brown bear focused on pollen collection.",
    requirements: "None",
    totalQuests: 400,
    rewardTypes: ["Treats", "Tickets", "Enzymes", "Oil"],
    image: "/assets/quest_givers/Brown_Bear.png",
  },
  "mother_bear": {
    id: "mother_bear",
    name: "Mother Bear",
    type: "bear",
    location: "Near Mushroom Field",
    description: "A caring mother bear with family quests.",
    requirements: "5 Bees",
    totalQuests: 40,
    rewardTypes: ["Star Jelly", "Treats", "Royal Jelly"],
    image: "/assets/quest_givers/Mother_Bear.png",
  },
  "panda_bear": {
    id: "panda_bear",
    name: "Panda Bear",
    type: "bear",
    location: "Bamboo Field",
    description: "A panda bear who loves bamboo.",
    requirements: "10 Bees",
    totalQuests: 125,
    rewardTypes: ["Bamboo", "Treats", "Tickets"],
    image: "/assets/quest_givers/Panda_Bear.png",
  },
  "science_bear": {
    id: "science_bear",
    name: "Science Bear",
    type: "bear",
    location: "Science Area",
    description: "A scientific bear with research quests.",
    requirements: "10 Bees",
    totalQuests: 50,
    rewardTypes: ["Enzymes", "Royal Jelly", "Glitter", "Glue"],
    image: "/assets/quest_givers/Science_Bear.png",
  },
  "polar_bear": {
    id: "polar_bear",
    name: "Polar Bear",
    type: "bear",
    location: "Blue HQ",
    description: "A polar bear with daily quests.",
    requirements: "15 Bees",
    totalQuests: 0, // Daily quests are infinite
    rewardTypes: ["Snowflakes", "Treats", "Enzymes"],
    image: "/assets/quest_givers/Polar_Bear.png",
  },
  "spirit_bear": {
    id: "spirit_bear",
    name: "Spirit Bear",
    type: "bear",
    location: "Near Wind Shrine",
    description: "A mystical spirit bear with Star Journey quests.",
    requirements: "35 Bees, All Spirit Petals",
    totalQuests: 30,
    rewardTypes: ["Star Amulets", "Star Treats", "Spirit Petals"],
    image: "/assets/quest_givers/Spirit_Bear.png",
  },
  "sun_bear": {
    id: "sun_bear",
    name: "Sun Bear",
    type: "bear",
    location: "Event Area",
    description: "A sun bear from traveling events.",
    requirements: "Event Active",
    totalQuests: 20,
    rewardTypes: ["Event Items", "Eggs", "Treats"],
    image: "/assets/quest_givers/Sun_Bear.png",
  },
  "bee_bear": {
    id: "bee_bear",
    name: "Bee Bear",
    type: "bear",
    location: "Beesmas Event Area",
    description: "A festive bear during Beesmas.",
    requirements: "Beesmas Event",
    totalQuests: 30,
    rewardTypes: ["Beesmas Items", "Festive Bee", "Treats"],
    image: "/assets/quest_givers/Bee_Bear.png",
  },
  "gummy_bear": {
    id: "gummy_bear",
    name: "Gummy Bear",
    type: "bear",
    location: "Gummy Lair",
    description: "A gummy bear made of goo.",
    requirements: "Gummy Boots or Key",
    totalQuests: 6,
    rewardTypes: ["Gummy Bee Egg", "Glue", "Gumdrops"],
    image: "/assets/quest_givers/Gummy_Bear.png",
  },
  
  // -------- SPECIAL NPCs --------
  "riley_bee_npc": {
    id: "riley_bee_npc",
    name: "Riley Bee",
    type: "bee",
    location: "Red HQ",
    description: "Leader of the Red Bees.",
    requirements: "15 Bees",
    totalQuests: 150,
    rewardTypes: ["Red Items", "Treats", "Eggs"],
    image: "/assets/quest_givers/Riley_Bee.png",
  },
  "bucko_bee_npc": {
    id: "bucko_bee_npc",
    name: "Bucko Bee",
    type: "bee",
    location: "Blue HQ",
    description: "Leader of the Blue Bees.",
    requirements: "15 Bees",
    totalQuests: 150,
    rewardTypes: ["Blue Items", "Treats", "Eggs"],
    image: "/assets/quest_givers/Bucko_Bee.png",
  },
  "onett": {
    id: "onett",
    name: "Onett",
    type: "special",
    location: "Hidden Area",
    description: "The creator of the game.",
    requirements: "Complete all other quests",
    totalQuests: 10,
    rewardTypes: ["Mythic Eggs", "Star Treats", "Special Items"],
    image: "/assets/quest_givers/Onett.png",
  },
  "stick_bug": {
    id: "stick_bug",
    name: "Stick Bug",
    type: "special",
    location: "Stickbug Challenge",
    description: "A challenging stick bug boss that gives quests.",
    requirements: "Translator",
    totalQuests: 35,
    rewardTypes: ["Stickbug Amulet", "Gumdrops", "Glitter"],
    image: "/assets/quest_givers/Stick_Bug.png",
  },
  "honey_bee_npc": {
    id: "honey_bee_npc",
    name: "Honey Bee",
    type: "bee",
    location: "Honey Bee Gate",
    description: "A legendary bee with special quests.",
    requirements: "Honey Gate Access",
    totalQuests: 10,
    rewardTypes: ["Honey Bee Egg", "Treats", "Honey"],
    image: "/assets/quest_givers/Honey_Bee.png",
  },
  
  // -------- EVENT NPCs --------
  "dapper_bear": {
    id: "dapper_bear",
    name: "Dapper Bear",
    type: "event",
    location: "Dapper Bear's Shop",
    description: "A stylish bear with limited time offers.",
    requirements: "Event Active",
    rewardTypes: ["Beequips", "Limited Items"],
    image: "/assets/quest_givers/Dapper_Bear.png",
  },
};

// Helper functions
export function getQuestGiversByType(type: QuestGiverType): QuestGiverDefinition[] {
  return Object.values(QUEST_GIVER_REGISTRY).filter(q => q.type === type);
}

export function getQuestGiverById(id: string): QuestGiverDefinition | undefined {
  return QUEST_GIVER_REGISTRY[id];
}

export function getBears(): QuestGiverDefinition[] {
  return Object.values(QUEST_GIVER_REGISTRY).filter(q => q.type === "bear");
}
