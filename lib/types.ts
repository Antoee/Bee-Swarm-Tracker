export interface Account {
  id: string;
  name: string;
  lastUpdated: Date;
  isOnline: boolean;
  honey: number;
  pollen: number;
  hiveSlots: number;
  planterCount: number;
  stickerCount: number;
  beequipCount: number;
  questCount: number;
  version: string;
  uptime?: number; // How long the account has been online (seconds)
  sessionTime?: number;
  sessionHoney?: number;
  honeyPerHour?: number;
  questProgress?: number;
  nectars?: NectarTimer[];
  amulets?: Amulet[];
  inventory?: InventoryItem[];
  newItems?: InventoryItem[]; // Items gained since session start
  equipment?: Equipment; // Currently equipped gear
  treatsInInventory?: number;
  bondFromTreats?: number;
  hasGiftedPuppy?: boolean;
  hasReindeerAntlers?: boolean;
  hasMoonAmulet?: boolean;
  ticketsBought?: number; // For ticket calculator
  badges?: Record<string, number>; // Badge name -> level (1-5)
  kills?: Record<string, number>; // Enemy name -> kill count
  totalBlooms?: number;
  beeCount?: number;
}

export interface EquipmentItem {
  id: string;
  name: string;
  rarity: "common" | "rare" | "epic" | "legendary" | "mythic";
}

export interface Equipment {
  mask?: EquipmentItem;
  belt?: EquipmentItem;
  leftGuard?: EquipmentItem;
  rightGuard?: EquipmentItem;
  boots?: EquipmentItem;
  bag?: EquipmentItem;
  tool?: EquipmentItem;
  glider?: EquipmentItem;
}

export interface Bee {
  id: string;
  name: string;
  type: "common" | "rare" | "epic" | "legendary" | "mythic" | "event";
  level: number;
  gifted: boolean;
  beequip?: Beequip;
  mutation?: string;
  hiveIndex?: number;
}

export interface Beequip {
  id: string;
  name: string;
  rarity: "common" | "rare" | "epic" | "legendary" | "mythic";
  stats: Record<string, number>;
  potential: number;
  waxes: number;
  imagePath?: string;
}

export interface Quest {
  id: string;
  giver: string;
  giverImage?: string;
  name: string;
  type?: "normal" | "beesmas" | "event";
  tasks: QuestTask[];
  isCompleted: boolean;
}

export interface QuestTask {
  id: string;
  description: string;
  current: number;
  required: number;
  isCompleted: boolean;
}

export interface Planter {
  id: string;
  name: string;
  field: string;
  timeRemaining: number;
  nectarType: "comforting" | "motivating" | "satisfying" | "refreshing" | "invigorating";
  progress: number;
}

export interface NectarTimer {
  type: "comforting" | "motivating" | "satisfying" | "refreshing" | "invigorating";
  timeRemaining: number; // seconds remaining
  totalTime: number; // 24 hours in seconds = 86400
}

// Amulet types - no coconut amulet, supreme is variant of star
export type AmuletType = 
  | "star" 
  | "supreme_star" 
  | "moon" 
  | "ant" 
  | "stickbug" 
  | "cog" 
  | "king_beetle" 
  | "shell";

export interface Amulet {
  id: string;
  name: string;
  type: AmuletType;
  icon?: string;
  stats: AmuletStat[];
}

export interface AmuletStat {
  name: string;
  value: number;
  unit?: string; // e.g., "%" or "x"
  isPositive?: boolean;
}

export interface Sticker {
  id: string;
  name: string;
  category: "sticker" | "cub_skin" | "hive_skin";
  rarity: "common" | "rare" | "epic" | "legendary" | "mythic" | "event";
  owned: boolean;
  stackCount?: number; // For sticker stack collection
  imagePath?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  count: number;
  category: string;
}

export interface Recipe {
  id: string;
  name: string;
  ingredients: RecipeIngredient[];
  result: string;
  resultCount: number;
}

export interface RecipeIngredient {
  itemId: string;
  name: string;
  count: number;
  owned?: number;
  subIngredients?: RecipeIngredient[];
}

export interface HiveSlot {
  index: number;
  bee: Bee | null;
}

export interface BondBonus {
  giftedPuppy: boolean;
  reindeerAntlers: boolean;
  moonAmulet: boolean;
  customBonus: number;
}
