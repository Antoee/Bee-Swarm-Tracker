"use client";

import { useEffect, useMemo, useState } from "react";
import type { Account, Quest, Bee, Planter, Beequip, Sticker, Amulet, InventoryItem, Equipment, EquipmentItem, NectarTimer, AmuletType } from "./types";
import { BEE_REGISTRY } from "./data/bees";
import { STICKER_CATALOG } from "./sticker-catalog";
import { BEEQUIP_CATALOG } from "./beequip-catalog";

const REFRESH_INTERVAL_MS = 60000;

type SummaryDoc = {
  accountId: string;
  player?: string;
  updatedAt?: string;
  sessionStartedAt?: string | null;
  version?: string;
  currentHoney?: number;
  currentPollen?: number;
  hiveSlots?: number;
  planterCount?: number;
  stickerCount?: number;
  previewBee?: string | null;
  equippedCollector?: string | null;
  equippedBackpack?: string | null;
  isOnline?: boolean;
  liveSessionSeconds?: number;
};

type AccountDoc = {
  accountId?: string;
  updatedAt?: string | { _seconds?: number; _nanoseconds?: number };
  sessionBaseline?: any;
  payload?: any;
};

type AccountResponse = {
  version?: string;
  summary?: SummaryDoc;
  account?: AccountDoc;
};

type AccountsResponse = {
  version?: string;
  accounts?: SummaryDoc[];
};

function toArray<T = any>(value: any): T[] {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return Object.values(value);
  return [];
}

function parseDate(value: any): Date {
  if (!value) return new Date(0);
  if (value instanceof Date) return value;
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? new Date(0) : date;
  }
  if (value._seconds) {
    return new Date((value._seconds * 1000) + Math.floor((value._nanoseconds || 0) / 1000000));
  }
  return new Date(0);
}

function normalizeBeeName(name: any): string {
  const raw = String(name || "Unknown").trim();
  if (BEE_REGISTRY[raw]) return raw;
  const withBee = /bee$/i.test(raw) ? raw : `${raw} Bee`;
  if (BEE_REGISTRY[withBee]) return withBee;
  return raw;
}

function getBeeRarity(name: any): Bee["type"] {
  return BEE_REGISTRY[normalizeBeeName(name)]?.rarity || "common";
}

function normalizePlanters(value: any): string[] {
  return toArray(value)
    .map((entry) => {
      if (typeof entry === "string") return entry;
      if (entry && typeof entry === "object") return entry.Name || entry.name || entry.Type || entry.type || null;
      return null;
    })
    .filter((name): name is string => typeof name === "string" && !!name.trim())
    .filter((name) => !/bulb/i.test(name));
}

function guessQuestGiver(name: string): { giver: string; giverImage?: string; type: Quest["type"] } {
  const normalized = name.replace(/[^a-z]/gi, "").toLowerCase();
  const matches: Array<[string, string, string?, Quest["type"]?]> = [
    ["beebear", "Bee Bear", "/assets/quest_givers/Bee-Bear.png", "beesmas"],
    ["bbear", "Bee Bear", "/assets/quest_givers/Bee-Bear.png", "beesmas"],
    ["beebear24", "Bee Bear", "/assets/quest_givers/Bee-Bear.png", "beesmas"],
    ["xmas", "Bee Bear", "/assets/quest_givers/Bee-Bear.png", "beesmas"],
    ["blackbear", "Black Bear", "/assets/quest_givers/Black-Bear.png", "normal"],
    ["brownbear", "Brown Bear", "/assets/quest_givers/Brown-Bear.png", "normal"],
    ["motherbear", "Mother Bear", "/assets/quest_givers/Mother-Bear.png", "normal"],
    ["pandabear", "Panda Bear", "/assets/quest_givers/Panda-Bear.png", "normal"],
    ["honeybee", "Honey Bee", "/assets/quest_givers/Honey-Bee.png", "normal"],
    ["onett", "Onett", "/assets/quest_givers/Onett.png", "event"],
    ["sciencebear", "Science Bear", "/assets/quest_givers/Science-Bear.png", "normal"],
    ["polarbear", "Polar Bear", "/assets/quest_givers/Polar-Bear.png", "normal"],
    ["spiritbear", "Spirit Bear", "/assets/quest_givers/Spirit-Bear.png", "normal"],
    ["dbquest", "Dapper Bear", "/assets/quest_givers/Dapperbearface.png", "event"],
    ["dapper", "Dapper Bear", "/assets/quest_givers/Dapperbearface.png", "event"],
    ["robo", "Robo Bear", "/assets/quest_givers/RoboBearFace.png", "event"],
    ["robobear", "Robo Bear", "/assets/quest_givers/RoboBearFace.png", "event"],
    ["sunbear", "Sun Bear", "/assets/quest_givers/Sun-Bear.png", "event"],
  ];

  const match = matches.find(([pattern]) => normalized.includes(pattern));
  return {
    giver: match?.[1] || "Quest Giver",
    giverImage: match?.[2],
    type: match?.[3] || (normalized.includes("xmas") ? "beesmas" : "normal"),
  };
}

function normalizeBuffNames(payload: any): string[] {
  const direct = payload?.buffs;
  if (Array.isArray(direct)) return direct.filter(Boolean);
  if (direct && typeof direct === "object") return Object.keys(direct);

  const transient = payload?.clientCache?.Transient?.Buffs;
  if (transient && typeof transient === "object") return Object.keys(transient);

  return Array.isArray(payload?.clientCache?.Flags) ? payload.clientCache.Flags.filter(Boolean) : [];
}

function humanizeName(value: any): string {
  return String(value || "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shouldHideInventoryItem(name: string): boolean {
  const raw = String(name || "").trim();
  return [
    "BeequipCase",
    "SprinklerBuilder",
    "Xmas2025Tracker",
    "Xmas2024Tracker",
    "GamesEventShine",
    "GamesEventSilver",
    "Honey",
  ].includes(raw) || /BeeJelly$/i.test(raw) || /Bee$/i.test(raw);
}

function normalizeInventoryName(name: string): string {
  const raw = String(name || "").trim();
  const giftedMatch = raw.match(/^Gifted(Basic|Silver|Gold|Diamond|Mythic)$/i);
  if (giftedMatch) {
    return `Gifted ${humanizeName(giftedMatch[1])} Egg`;
  }
  const eggMatch = raw.match(/^(Basic|Silver|Gold|Diamond|Mythic)$/i);
  if (eggMatch) {
    return `${humanizeName(eggMatch[1])} Egg`;
  }
  return humanizeName(raw);
}

function getComparableInventoryCounts(payload: any): Record<string, number> {
  const counts: Record<string, number> = {};
  const add = (name: string, count: number) => {
    if (!name || !Number.isFinite(Number(count)) || Number(count) <= 0) return;
    if (shouldHideInventoryItem(name)) return;
    counts[normalizeInventoryName(name)] = Number(count);
  };

  const items = payload?.backpack?.items;
  if (items && typeof items === "object" && !Array.isArray(items)) {
    Object.entries(items).forEach(([name, count]) => add(String(name), Number(count)));
  }

  const eggs = payload?.clientCache?.Eggs;
  if (eggs && typeof eggs === "object" && !Array.isArray(eggs)) {
    Object.entries(eggs).forEach(([name, count]) => add(String(name), Number(count)));
  }

  return counts;
}

function toModifierStats(modifiers: any[]): Amulet["stats"] {
  return modifiers
    .map((modifier: any, index) => {
      const modifierType = String(modifier?.Type || `Modifier ${index + 1}`);
      const rawValue = Number(modifier?.Value || 0);
      let name = humanizeName(modifierType);
      let value = rawValue;
      let unit = "";

      if (modifierType === "PollenBonus") {
        const target = modifier?.Params?.Color || modifier?.Params?.Zone || modifier?.Params?.Tag || "Pollen";
        name = `${humanizeName(target)} Pollen`;
        value = rawValue * 100;
        unit = "%";
      } else if (modifierType === "ContainerSpaceMultiplier") {
        name = "Capacity";
        value = (rawValue - 1) * 100;
        unit = "%";
      } else if (modifierType === "BeeAbilityRate") {
        name = "Bee Ability Rate";
        value = rawValue * 100;
        unit = "%";
      } else if (modifierType === "CriticalChance") {
        name = "Critical Chance";
        value = rawValue * 100;
        unit = "%";
      } else if (modifierType === "BaseProductionRate") {
        name = "Base Production";
      } else if (modifierType === "ContainerSpace") {
        name = "Capacity";
      } else if (modifierType === "BaseConversionRate") {
        name = "Conversion";
      } else if (modifierType === "PlayerMovespeed") {
        name = "Move Speed";
      } else if (modifierType === "BeeAttack") {
        name = `${humanizeName(modifier?.Params?.Color || "Bee")} Attack`;
      } else if (/Bonus|Chance|Rate|Multiplier|Preserved|Reduction|Lifespan/i.test(modifierType) || modifier?.Op === "Mul") {
        value = rawValue * 100;
        unit = "%";
      }

      return {
        name,
        value: Number.isFinite(value) ? Number(value.toFixed(unit === "%" ? 2 : 0)) : 0,
        unit,
        isPositive: rawValue >= 0,
      };
    })
    .filter((stat) => stat.name);
}

function getBeequipImage(name: string): string | undefined {
  const normalized = normalizeStickerKey(name);
  return BEEQUIP_CATALOG.find((entry) => entry.key === normalized)?.imagePath;
}

function normalizeInventory(payload: any): InventoryItem[] {
  const entries: InventoryItem[] = [];
  const push = (name: string, count: number, category = "misc") => {
    if (!name || !Number.isFinite(Number(count)) || Number(count) <= 0) return;
    if (shouldHideInventoryItem(name)) return;
    const displayName = normalizeInventoryName(name);
    entries.push({
      id: `${category}:${displayName}`,
      name: displayName,
      count: Number(count),
      category,
    });
  };

  const items = payload?.backpack?.items;
  if (items && typeof items === "object" && !Array.isArray(items)) {
    Object.entries(items).forEach(([name, count]) => push(name, Number(count), "inventory"));
  }

  const eggs = payload?.clientCache?.Eggs;
  if (eggs && typeof eggs === "object") {
    Object.entries(eggs).forEach(([name, count]) => push(name, Number(count), "eggs"));
  }

  return entries
    .filter((item, index, list) => list.findIndex((other) => other.name === item.name) === index)
    .sort((a, b) => b.count - a.count);
}

function normalizeBeequips(payload: any): Beequip[] {
  const raw = [
    ...toArray(payload?.clientCache?.Beequips?.Permanents),
    ...toArray(payload?.clientCache?.Beequips?.Case),
    ...toArray(payload?.clientCache?.Beequips?.Storage),
    ...toArray(payload?.clientCache?.Beequips?.Inbox),
  ];

  return raw.map((item: any, index) => {
    const file = item?.File || item;
    const name = typeof file === "string"
      ? file
      : file?.T || item?.T || file?.Name || item?.Name || item?.name || `Beequip ${index + 1}`;
    const quality = Number(file?.Q || item?.Q || 0);
    const rarity: Beequip["rarity"] =
      quality >= 0.8 ? "mythic" :
      quality >= 0.6 ? "legendary" :
      quality >= 0.4 ? "epic" :
      quality >= 0.2 ? "rare" :
      "common";
    const stats = toModifierStats(toArray(file?.Mods || item?.Mods))
      .reduce((acc, stat) => ({ ...acc, [stat.name]: stat.value }), {});

    return {
      id: `beequip-${index}-${name}`,
      name: humanizeName(name),
      rarity,
      stats,
      potential: Math.round(quality * 100),
      waxes: Number(file?.VF || item?.VF || 0),
      imagePath: getBeequipImage(name),
    };
  }).filter((beequip) => !!beequip.name);
}

function normalizeAmuletType(name: string): AmuletType {
  const normalized = name.toLowerCase();
  if (normalized.includes("supreme")) return "supreme_star";
  if (normalized.includes("star")) return "star";
  if (normalized.includes("moon")) return "moon";
  if (normalized.includes("ant")) return "ant";
  if (normalized.includes("stick bug") || normalized.includes("stickbug")) return "stickbug";
  if (normalized.includes("cog")) return "cog";
  if (normalized.includes("king beetle")) return "king_beetle";
  if (normalized.includes("shell")) return "shell";
  return "star";
}

function normalizeAmulets(payload: any): Amulet[] {
  const rawAmulets = payload?.clientCache?.Amulets;
  const entries = Array.isArray(rawAmulets)
    ? rawAmulets.map((item, index) => [String(index), item] as const)
    : Object.entries(rawAmulets || {});

  return entries.map(([key, item]: any, index) => {
    const name = typeof item === "string"
      ? item
      : item?.Type || item?.Name || item?.name || humanizeName(key) || `Amulet ${index + 1}`;
    const statsSource = toModifierStats(toArray(item?.Mods || item?.Stats || item?.stats));

    return {
      id: `amulet-${index}-${name}`,
      name: humanizeName(name),
      type: normalizeAmuletType(name),
      stats: statsSource,
    };
  });
}

function makeEquipmentItem(name: any): EquipmentItem | undefined {
  if (!name || String(name).toLowerCase() === "none") return undefined;
  return {
    id: String(name),
    name: String(name),
    rarity: "common",
  };
}

function normalizeEquipment(payload: any): Equipment | null {
  const cache = payload?.clientCache || {};
  const sessionAccessories = cache.SessionAccessories || {};
  const equippedAccessories = cache.EquippedAccessories || {};
  const equipment: Equipment = {
    mask: makeEquipmentItem(sessionAccessories.Hat || equippedAccessories.Hat || cache.EquippedMask),
    belt: makeEquipmentItem(sessionAccessories.Belt || equippedAccessories.Belt || cache.EquippedBelt),
    leftGuard: makeEquipmentItem(sessionAccessories["Left Shoulder"] || cache.EquippedGuards?.Left || cache.EquippedLeftGuard),
    rightGuard: makeEquipmentItem(sessionAccessories["Right Shoulder"] || cache.EquippedGuards?.Right || cache.EquippedRightGuard),
    boots: makeEquipmentItem(sessionAccessories.Boots || cache.EquippedBoots),
    bag: makeEquipmentItem(sessionAccessories.Container || equippedAccessories.Container || cache.EquippedBackpack),
    tool: makeEquipmentItem(cache.EquippedCollector),
    glider: makeEquipmentItem(cache.EquippedParachute),
  };

  return Object.values(equipment).some(Boolean) ? equipment : null;
}

function normalizeQuests(payload: any): Quest[] {
  const active = toArray(payload?.clientCache?.Quests?.Active || payload?.quests);

  const mapQuest = (quest: any, index: number, completedFlag: boolean): Quest => {
    const name = typeof quest === "string" ? quest : quest?.Name || quest?.name || `Quest ${index + 1}`;
    const giverInfo = guessQuestGiver(name);
    const tasksRaw = toArray(quest?.Tasks || quest?.tasks);
    const startValues = Array.isArray(quest?.StartValues) ? quest.StartValues : [];
    const tasks = tasksRaw.length
      ? tasksRaw.map((task: any, taskIndex: number) => {
          const current = Number(task?.Progress || task?.Current || task?.current || 0);
          const required = Math.max(1, Number(task?.Goal || task?.Required || task?.required || 1));
          return {
            id: `${name}-${taskIndex}`,
            description: task?.Label || task?.Name || task?.name || `Task ${taskIndex + 1}`,
            current,
            required,
            isCompleted: current >= required,
          };
        })
      : startValues.slice(0, 6).map((value: any, taskIndex: number) => ({
          id: `${name}-start-${taskIndex}`,
          description: "Unknown Objective",
          current: Number(value || 0),
          required: Number(value || 0),
          isCompleted: completedFlag,
        }));

    return {
      id: `${completedFlag ? "done" : "active"}-${index}-${name}`,
      giver: giverInfo.giver,
      giverImage: giverInfo.giverImage,
      name,
      type: giverInfo.type,
      tasks,
      isCompleted: completedFlag,
    };
  };

  return [
    ...active.map((quest, index) => mapQuest(quest, index, false)),
  ];
}

function normalizeBees(payload: any): Bee[] {
  const honeycomb = payload?.clientCache?.Honeycomb;
  const cells = honeycomb && typeof honeycomb === "object"
    ? Object.entries(honeycomb).flatMap(([xKey, column]: any) =>
        Object.entries(column || {}).map(([yKey, cell]: any) => ({
          ...cell,
          slot: ((Number(String(xKey).replace(/[^0-9]/g, "")) - 1) * 10) + Number(String(yKey).replace(/[^0-9]/g, "")),
          gifted: Array.isArray(cell?.Traits) ? cell.Traits.includes("Gifted") : cell?.Traits?.Gifted === true,
          bee: cell?.Type,
          level: cell?.Lvl,
        }))
      )
    : toArray(payload?.hive?.cells);

  return toArray(cells).map((cell: any, index) => {
    const name = normalizeBeeName(cell?.bee || cell?.beeName || cell?.type || `Bee ${index + 1}`);
    return {
      id: `bee-${index}-${name}`,
      name,
      type: getBeeRarity(name),
      level: Number(cell?.level || 1),
      gifted: cell?.gifted === true,
      hiveIndex: Math.max(0, Number(cell?.slot || index + 1) - 1),
    };
  });
}

function normalizePlanterObjects(payload: any): Planter[] {
  return toArray(payload?.clientCache?.Planters)
    .map((entry: any, index) => {
      if (typeof entry === "string") {
        if (/bulb/i.test(entry)) return null;
        return {
          id: `planter-${index}-${entry}`,
          name: entry,
        field: "",
          timeRemaining: 0,
          nectarType: "comforting" as Planter["nectarType"],
          progress: 0,
        };
      }

      if (!entry || typeof entry !== "object") return null;

      const name = entry.Name || entry.name || entry.Type || entry.type;
      if (!name || /bulb/i.test(String(name))) return null;

      const nectar = String(
        entry.NectarType ||
          entry.nectarType ||
          entry.Nectar ||
          entry.nectar ||
          "comforting"
      ).toLowerCase();

      return {
        id: `planter-${index}-${name}`,
        name: String(name),
        field: entry.Field || entry.field || entry.Location || entry.location || "",
        timeRemaining: Number(entry.TimeRemaining || entry.timeRemaining || entry.GrowthTime || 0),
        nectarType: (["comforting", "motivating", "satisfying", "refreshing", "invigorating"].includes(nectar)
          ? nectar
          : "comforting") as Planter["nectarType"],
        progress: Number(entry.Progress || entry.progress || 0),
      };
    })
    .filter((planter): planter is Planter => !!planter)
    .slice(0, 3);
}

function normalizeStickerKey(name: any): string {
  return String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function normalizeStickers(payload: any): Sticker[] {
  const owned = [
    ...toArray(payload?.clientCache?.Stickers?.Book),
    ...toArray(payload?.clientCache?.Stickers?.Inbox),
  ];

  const ownedMap = new Map<string, Sticker>();
  owned.forEach((item: any, index) => {
    const name = typeof item === "string" ? item : item?.Name || item?.name || `Sticker ${index + 1}`;
    const key = normalizeStickerKey(name);
    const stackCount = Number(item?.StackCount || item?.Count || 1);
    const existing = ownedMap.get(key);
    ownedMap.set(key, {
      id: existing?.id || `sticker-owned-${key || index}`,
      name: existing?.name || String(name),
      category: existing?.category || "sticker",
      rarity: "common",
      owned: true,
      stackCount: (existing?.stackCount || 0) + (Number.isFinite(stackCount) ? stackCount : 1),
      imagePath: existing?.imagePath,
    });
  });

  const catalogKeys = new Set<string>(STICKER_CATALOG.map((entry) => String(entry.key)));
  const catalogEntries: Sticker[] = STICKER_CATALOG.map((entry, index) => {
    const ownedEntry = ownedMap.get(entry.key);
    return {
      id: `sticker-catalog-${entry.key || index}`,
      name: entry.name,
      category: entry.category,
      rarity: "common",
      owned: !!ownedEntry,
      stackCount: ownedEntry?.stackCount || 0,
      imagePath: entry.imagePath,
    };
  });

  const uncataloguedOwned = Array.from(ownedMap.entries())
    .filter(([key, sticker]) => !catalogKeys.has(key) && !/^Sticker \d+$/i.test(sticker.name))
    .map(([key, sticker]) => ({
      ...sticker,
      id: `sticker-extra-${key}`,
    }));

  return [...catalogEntries, ...uncataloguedOwned];
}

function normalizeCurrentStickers(payload: any): Sticker[] {
  const stackIds = toArray<number>(payload?.clientCache?.Stickers?.Stack?.IDs)
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value) && value > 0);
  const stackMapped = stackIds.map((value, index): Sticker | null => {
    const catalogMatch = STICKER_CATALOG[value - 1];
    if (!catalogMatch) return null;
    return {
      id: `current-stack-sticker-${index}-${value}`,
      name: catalogMatch.name,
      category: catalogMatch.category,
      rarity: "common",
      owned: true,
      stackCount: 1,
      imagePath: catalogMatch.imagePath,
    };
  }).filter((item): item is Sticker => !!item);

  const inboxMapped = toArray(payload?.clientCache?.Stickers?.Inbox).map((item: any, index): Sticker | null => {
    const name = typeof item === "string" ? item : item?.Name || item?.name || `Sticker ${index + 1}`;
    const key = normalizeStickerKey(name);
    const catalogMatch = STICKER_CATALOG.find((entry) => entry.key === key);
    if (!catalogMatch) return null;
    return {
      id: `current-sticker-${index}-${key || name}`,
      name: catalogMatch.name,
      category: catalogMatch.category,
      rarity: "common",
      owned: true,
      stackCount: Number(item?.StackCount || item?.Count || 1),
      imagePath: catalogMatch.imagePath,
    };
  }).filter((item): item is Sticker => !!item);

  const merged = new Map<string, Sticker>();
  [...stackMapped, ...inboxMapped].forEach((sticker) => {
    const existing = merged.get(sticker.name);
    if (existing) {
      existing.stackCount = (existing.stackCount || 0) + (sticker.stackCount || 0);
    } else {
      merged.set(sticker.name, { ...sticker });
    }
  });
  return Array.from(merged.values());
}

function normalizeNectars(payload: any): NectarTimer[] {
  const modifierGroups = Object.values(payload?.clientCache?.Modifiers || {});
  const now = Date.now() / 1000;
  const found = new Map<NectarTimer["type"], NectarTimer>();

  modifierGroups.forEach((group: any) => {
    Object.values(group || {}).forEach((entry: any) => {
      toArray(entry?.Mods).forEach((modifier: any) => {
        const src = String(modifier?.Src || "");
        const match = src.match(/(Comforting|Motivating|Satisfying|Refreshing|Invigorating)\s+Nectar/i);
        if (!match) return;
        const type = match[1].toLowerCase() as NectarTimer["type"];
        const totalTime = Number(modifier?.Dur || 0) || 86400;
        const timeRemaining = Math.max(0, Math.floor((Number(modifier?.Start || 0) + totalTime) - now));
        const existing = found.get(type);
        if (!existing || existing.timeRemaining < timeRemaining) {
          found.set(type, { type, timeRemaining, totalTime });
        }
      });
    });
  });

  return Array.from(found.values());
}

function mapAccount(summary: SummaryDoc, detail?: AccountResponse): Account {
  const payload = detail?.account?.payload || {};
  const sessionBaseline = (detail?.account as any)?.sessionBaseline || {};
  const baselineFarmedHoney = Number(sessionBaseline?.farmedHoney || 0);
  const currentFarmedHoney = Number(payload?.clientCache?.Totals?.FarmedHoney || 0);
  const lastUpdated = parseDate(summary.updatedAt || detail?.account?.updatedAt);
  const quests = normalizeQuests(payload);
  const amulets = normalizeAmulets(payload);
  const inventory = normalizeInventory(payload);
  const beequips = normalizeBeequips(payload);
  const planters = normalizePlanterObjects(payload);
  const baselineInventoryRaw = sessionBaseline?.inventory && typeof sessionBaseline.inventory === "object"
    ? sessionBaseline.inventory
    : {};
  const baselineInventory = Object.entries(baselineInventoryRaw).reduce((acc, [name, count]) => {
    if (!shouldHideInventoryItem(name)) {
      acc[normalizeInventoryName(name)] = Number(count || 0);
    }
    return acc;
  }, {} as Record<string, number>);
  const currentComparableInventory = getComparableInventoryCounts(payload);
  const newItems = inventory
    .map((item) => {
      const baselineCount = Number(baselineInventory[item.name] || 0);
      const currentCount = Number(currentComparableInventory[item.name] || item.count || 0);
      const gained = Math.max(0, currentCount - baselineCount);
      return gained > 0 ? { ...item, count: gained } : null;
    })
    .filter((item): item is InventoryItem => !!item)
    .sort((a, b) => b.count - a.count);
  const sessionHoney = Math.max(0, currentFarmedHoney - baselineFarmedHoney);
  const sessionSeconds = Number(summary.liveSessionSeconds || 0);

  return {
    id: summary.accountId,
    name: summary.player || summary.accountId,
    lastUpdated,
    isOnline: summary.isOnline === true,
    honey: Number(summary.currentHoney || payload?.coreStats?.Honey || 0),
    pollen: Number(summary.currentPollen || payload?.coreStats?.Pollen || 0),
    hiveSlots: Number(summary.hiveSlots || payload?.hive?.slotCount || 0),
    planterCount: Number(summary.planterCount || planters.length || 0),
    stickerCount: Number(summary.stickerCount || normalizeStickers(payload).length || 0),
    beequipCount: beequips.length,
    questCount: toArray(payload?.clientCache?.Quests?.Active).length || quests.filter((quest) => !quest.isCompleted).length,
    version: summary.version || detail?.version || "v13",
    uptime: Number(summary.liveSessionSeconds || 0),
    sessionTime: Number(summary.liveSessionSeconds || 0),
    sessionHoney,
    honeyPerHour: (() => {
      const direct = Number(payload?.session?.HoneyPerHour || payload?.session?.honeyPerHour || 0);
      if (direct > 0) return direct;
      return sessionSeconds > 0 && sessionHoney > 0 ? Math.round(sessionHoney / (sessionSeconds / 3600)) : undefined;
    })(),
    questProgress: quests.length ? (quests.filter((quest) => quest.isCompleted).length / quests.length) * 100 : 0,
    nectars: normalizeNectars(payload),
    amulets,
    inventory,
    newItems,
    equipment: normalizeEquipment(payload) || undefined,
    treatsInInventory: inventory.find((item) => item.name.toLowerCase() === "treat")?.count || 0,
    bondFromTreats: 10,
    hasGiftedPuppy: normalizeBees(payload).some((bee) => bee.name === "Puppy Bee" && bee.gifted),
    hasReindeerAntlers: false,
    hasMoonAmulet: amulets.some((amulet) => amulet.type === "moon"),
    ticketsBought: 0,
  };
}

function mapSummaryAccount(summary: SummaryDoc): Account {
  return {
    id: summary.accountId,
    name: summary.player || summary.accountId,
    lastUpdated: parseDate(summary.updatedAt),
    isOnline: summary.isOnline === true,
    honey: Number(summary.currentHoney || 0),
    pollen: Number(summary.currentPollen || 0),
    hiveSlots: Number(summary.hiveSlots || 0),
    planterCount: Number(summary.planterCount || 0),
    stickerCount: Number(summary.stickerCount || 0),
    beequipCount: 0,
    questCount: 0,
    version: summary.version || "v13",
    uptime: Number(summary.liveSessionSeconds || 0),
    sessionTime: Number(summary.liveSessionSeconds || 0),
    sessionHoney: 0,
    honeyPerHour: undefined,
    questProgress: 0,
    nectars: [],
    amulets: [],
    inventory: [],
    newItems: [],
    equipment: summary.equippedCollector || summary.equippedBackpack ? {
      tool: summary.equippedCollector ? { id: summary.equippedCollector, name: summary.equippedCollector, rarity: "common" } : undefined,
      bag: summary.equippedBackpack ? { id: summary.equippedBackpack, name: summary.equippedBackpack, rarity: "common" } : undefined,
    } : undefined,
    treatsInInventory: 0,
    bondFromTreats: 10,
    hasGiftedPuppy: false,
    hasReindeerAntlers: false,
    hasMoonAmulet: false,
    ticketsBought: 0,
  };
}

function applyLiveAccountState(account: Account, now: number): Account {
  const isOnline = (now - account.lastUpdated.getTime()) < 150000;
  if (!isOnline) {
    return {
      ...account,
      isOnline: false,
      uptime: 0,
      sessionTime: 0,
      honeyPerHour: undefined,
    };
  }

  const elapsed = Math.max(0, Math.floor((now - account.lastUpdated.getTime()) / 1000));
  const baseSession = Number(account.sessionTime || 0);
  const uptime = baseSession + elapsed;
  const sessionHoney = Number((account as Account & { sessionHoney?: number }).sessionHoney || 0);

  return {
    ...account,
    isOnline: true,
    uptime,
    honeyPerHour: uptime > 0 && sessionHoney > 0 ? Math.round(sessionHoney / (uptime / 3600)) : account.honeyPerHour,
  };
}

async function fetchJson<T>(path: string): Promise<T> {
  const url = new URL(path, typeof window !== "undefined" ? window.location.origin : "https://bee-swarm-tracker.web.app");
  if (typeof window !== "undefined") {
    const savedKey = String(window.localStorage.getItem("hivetracker:api-key") || "").trim();
    if (savedKey && !url.searchParams.has("k")) {
      url.searchParams.set("k", savedKey);
    }
  }
  url.searchParams.set("ts", String(Date.now()));

  const response = await fetch(url.toString(), {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

async function fetchAccounts(): Promise<Account[]> {
  const accountsData = await fetchJson<AccountsResponse>("/api/accounts");
  const summaries = Array.isArray(accountsData.accounts) ? accountsData.accounts : [];
  return summaries.map((summary) => mapSummaryAccount(summary));
}

async function fetchAccountPayload(accountId: string): Promise<AccountResponse | null> {
  if (!accountId) return null;
  try {
    return await fetchJson<AccountResponse>(`/api/account?id=${encodeURIComponent(accountId)}`);
  } catch {
    return null;
  }
}

export function formatUploadScript(apiKey: string, scriptUrl?: string): string {
  const fallbackUrl = typeof window !== "undefined" ? `${window.location.origin}/api/script` : "/api/script";
  return `APIKEY = "${apiKey}"\nloadstring(game:HttpGet("${scriptUrl || fallbackUrl}?k=${encodeURIComponent(apiKey)}"))()`;
}

export async function createUploadKey(): Promise<{ apiKey: string; scriptUrl: string; loadstring: string }> {
  const response = await fetch("/api/key", {
    method: "POST",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to generate script: ${response.status}`);
  }

  const data = await response.json();
  const apiKey = String(data?.apiKey || data?.key || "");
  if (typeof window !== "undefined" && apiKey) {
    window.localStorage.setItem("hivetracker:api-key", apiKey);
    document.cookie = `viewerKey=${encodeURIComponent(apiKey)}; path=/; max-age=31536000; SameSite=Lax`;
  }

  return {
    apiKey,
    scriptUrl: String(data?.scriptUrl || ""),
    loadstring: String(data?.loadstring || ""),
  };
}

export async function generateUploadScript(apiKey?: string): Promise<string> {
  if (apiKey) {
    return formatUploadScript(apiKey);
  }
  const data = await createUploadKey();
  return data.loadstring || formatUploadScript(data.apiKey, data.scriptUrl);
}

export async function fetchExportAccountData(accountId: string): Promise<AccountResponse | null> {
  return fetchAccountPayload(accountId);
}

function usePollingResource<T>(loader: () => Promise<T>, deps: any[], initialValue: T) {
  const [data, setData] = useState<T>(initialValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const next = await loader();
        if (!cancelled) {
          setData(next);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err as Error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    run();
    const timer = window.setInterval(run, REFRESH_INTERVAL_MS);
    const handleForcedRefresh = () => {
      run();
    };
    window.addEventListener("hivetracker:refresh", handleForcedRefresh);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("hivetracker:refresh", handleForcedRefresh);
    };
  }, deps);

  return { data, loading, error };
}

export function useAccounts() {
  const { data, loading, error } = usePollingResource(fetchAccounts, [], []);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return { accounts: data.map((account) => applyLiveAccountState(account, now)), loading, error };
}

export function useDeleteAccount() {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const deleteAccount = async (accountId: string) => {
    setDeleting(true);
    setError(null);

    try {
      const url = new URL(`/api/account?id=${encodeURIComponent(accountId)}`, window.location.origin);
      const savedKey = String(window.localStorage.getItem("hivetracker:api-key") || "").trim();
      if (savedKey && !url.searchParams.has("k")) {
        url.searchParams.set("k", savedKey);
      }

      const response = await fetch(url.toString(), {
        method: "DELETE",
        cache: "no-store",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || `Delete failed: ${response.status}`);
      }

      return true;
    } catch (err) {
      const nextError = err instanceof Error ? err : new Error("Delete failed.");
      setError(nextError);
      return false;
    } finally {
      setDeleting(false);
    }
  };

  return { deleteAccount, deleting, error };
}

export function useAccount(accountId: string) {
  const { data, loading, error } = usePollingResource(
    async () => {
      const detail = await fetchAccountPayload(accountId);
      if (!detail?.summary) return null;
      return mapAccount(detail.summary, detail);
    },
    [accountId],
    null as Account | null
  );

  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return { account: data ? applyLiveAccountState(data, now) : null, loading, error };
}

function useAccountPayload(accountId: string) {
  return usePollingResource(
    async () => fetchAccountPayload(accountId),
    [accountId],
    null as AccountResponse | null
  );
}

export function useAccountPayloadDetail(accountId: string) {
  const { data, loading, error } = useAccountPayload(accountId);
  return {
    detail: data,
    payload: data?.account?.payload || null,
    loading,
    error,
  };
}

export function useQuests(accountId: string) {
  const { data, loading, error } = useAccountPayload(accountId);
  return {
    quests: data?.account?.payload ? normalizeQuests(data.account.payload) : [],
    loading,
    error,
  };
}

export function useBees(accountId: string) {
  const { data, loading, error } = useAccountPayload(accountId);
  return {
    bees: data?.account?.payload ? normalizeBees(data.account.payload) : [],
    loading,
    error,
  };
}

export function usePlanters(accountId: string) {
  const { data, loading, error } = useAccountPayload(accountId);
  return {
    planters: data?.account?.payload ? normalizePlanterObjects(data.account.payload) : [],
    loading,
    error,
  };
}

export function useBeequips(accountId: string) {
  const { data, loading, error } = useAccountPayload(accountId);
  return {
    beequips: data?.account?.payload ? normalizeBeequips(data.account.payload) : [],
    loading,
    error,
  };
}

export function useStickers(accountId: string) {
  const { data, loading, error } = useAccountPayload(accountId);
  return {
    stickers: data?.account?.payload ? normalizeStickers(data.account.payload) : [],
    loading,
    error,
  };
}

export function useCurrentStickers(accountId: string) {
  const { data, loading, error } = useAccountPayload(accountId);
  return {
    currentStickers: data?.account?.payload ? normalizeCurrentStickers(data.account.payload) : [],
    loading,
    error,
  };
}

export function useAmulets(accountId: string) {
  const { data, loading, error } = useAccountPayload(accountId);
  return {
    amulets: data?.account?.payload ? normalizeAmulets(data.account.payload) : [],
    loading,
    error,
  };
}

export function useInventory(accountId: string) {
  const { data, loading, error } = useAccountPayload(accountId);
  return {
    inventory: data?.account?.payload ? normalizeInventory(data.account.payload) : [],
    loading,
    error,
  };
}

export function useEquipment(accountId: string) {
  const { data, loading, error } = useAccountPayload(accountId);
  return {
    equipment: data?.account?.payload ? normalizeEquipment(data.account.payload) : null,
    loading,
    error,
  };
}
