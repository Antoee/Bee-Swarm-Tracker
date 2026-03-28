/**
 * PLANTERS CONFIGURATION
 * 
 * All planters and their properties.
 * 
 * To add a new planter:
 * 1. Add entry to PLANTER_REGISTRY
 * 2. Add image to /assets/planters/{filename}.png
 */

// Planter nectar type
export type PlanterNectarBonus = "refreshing" | "comforting" | "satisfying" | "motivating" | "invigorating";

// Planter definition
export interface PlanterDefinition {
  id: string;
  name: string;
  description?: string;
  nectarBonus?: PlanterNectarBonus;
  growthTime: number; // Base grow time in hours
  honeyMultiplier: number; // Honey bonus multiplier
  pollenMultiplier: number; // Pollen bonus multiplier
  capacityMultiplier?: number;
  specialBonus?: string;
  obtainedFrom: string;
  /**
   * Path to the PNG image for this planter
   * Format: /assets/planters/{filename}.png
   */
  image?: string;
}

// ============================================
// PLANTER REGISTRY - All planters
// ============================================
export const PLANTER_REGISTRY: Record<string, PlanterDefinition> = {
  // Basic Planters
  "paper_planter": {
    id: "paper_planter",
    name: "Paper Planter",
    description: "A simple paper planter. Very fast but low rewards.",
    growthTime: 1,
    honeyMultiplier: 1,
    pollenMultiplier: 1,
    obtainedFrom: "Shops",
    image: "/assets/planters/Paper_Planter.png",
  },
  "cardboard_planter": {
    id: "cardboard_planter",
    name: "Cardboard Planter",
    description: "A cardboard planter. Quick and cheap.",
    growthTime: 2,
    honeyMultiplier: 1.1,
    pollenMultiplier: 1.1,
    obtainedFrom: "Shops",
    image: "/assets/planters/Cardboard_Planter.png",
  },
  "plastic_planter": {
    id: "plastic_planter",
    name: "Plastic Planter",
    description: "A plastic planter. Decent returns.",
    growthTime: 4,
    honeyMultiplier: 1.25,
    pollenMultiplier: 1.2,
    obtainedFrom: "Shops",
    image: "/assets/planters/Plastic_Planter.png",
  },
  "blue_clay_planter": {
    id: "blue_clay_planter",
    name: "Blue Clay Planter",
    description: "A blue clay planter. Boosts blue pollen.",
    nectarBonus: "refreshing",
    growthTime: 8,
    honeyMultiplier: 1.5,
    pollenMultiplier: 1.5,
    specialBonus: "Blue Pollen +25%",
    obtainedFrom: "Blue HQ",
    image: "/assets/planters/Blue_Clay_Planter.png",
  },
  "red_clay_planter": {
    id: "red_clay_planter",
    name: "Red Clay Planter",
    description: "A red clay planter. Boosts red pollen.",
    nectarBonus: "motivating",
    growthTime: 8,
    honeyMultiplier: 1.5,
    pollenMultiplier: 1.5,
    specialBonus: "Red Pollen +25%",
    obtainedFrom: "Red HQ",
    image: "/assets/planters/Red_Clay_Planter.png",
  },
  "candy_planter": {
    id: "candy_planter",
    name: "Candy Planter",
    description: "A sweet candy planter.",
    growthTime: 6,
    honeyMultiplier: 1.5,
    pollenMultiplier: 1.4,
    obtainedFrom: "Bee Bear's Catalog",
    image: "/assets/planters/Candy_Planter.png",
  },
  "tacky_planter": {
    id: "tacky_planter",
    name: "Tacky Planter",
    description: "A tacky planter. Boosts goo.",
    growthTime: 8,
    honeyMultiplier: 1.5,
    pollenMultiplier: 1.5,
    specialBonus: "Goo +50%",
    obtainedFrom: "Crafting",
    image: "/assets/planters/Tacky_Planter.png",
  },
  "pesticide_planter": {
    id: "pesticide_planter",
    name: "Pesticide Planter",
    description: "A pesticide planter. Anti-pest bonus.",
    growthTime: 8,
    honeyMultiplier: 1.5,
    pollenMultiplier: 1.5,
    specialBonus: "Bug Run Cooldown -15%",
    obtainedFrom: "Crafting",
    image: "/assets/planters/Pesticide_Planter.png",
  },
  "heat_treated_planter": {
    id: "heat_treated_planter",
    name: "Heat-Treated Planter",
    description: "A heat-treated planter. Fire resistance.",
    nectarBonus: "motivating",
    growthTime: 12,
    honeyMultiplier: 1.75,
    pollenMultiplier: 1.75,
    obtainedFrom: "Crafting",
    image: "/assets/planters/Heat-Treated_Planter.png",
  },
  "hydroponic_planter": {
    id: "hydroponic_planter",
    name: "Hydroponic Planter",
    description: "An advanced hydroponic planter.",
    nectarBonus: "refreshing",
    growthTime: 12,
    honeyMultiplier: 1.75,
    pollenMultiplier: 1.75,
    obtainedFrom: "Crafting",
    image: "/assets/planters/Hydroponic_Planter.png",
  },
  "petal_planter": {
    id: "petal_planter",
    name: "Petal Planter",
    description: "A beautiful petal planter.",
    nectarBonus: "comforting",
    growthTime: 16,
    honeyMultiplier: 2,
    pollenMultiplier: 2,
    obtainedFrom: "Spirit Bear Quest",
    image: "/assets/planters/Petal_Planter.png",
  },
  "the_planter_of_plenty": {
    id: "the_planter_of_plenty",
    name: "The Planter of Plenty",
    description: "A legendary planter with bountiful rewards.",
    growthTime: 24,
    honeyMultiplier: 3,
    pollenMultiplier: 3,
    obtainedFrom: "Spirit Bear Quest",
    image: "/assets/planters/The_Planter_of_Plenty.png",
  },
  "festive_planter": {
    id: "festive_planter",
    name: "Festive Planter",
    description: "A festive holiday planter.",
    growthTime: 12,
    honeyMultiplier: 2,
    pollenMultiplier: 2,
    specialBonus: "Festive Gift chance",
    obtainedFrom: "Beesmas Event",
    image: "/assets/planters/Festive_Planter.png",
  },
  "ticket_planter": {
    id: "ticket_planter",
    name: "Ticket Planter",
    description: "A planter that grows tickets.",
    growthTime: 8,
    honeyMultiplier: 1,
    pollenMultiplier: 1,
    specialBonus: "Ticket drops",
    obtainedFrom: "Ticket Shop",
    image: "/assets/planters/Ticket_Planter.png",
  },
};

// Helper functions
export function getPlantersByNectar(nectar: PlanterNectarBonus): PlanterDefinition[] {
  return Object.values(PLANTER_REGISTRY).filter(p => p.nectarBonus === nectar);
}

export function getPlanterById(id: string): PlanterDefinition | undefined {
  return PLANTER_REGISTRY[id];
}
