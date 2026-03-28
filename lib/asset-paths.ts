// Asset path lookup utilities for Bee Swarm Simulator game images

// ─── Equipment ──────────────────────────────────────────────────────────────

const EQUIPMENT_OVERRIDES: Record<string, string> = {
  // Masks
  "Beekeeper's Mask": "/assets/Accessories/Hats/Beekeeper%27s_Mask.png",
  "B.B.M. Mask": "/assets/Accessories/Hats/BBMThumb.png",
  "Mondo B.B.M.": "/assets/Accessories/Hats/MONDOB.B.M.M.png",
  "Mondo B.B.M. Mask": "/assets/Accessories/Hats/MONDOB.B.M.M.png",
  // Belts
  "Belt Pocket": "/assets/Accessories/Belts/Belt_Pocket-0.png",
  "Honeycomb Belt": "/assets/Accessories/Belts/Image-2.png",
  "Mondo Belt Bag": "/assets/Accessories/Belts/Mondo_Belt_Bag.PNG.png",
  // Guards
  "Cobalt Guard": "/assets/Accessories/Guards/Cobaltguard.PNG.png",
  "Crimson Guard": "/assets/Accessories/Guards/Crimsonguard.PNG.png",
  "Looker Guard": "/assets/Accessories/Guards/Looker_Guard-0.png",
  // Boots
  "Beekeeper's Boots": "/assets/Accessories/Boots/Beekeeper%27s_Boots.png",
  "Coconut Clogs": "/assets/Accessories/Boots/CoconutClogsShop.png",
  // Bags
  "Coconut Canister": "/assets/Accessories/Bags/Coconut_Canister.png",
  "Porcelain Port-O-Hive": "/assets/Accessories/Bags/Porcelain_O_Hive.png",
  "Port-O-Hive": "/assets/Accessories/Bags/Port-O-Hive.png",
  "Blue Port-O-Hive": "/assets/Accessories/Bags/Blue_Port-O-Hive.png",
  "Red Port-O-Hive": "/assets/Accessories/Bags/Red_Port-O-Hive.png",
  "Mega-Jug": "/assets/Accessories/Bags/Mega-Jug.png",
  "Elite Barrel": "/assets/Accessories/Bags/Elite_Barrel.png",
  // Tools
  "Electro-Magnet": "/assets/tools/Pollen Collectors/Electro-Magnet.png",
  "Sticker-Seeker": "/assets/tools/Pollen Collectors/Sticker-Seeker.png",
  "Gummyballer": "/assets/tools/Pollen Collectors/Gummyballer.png",
  // Gliders
  "Glider": "/assets/tools/Gliders/Glider.png",
  "Parachute": "/assets/tools/Gliders/Parachute.png",
};

const SLOT_TO_DIR: Record<string, string> = {
  mask: "Accessories/Hats",
  belt: "Accessories/Belts",
  leftGuard: "Accessories/Guards",
  rightGuard: "Accessories/Guards",
  boots: "Accessories/Boots",
  bag: "Accessories/Bags",
  tool: "tools/Pollen Collectors",
  glider: "tools/Gliders",
};

export function getEquipmentAsset(slot: string, itemName: string): string | null {
  if (!itemName) return null;
  if (EQUIPMENT_OVERRIDES[itemName]) return EQUIPMENT_OVERRIDES[itemName];

  const dir = SLOT_TO_DIR[slot];
  if (!dir) return null;

  const fileName = itemName.replace(/\s+/g, "_").replace(/'/g, "%27");
  return `/assets/${dir}/${fileName}.png`;
}

// ─── Amulets ────────────────────────────────────────────────────────────────

const AMULET_TYPE_ASSETS: Record<string, string> = {
  star: "/assets/Accessories/Amulets/Gold_star.png",
  supreme_star: "/assets/Accessories/Amulets/Supremeicon.png",
  moon: "/assets/Accessories/Amulets/Moon_Amulet.png",
  ant: "/assets/Accessories/Amulets/Gold_Ant_Amulet.png",
  cog: "/assets/Accessories/Amulets/GoldCogAmulet.png",
  king_beetle: "/assets/Accessories/Amulets/King_Beetle_Amulet.png",
  shell: "/assets/Accessories/Amulets/GoldShell.png",
  stickbug: "/assets/Accessories/Amulets/GoldStick.png",
  stick_bug: "/assets/Accessories/Amulets/GoldStick.png",
};

export function getAmuletAsset(amuletType: string): string | null {
  return AMULET_TYPE_ASSETS[amuletType] || null;
}

// ─── Badges ─────────────────────────────────────────────────────────────────

const BADGE_TIERS = ["Cadet", "Hotshot", "Ace", "Master", "Grandmaster"] as const;

// Map from badge data name → { folder, filePrefix }
const BADGE_MAP: Record<string, { folder: string; prefix: string }> = {
  "Ability": { folder: "Ability", prefix: "Ability" },
  "Bamboo": { folder: "Bamboo", prefix: "Bamboo" },
  "Bamboo Field": { folder: "Bamboo", prefix: "Bamboo" },
  "Battle": { folder: "Battle", prefix: "Battle-Points" },
  "Battle Points": { folder: "Battle", prefix: "Battle-Points" },
  "Blue Flower": { folder: "Blue-Flower", prefix: "Blue-Flower" },
  "Blue Flower Field": { folder: "Blue-Flower", prefix: "Blue-Flower" },
  "Cactus": { folder: "Cactus", prefix: "Cactus" },
  "Cactus Field": { folder: "Cactus", prefix: "Cactus" },
  "Clover": { folder: "Clover", prefix: "Clover" },
  "Clover Field": { folder: "Clover", prefix: "Clover" },
  "Coconut": { folder: "Coconut", prefix: "Coconut" },
  "Coconut Field": { folder: "Coconut", prefix: "Coconut" },
  "Dandelion": { folder: "Dandelion", prefix: "Dandelion" },
  "Dandelion Field": { folder: "Dandelion", prefix: "Dandelion" },
  "Goo": { folder: "Goo", prefix: "Goo" },
  "Hive Hub": { folder: "Hive-Hub", prefix: "Hub" },
  "Hub": { folder: "Hive-Hub", prefix: "Hub" },
  "Honey": { folder: "Honey", prefix: "Honey" },
  "Mountain Top": { folder: "Mountain-Top", prefix: "Mountain-Top" },
  "Mountain Top Field": { folder: "Mountain-Top", prefix: "Mountain-Top" },
  "Mushroom": { folder: "Mushroom", prefix: "Mushroom" },
  "Mushroom Field": { folder: "Mushroom", prefix: "Mushroom" },
  "Pepper": { folder: "Pepper", prefix: "Pepper" },
  "Pepper Patch": { folder: "Pepper", prefix: "Pepper" },
  "Pine Tree": { folder: "Pine-Tree", prefix: "Pine-Tree" },
  "Pine Tree Forest": { folder: "Pine-Tree", prefix: "Pine-Tree" },
  "Pineapple": { folder: "Pineapple", prefix: "Pineapple" },
  "Pineapple Patch": { folder: "Pineapple", prefix: "Pineapple" },
  "Playtime": { folder: "Playtime", prefix: "Playtime" },
  "Pumpkin": { folder: "Pumpkin", prefix: "Pumpkin" },
  "Pumpkin Patch": { folder: "Pumpkin", prefix: "Pumpkin" },
  "Quest": { folder: "Quest", prefix: "Quest" },
  "Rose": { folder: "Rose", prefix: "Rose" },
  "Rose Field": { folder: "Rose", prefix: "Rose" },
  "Spider": { folder: "Spider", prefix: "Spider" },
  "Spider Field": { folder: "Spider", prefix: "Spider" },
  "Sticker Stack": { folder: "Sticker-Stack", prefix: "Stack" },
  "Stack": { folder: "Sticker-Stack", prefix: "Stack" },
  "Strawberry": { folder: "Strawberry", prefix: "Strawberry" },
  "Strawberry Field": { folder: "Strawberry", prefix: "Strawberry" },
  "Stump": { folder: "Stump", prefix: "Stump" },
  "Stump Field": { folder: "Stump", prefix: "Stump" },
  "Sunflower": { folder: "Sunflower", prefix: "Sunflower" },
  "Sunflower Field": { folder: "Sunflower", prefix: "Sunflower" },
};

// Special filename overrides for inconsistent naming
const BADGE_FILE_OVERRIDES: Record<string, string> = {
  "Honey_Maseter": "Honey_Maseter", // typo in actual file
  "Pine-tree_Grandmaster": "Pine-tree_Grandmaster", // lowercase 't'
  "Strawberry_Grandmaster_Badge": "Strawberry_Grandmaster_Badge", // extra suffix
};

export function getBadgeAsset(badgeName: string, level: number): string | null {
  const safeLevel = Math.max(1, Math.min(5, level));
  const tier = BADGE_TIERS[safeLevel - 1];

  // Try direct match, then try stripping " Badge" suffix, then try key variations
  const entry =
    BADGE_MAP[badgeName] ||
    BADGE_MAP[badgeName.replace(/ Badge$/, "")] ||
    BADGE_MAP[badgeName.replace(/ Field$/, "")] ||
    BADGE_MAP[badgeName.replace(/ Patch$/, "")] ||
    BADGE_MAP[badgeName.replace(/ Forest$/, "")];

  if (!entry) return null;

  // Handle known file naming inconsistencies
  let fileName = `${entry.prefix}_${tier}`;
  if (entry.prefix === "Honey" && tier === "Master") {
    fileName = "Honey_Maseter"; // typo in actual file
  }
  if (entry.prefix === "Pine-Tree" && tier === "Grandmaster") {
    fileName = "Pine-tree_Grandmaster"; // lowercase 't'
  }
  if (entry.prefix === "Strawberry" && tier === "Grandmaster") {
    fileName = "Strawberry_Grandmaster_Badge"; // extra suffix
  }

  return `/assets/Badges/${entry.folder}/${fileName}.png`;
}

export function getBadgeTierName(level: number): string {
  const safeLevel = Math.max(1, Math.min(5, level));
  return BADGE_TIERS[safeLevel - 1];
}

// ─── Planters ───────────────────────────────────────────────────────────────

const PLANTER_OVERRIDES: Record<string, string> = {
  "The Planter Of Plenty": "/assets/planters/The_Planter_Of_Plenty.png",
  "Planter Of Plenty": "/assets/planters/The_Planter_Of_Plenty.png",
};

export function getPlanterAsset(planterName: string): string | null {
  if (!planterName) return null;
  if (PLANTER_OVERRIDES[planterName]) return PLANTER_OVERRIDES[planterName];

  // Planter files use lowercase_snake_case
  const fileName = planterName.toLowerCase().replace(/\s+/g, "_");
  return `/assets/planters/${fileName}.png`;
}

// ─── Quest Givers ───────────────────────────────────────────────────────────

const QUEST_GIVER_ASSETS: Record<string, string> = {
  "Black Bear": "/assets/quest_givers/Black-Bear.png",
  "Brown Bear": "/assets/quest_givers/Brown-Bear.png",
  "Mother Bear": "/assets/quest_givers/Mother-Bear.png",
  "Panda Bear": "/assets/quest_givers/Panda-Bear.png",
  "Science Bear": "/assets/quest_givers/Science-Bear.png",
  "Polar Bear": "/assets/quest_givers/Polar-Bear.png",
  "Spirit Bear": "/assets/quest_givers/Spirit-Bear.png",
  "Bee Bear": "/assets/quest_givers/Bee-Bear.png",
  "Dapper Bear": "/assets/quest_givers/Dapperbearface.png",
  "Robo Bear": "/assets/quest_givers/RoboBearFace.png",
  "Sun Bear": "/assets/quest_givers/Sun-Bear.png",
  "Gummy Bear": "/assets/quest_givers/Gummy-Bear.png",
  "Noob Bear": "/assets/quest_givers/Noob-Bear.png",
  "Pro Bear": "/assets/quest_givers/Pro-Bear.png",
  "Top Bear": "/assets/quest_givers/Top-Bear.png",
  "Onett": "/assets/quest_givers/Onett.png",
  "Honey Bee": "/assets/quest_givers/Top-Bear.png", // fallback
};

export function getQuestGiverAsset(giverName: string): string | null {
  return QUEST_GIVER_ASSETS[giverName] || null;
}

// ─── Bee Faces ──────────────────────────────────────────────────────────────

export function getBeeFaceAsset(beeName: string): string | null {
  if (!beeName) return null;
  // Bee faces are lowercase: "Tabby Bee" → "tabby.png"
  const baseName = beeName.replace(/\s*Bee\s*$/i, "").trim().toLowerCase();
  if (!baseName) return null;
  return `/assets/bee_faces/${baseName}.png`;
}

// ─── Buff Icons ─────────────────────────────────────────────────────────────

const BUFF_ICON_MAP: Record<string, string> = {
  "Blue Boost": "/assets/Ability_Tokens/Blue Boost Icon.png",
  "White Boost": "/assets/Ability_Tokens/White Boost Icon.png",
  "Red Boost": "/assets/Ability_Tokens/Red Boost Icon.png",
  "Haste": "/assets/Ability_Tokens/Haste.png",
  "Focus": "/assets/Ability_Tokens/Focus Icon.png",
  "Bomb Combo": "/assets/Ability_Tokens/Bomb Combo Icon.png",
  "Balloon Aura": "/assets/Ability_Tokens/Balloon Aura Icon.png",
  "Inspire": "/assets/Ability_Tokens/Inspire Icon.png",
  "Pollen Mark": "/assets/Ability_Tokens/Pollen Mark Icon.png",
  "Honey Mark": "/assets/Ability_Tokens/Honey Mark Icon.png",
  "Festive Mark": "/assets/Ability_Tokens/Festive Mark Icon.png",
  "Scorching Star": "/assets/Ability_Tokens/Scorching Star Aura Icon.png",
  "Melody": "/assets/Ability_Tokens/Melody.png",
  "Bear Morph": "/assets/Ability_Tokens/Bear Morph.png",
  "Baby Love": "/assets/Ability_Tokens/Baby Love Icon.png",
  "Jelly Bean Sharing": "/assets/Ability_Tokens/Jelly Bean Sharing Bonus Icon.png",
  "Guiding Star Aura": "/assets/Ability_Tokens/Guiding Star Aura Icon.png",
  "Reindeer Guidance": "/assets/Ability_Tokens/Reindeer Guidance.png",
  // Stack buffs
  "Wealth Clock": "/assets/Ability_Tokens/Wealth Clock Icon.png",
  "Balloon Blessing": "/assets/Ability_Tokens/Balloon Blessing Icon.png",
  "Tide Power": "/assets/Ability_Tokens/Tide Power Icon.png",
  "Bubble Bloat": "/assets/Ability_Tokens/Bubble Bloat Icon.png",
  "Mondo Chick Blessing": "/assets/Ability_Tokens/Mondo Chick Blessing.png",
};

export function getBuffIconAsset(buffName: string): string | null {
  return BUFF_ICON_MAP[buffName] || null;
}

// ─── Nectar Icons ───────────────────────────────────────────────────────────

const NECTAR_ICON_MAP: Record<string, string> = {
  comforting: "/assets/Ability_Tokens/ComfortingNectarIcon.png",
  motivating: "/assets/Ability_Tokens/MotivatingNectarIcon.png",
  satisfying: "/assets/Ability_Tokens/SatisfyingNectarIcon.png",
  refreshing: "/assets/Ability_Tokens/RefreshingNectarIcon.png",
  invigorating: "/assets/Ability_Tokens/InvigoratingNectarIcon.png",
};

export function getNectarIconAsset(nectarType: string): string | null {
  return NECTAR_ICON_MAP[nectarType.toLowerCase()] || null;
}

// ─── Item Icons ──────────────────────────────────────────────────────────────

const ITEM_ICON_MAP: Record<string, string> = {
  // Crafting Materials
  "Blue Extract": "/assets/items/Regular/Crafting Materials/Blue_Extract.png",
  "Red Extract": "/assets/items/Regular/Crafting Materials/Red_Extract.png",
  "Enzymes": "/assets/items/Regular/Crafting Materials/Enzymes.png",
  "Oil": "/assets/items/Regular/Crafting Materials/Oil.png",
  "Glue": "/assets/items/Regular/Crafting Materials/Glue.png",
  "Glitter": "/assets/items/Regular/Crafting Materials/Glitter.png",
  "Tropical Drink": "/assets/items/Regular/Crafting Materials/Tropical_Drink.png",
  "Super Smoothie": "/assets/items/Regular/Crafting Materials/Super_Smoothie.png",
  "Purple Potion": "/assets/items/Regular/Crafting Materials/Purple_Potion.png",
  // Treats
  "Treat": "/assets/items/Regular/Treats/Treat.png",
  "Blueberry": "/assets/items/Regular/Treats/Blueberry.png",
  "Strawberry": "/assets/items/Regular/Treats/Strawberry.png",
  "Pineapple": "/assets/items/Regular/Treats/Pineapple.png",
  "Sunflower Seed": "/assets/items/Regular/Treats/Sunflower_Seed.png",
  "Moon Charm": "/assets/items/Regular/Treats/Moon_Charm.png",
  "Bitterberry": "/assets/items/Regular/Treats/Bitterberry.png",
  "Neonberry": "/assets/items/Regular/Treats/Neonberry.png",
  "Atomic Treat": "/assets/items/Regular/Treats/Atomic_Treat.png",
  "Star Treat": "/assets/items/Regular/Treats/Star_Treat.png",
  // Waxes
  "Soft Wax": "/assets/items/Regular/Waxes/Soft_Wax.png",
  "Hard Wax": "/assets/items/Regular/Waxes/Hard_Wax.png",
  "Swirled Wax": "/assets/items/Regular/Waxes/Swirled_Wax.png",
  "Caustic Wax": "/assets/items/Regular/Waxes/Caustic_Wax.png",
  // Nectar Vials
  "Comforting Vial": "/assets/items/Regular/Nectar Vials/Comforting_Vial.png",
  "Motivating Vial": "/assets/items/Regular/Nectar Vials/Motivating_Vial.png",
  "Satisfying Vial": "/assets/items/Regular/Nectar Vials/Satisfying_Vial.png",
  "Refreshing Vial": "/assets/items/Regular/Nectar Vials/Refreshingvial.png",
  "Invigorating Vial": "/assets/items/Regular/Nectar Vials/Invigorating_Vial.png",
  // Dice
  "Field Dice": "/assets/items/Regular/Dice/Field_Dice.png",
  "Smooth Dice": "/assets/items/Regular/Dice/Smooth_Dice.png",
  "Loaded Dice": "/assets/items/Regular/Dice/Loaded_Dice.png",
  // Balloons
  "Red Balloon": "/assets/items/Regular/Ballons/Red_Balloon.png",
  "Blue Balloon": "/assets/items/Regular/Ballons/Pink_Balloon.png",
  "Black Balloon": "/assets/items/Regular/Ballons/Black_Balloon.png",
  "White Balloon": "/assets/items/Regular/Ballons/White_Balloon.png",
  // Drives
  "Red Drive": "/assets/items/Regular/Drives/Red_Drive.png",
  "Blue Drive": "/assets/items/Regular/Drives/Blue_Drive.png",
  "White Drive": "/assets/items/Regular/Drives/White_Drive.png",
  "Glitched Drive": "/assets/items/Regular/Drives/Glitched_Drive.png",
  "Broken Drive": "/assets/items/Regular/Drives/Broken_Drive.png",
  // Currencies
  "Ticket": "/assets/items/Currencies/Ticket.png",
  "Cog": "/assets/items/Currencies/Cog.png",
  "Brick": "/assets/items/Currencies/Brick.png",
  // Limited/Event
  "Festive Bean": "/assets/items/Limited-or-Event/Beesmas/Festive_Bean.png",
  "Snowflake": "/assets/items/Limited-or-Event/Beesmas/Snowflake.png",
  "Gingerbread Bear": "/assets/items/Limited-or-Event/Beesmas/Gingerbread_Bear.png",
  "Present": "/assets/items/Limited-or-Event/Beesmas/Present.png",
  "Spirit Petal": "/assets/items/Limited-or-Event/Quest Exclusive/Spirit_Petal.png",
  "Translator": "/assets/items/Limited-or-Event/Quest Exclusive/Translator.png",
  "Basic Egg": "/assets/items/Limited-or-Event/Quest Exclusive/Basic_Egg.png",
};

export function getItemIconAsset(itemName: string): string | null {
  return ITEM_ICON_MAP[itemName] || null;
}
