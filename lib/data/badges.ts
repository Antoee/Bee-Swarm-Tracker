/**
 * BADGES CONFIGURATION
 * 
 * Badges are achievements/milestones that players can earn.
 * Each badge has tiers (Cadet, Hotshot, Ace, Master, Grandmaster).
 * 
 * To add a new badge:
 * 1. Add entry to BADGE_REGISTRY
 * 2. Add image to /assets/Badges/{BadgeName}_{Tier}.png
 */

// Badge tier
export type BadgeTier = "cadet" | "hotshot" | "ace" | "master" | "grandmaster";

// Badge category
export type BadgeCategory = 
  | "Collection"
  | "Combat"
  | "Discovery"
  | "Bees"
  | "Quests"
  | "Special";

// Badge tier requirement
export interface BadgeTierRequirement {
  tier: BadgeTier;
  requirement: number;
  reward?: string;
}

// Badge definition
export interface BadgeDefinition {
  id: string;
  name: string;
  category: BadgeCategory;
  description: string;
  statTracked: string; // What stat this badge tracks
  tiers: BadgeTierRequirement[];
  /**
   * Path to the PNG image for this badge
   * Format: /assets/Badges/{BadgeName}_{Tier}.png
   * Example: /assets/Badges/Honey_Grandmaster.png
   */
  image?: string;
}

// ============================================
// BADGE REGISTRY - All badges
// ============================================
export const BADGE_REGISTRY: Record<string, BadgeDefinition> = {
  // -------- COLLECTION BADGES --------
  "honey_badge": {
    id: "honey_badge",
    name: "Honey Badge",
    category: "Collection",
    description: "Earn honey to increase this badge tier.",
    statTracked: "Total Honey Earned",
    tiers: [
      { tier: "cadet", requirement: 1000000 },
      { tier: "hotshot", requirement: 100000000 },
      { tier: "ace", requirement: 10000000000 },
      { tier: "master", requirement: 1000000000000 },
      { tier: "grandmaster", requirement: 100000000000000 },
    ],
    image: "/assets/Badges/Honey_Badge.png",
  },
  "pollen_badge": {
    id: "pollen_badge",
    name: "Pollen Badge",
    category: "Collection",
    description: "Collect pollen to increase this badge tier.",
    statTracked: "Total Pollen Collected",
    tiers: [
      { tier: "cadet", requirement: 100000 },
      { tier: "hotshot", requirement: 10000000 },
      { tier: "ace", requirement: 1000000000 },
      { tier: "master", requirement: 100000000000 },
      { tier: "grandmaster", requirement: 10000000000000 },
    ],
    image: "/assets/Badges/Pollen_Badge.png",
  },
  "goo_badge": {
    id: "goo_badge",
    name: "Goo Badge",
    category: "Collection",
    description: "Collect goo to increase this badge tier.",
    statTracked: "Total Goo Collected",
    tiers: [
      { tier: "cadet", requirement: 10000 },
      { tier: "hotshot", requirement: 1000000 },
      { tier: "ace", requirement: 100000000 },
      { tier: "master", requirement: 10000000000 },
      { tier: "grandmaster", requirement: 1000000000000 },
    ],
    image: "/assets/Badges/Goo_Badge.png",
  },
  
  // -------- COMBAT BADGES --------
  "battle_badge": {
    id: "battle_badge",
    name: "Battle Badge",
    category: "Combat",
    description: "Defeat mobs to increase this badge tier.",
    statTracked: "Total Mobs Defeated",
    tiers: [
      { tier: "cadet", requirement: 100 },
      { tier: "hotshot", requirement: 1000 },
      { tier: "ace", requirement: 10000 },
      { tier: "master", requirement: 100000 },
      { tier: "grandmaster", requirement: 1000000 },
    ],
    image: "/assets/Badges/Battle_Badge.png",
  },
  "boss_badge": {
    id: "boss_badge",
    name: "Boss Badge",
    category: "Combat",
    description: "Defeat bosses to increase this badge tier.",
    statTracked: "Total Bosses Defeated",
    tiers: [
      { tier: "cadet", requirement: 10 },
      { tier: "hotshot", requirement: 50 },
      { tier: "ace", requirement: 200 },
      { tier: "master", requirement: 1000 },
      { tier: "grandmaster", requirement: 5000 },
    ],
    image: "/assets/Badges/Boss_Badge.png",
  },
  
  // -------- DISCOVERY BADGES --------
  "sunflower_badge": {
    id: "sunflower_badge",
    name: "Sunflower Badge",
    category: "Discovery",
    description: "Collect pollen from Sunflower Field.",
    statTracked: "Sunflower Field Pollen",
    tiers: [
      { tier: "cadet", requirement: 10000 },
      { tier: "hotshot", requirement: 1000000 },
      { tier: "ace", requirement: 100000000 },
      { tier: "master", requirement: 10000000000 },
      { tier: "grandmaster", requirement: 1000000000000 },
    ],
    image: "/assets/Badges/Sunflower_Badge.png",
  },
  "clover_badge": {
    id: "clover_badge",
    name: "Clover Badge",
    category: "Discovery",
    description: "Collect pollen from Clover Field.",
    statTracked: "Clover Field Pollen",
    tiers: [
      { tier: "cadet", requirement: 10000 },
      { tier: "hotshot", requirement: 1000000 },
      { tier: "ace", requirement: 100000000 },
      { tier: "master", requirement: 10000000000 },
      { tier: "grandmaster", requirement: 1000000000000 },
    ],
    image: "/assets/Badges/Clover_Badge.png",
  },
  
  // -------- BEE BADGES --------
  "gifted_badge": {
    id: "gifted_badge",
    name: "Gifted Badge",
    category: "Bees",
    description: "Discover gifted bees.",
    statTracked: "Gifted Bee Types",
    tiers: [
      { tier: "cadet", requirement: 5 },
      { tier: "hotshot", requirement: 15 },
      { tier: "ace", requirement: 30 },
      { tier: "master", requirement: 40 },
      { tier: "grandmaster", requirement: 50 },
    ],
    image: "/assets/Badges/Gifted_Badge.png",
  },
  "mythic_badge": {
    id: "mythic_badge",
    name: "Mythic Badge",
    category: "Bees",
    description: "Discover mythic bees.",
    statTracked: "Mythic Bees Owned",
    tiers: [
      { tier: "cadet", requirement: 1 },
      { tier: "hotshot", requirement: 3 },
      { tier: "ace", requirement: 5 },
      { tier: "master", requirement: 7 },
      { tier: "grandmaster", requirement: 10 },
    ],
    image: "/assets/Badges/Mythic_Badge.png",
  },
  
  // -------- QUEST BADGES --------
  "quest_badge": {
    id: "quest_badge",
    name: "Quest Badge",
    category: "Quests",
    description: "Complete quests to increase this badge tier.",
    statTracked: "Total Quests Completed",
    tiers: [
      { tier: "cadet", requirement: 25 },
      { tier: "hotshot", requirement: 100 },
      { tier: "ace", requirement: 500 },
      { tier: "master", requirement: 2000 },
      { tier: "grandmaster", requirement: 10000 },
    ],
    image: "/assets/Badges/Quest_Badge.png",
  },
};

// Badge tier colors
export const BADGE_TIER_COLORS: Record<BadgeTier, string> = {
  cadet: "#808080",     // Gray
  hotshot: "#00bfff",   // Light blue
  ace: "#ffd700",       // Gold
  master: "#ff4500",    // Orange red
  grandmaster: "#9400d3", // Purple
};

// Helper functions
export function getBadgesByCategory(category: BadgeCategory): BadgeDefinition[] {
  return Object.values(BADGE_REGISTRY).filter(b => b.category === category);
}

export function getBadgeTier(badge: BadgeDefinition, value: number): BadgeTier | null {
  const sortedTiers = [...badge.tiers].sort((a, b) => b.requirement - a.requirement);
  for (const tier of sortedTiers) {
    if (value >= tier.requirement) {
      return tier.tier;
    }
  }
  return null;
}

export function getNextBadgeTier(badge: BadgeDefinition, currentValue: number): BadgeTierRequirement | null {
  const sortedTiers = [...badge.tiers].sort((a, b) => a.requirement - b.requirement);
  for (const tier of sortedTiers) {
    if (currentValue < tier.requirement) {
      return tier;
    }
  }
  return null;
}
