const { onRequest } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");
const crypto = require("crypto");

admin.initializeApp();
const db = admin.firestore();

const SITE_VERSION = "v13";
const ONLINE_WINDOW_MS = 150000;

function parseTimestamp(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") {
    try {
      return value.toDate();
    } catch (error) {
      return null;
    }
  }
  if (value._seconds) {
    return new Date((value._seconds * 1000) + Math.floor((value._nanoseconds || 0) / 1000000));
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatIso(value) {
  const date = parseTimestamp(value);
  return date ? date.toISOString() : null;
}

function toArray(value) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return Object.values(value);
  return [];
}

function normalizePlanters(planters) {
  return toArray(planters)
    .map((entry) => {
      if (typeof entry === "string") {
        return entry;
      }
      if (entry && typeof entry === "object") {
        return entry.Name || entry.name || entry.Type || entry.type || null;
      }
      return null;
    })
    .filter((name) => typeof name === "string" && name.trim())
    .filter((name) => !/bulb/i.test(name))
    .slice(0, 3);
}

function countBuffs(payload) {
  const directBuffs = payload.buffs;
  if (Array.isArray(directBuffs)) {
    return directBuffs.length;
  }
  if (directBuffs && typeof directBuffs === "object") {
    return Object.keys(directBuffs).length;
  }

  const transientBuffs = payload.clientCache?.Transient?.Buffs;
  if (transientBuffs && typeof transientBuffs === "object") {
    return Object.keys(transientBuffs).length;
  }

  const flags = payload.clientCache?.Flags;
  if (Array.isArray(flags)) {
    return flags.length;
  }

  return 0;
}

function snapshotInventoryCounts(payload) {
  const counts = {};
  const backpackItems = payload?.backpack?.items;
  if (backpackItems && typeof backpackItems === "object" && !Array.isArray(backpackItems)) {
    Object.entries(backpackItems).forEach(([name, value]) => {
      const count = Number(value || 0);
      if (name && Number.isFinite(count) && count > 0) {
        counts[String(name)] = count;
      }
    });
  }

  const eggs = payload?.clientCache?.Eggs;
  if (eggs && typeof eggs === "object" && !Array.isArray(eggs)) {
    Object.entries(eggs).forEach(([name, value]) => {
      const count = Number(value || 0);
      if (name && Number.isFinite(count) && count > 0) {
        counts[String(name)] = count;
      }
    });
  }

  return counts;
}

function buildSessionBaseline(payload) {
  return {
    farmedHoney: Number(payload?.clientCache?.Totals?.FarmedHoney || 0),
    inventory: snapshotInventoryCounts(payload),
  };
}

function summarizeAccount(doc) {
  if (!doc) return null;
  const payload = doc.payload || {};
  const coreStats = payload.coreStats || {};
  const hive = payload.hive || {};
  const hiveCells = Array.isArray(hive.cells) ? hive.cells : [];
  const planters = normalizePlanters(payload.planters || payload.clientCache?.Planters);
  const amulets = Array.isArray(payload.clientCache?.Amulets) ? payload.clientCache.Amulets : [];
  const stickersBook = Array.isArray(payload.clientCache?.Stickers?.Book) ? payload.clientCache.Stickers.Book : [];
  const equippedBackpack = payload.clientCache?.EquippedBackpack || payload.clientCache?.EquippedAccessories?.Container || null;
  const equippedCollector = payload.clientCache?.EquippedCollector || null;
  const previewBee = hiveCells.find((cell) => cell && cell.bee)?.bee || null;
  const updatedAtDate = parseTimestamp(doc.updatedAt);
  const rawSessionStartedAtDate = parseTimestamp(doc.sessionStartedAt);
  const lastPingMs = updatedAtDate ? updatedAtDate.getTime() : 0;
  const isOnline = lastPingMs > 0 ? (Date.now() - lastPingMs) < ONLINE_WINDOW_MS : false;
  const sessionStartedAtDate = rawSessionStartedAtDate || (isOnline ? updatedAtDate : null);
  const liveSessionSeconds = isOnline && updatedAtDate && sessionStartedAtDate
    ? Math.max(0, Math.floor((updatedAtDate.getTime() - sessionStartedAtDate.getTime()) / 1000))
    : 0;

  return {
    accountId: String(doc.accountId || doc.userId || payload.meta?.userId || payload.meta?.player || "unknown"),
    player: doc.player || payload.meta?.player || "Unknown",
    userId: doc.userId || payload.meta?.userId || 0,
    version: doc.version || payload.meta?.version || SITE_VERSION,
    generated: doc.generated || payload.meta?.generated || null,
    updatedAt: formatIso(doc.updatedAt),
    sessionStartedAt: sessionStartedAtDate ? sessionStartedAtDate.toISOString() : null,
    isOnline,
    currentHoney: Number(coreStats.Honey || 0),
    currentPollen: Number(coreStats.Pollen || 0),
    capacity: Number(coreStats.Capacity || 0),
    hiveSlots: Number(hive.slotCount || 0),
    beeCount: hiveCells.length,
    planterCount: planters.length,
    activeBuffs: countBuffs(payload),
    amuletCount: amulets.length,
    stickerCount: stickersBook.length,
    previewBee,
    equippedCollector,
    equippedBackpack,
    liveSessionSeconds,
    hasAutoUpdater: true,
  };
}

function sendJson(res, status, payload) {
  res.status(status);
  res.set("Content-Type", "application/json; charset=utf-8");
  res.send(JSON.stringify(payload));
}

function cors(res) {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
}

function parseCookies(req) {
  const header = String(req.get("cookie") || "");
  const out = {};
  header.split(";").forEach((part) => {
    const [rawKey, ...rawValue] = part.split("=");
    const key = rawKey && rawKey.trim();
    if (!key) return;
    out[key] = decodeURIComponent(rawValue.join("=").trim());
  });
  return out;
}

function getViewerKey(req) {
  const cookies = parseCookies(req);
  return String(cookies.viewerKey || req.query.k || "").trim();
}

function sanitizeForFirestore(value, insideArray = false) {
  if (value === undefined || typeof value === "function" || typeof value === "symbol") {
    return null;
  }
  if (value === null) return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string" || typeof value === "boolean") {
    return value;
  }
  if (Array.isArray(value)) {
    const next = value.map((entry) => sanitizeForFirestore(entry, true));
    if (!insideArray) return next;
    const mapped = {};
    next.forEach((entry, index) => {
      mapped[String(index)] = entry;
    });
    return mapped;
  }
  if (value && typeof value === "object") {
    const mapped = {};
    Object.entries(value).forEach(([key, entry]) => {
      mapped[key] = sanitizeForFirestore(entry, false);
    });
    return mapped;
  }
  return String(value);
}

function buildScript(baseUrl, embeddedKey = "") {
  return `-- Bee Swarm Tracker ${SITE_VERSION}
local BASE = "${baseUrl}"
local PROVIDED_KEY = ${embeddedKey ? `"${embeddedKey}" or ` : ""}APIKEY or (getgenv and getgenv().APIKEY) or _G.APIKEY or shared.APIKEY
local ENDPOINT = BASE .. "/api/upload"
local UPLOAD_INTERVAL = 120

local request = (syn and syn.request) or (http and http.request) or http_request or request
local HttpService = game:GetService("HttpService")
if not request then
    request = function(args)
        return HttpService:RequestAsync({
            Url = args.Url,
            Method = args.Method or "GET",
            Headers = args.Headers,
            Body = args.Body,
        })
    end
end
if not request then error("No HTTP request function available.") end
if not PROVIDED_KEY or tostring(PROVIDED_KEY) == "" then
    error("Missing APIKEY. Set APIKEY = \\"your-key\\" before running the loadstring.")
end

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local LocalPlayer = Players.LocalPlayer
local uploadCount = 0

local function safe(f)
    local ok, result = pcall(f)
    if ok then return result end
end

local function gatherCoreStats()
    local stats = {}
    local core = LocalPlayer and LocalPlayer:FindFirstChild("CoreStats")
    if core then
        for _, value in ipairs(core:GetChildren()) do
            stats[value.Name] = value.Value
        end
    end
    return stats
end

local function gatherClientCache()
    local cache = safe(function()
        local mod = ReplicatedStorage:FindFirstChild("ClientStatCache")
        return mod and require(mod):Get()
    end)
    return cache or {}
end

local function gatherBuffs()
    local cache = gatherClientCache()
    local buffs = {}
    if cache.Transient and cache.Transient.Buffs then
        for name, data in pairs(cache.Transient.Buffs) do
            buffs[name] = data
        end
    end
    if cache.Flags then
        for _, flag in ipairs(cache.Flags) do
            if type(flag) == "string" and buffs[flag] == nil then
                buffs[flag] = true
            end
        end
    end
    return buffs
end

local function extractCoordinate(label)
    if type(label) ~= "string" then
        return nil
    end
    return tonumber(label:match("^[xyXY](%d+)$"))
end

local function slotFromCoords(x, y)
    if not x or not y then
        return nil
    end
    return ((x - 1) * 10) + y
end

local function flattenHoneycomb(node, cells, nextSlot, coordState)
    if typeof(node) ~= "table" then
        return nextSlot
    end

    coordState = coordState or {}
    local beeType = node.BeeType or node.Type or node.Transform
    local level = node.Lvl or node.Level
    local gifted = node.Gifted == true
    if typeof(node.Traits) == "table" then
        if node.Traits.Gifted then
            gifted = true
        else
            for _, trait in pairs(node.Traits) do
                if tostring(trait) == "Gifted" then
                    gifted = true
                    break
                end
            end
        end
    end

    if beeType then
        local slot = tonumber(node.Slot)
            or tonumber(node.Index)
            or tonumber(node.Cell)
            or slotFromCoords(coordState.x, coordState.y)
            or nextSlot
        table.insert(cells, {
            slot = slot,
            bee = beeType,
            level = tonumber(level) or 10,
            gifted = gifted,
        })
        nextSlot = math.max(nextSlot, slot + 1)
    end

    for key, value in pairs(node) do
        if typeof(value) == "table" then
            local nextCoords = {
                x = coordState.x,
                y = coordState.y,
            }
            local coord = extractCoordinate(key)
            if coord then
                if tostring(key):sub(1, 1):lower() == "x" then
                    nextCoords.x = coord
                else
                    nextCoords.y = coord
                end
            end
            nextSlot = flattenHoneycomb(value, cells, nextSlot, nextCoords)
        end
    end

    return nextSlot
end

local function gatherHive()
    local cache = gatherClientCache()
    local hive = { cells = {} }

    if typeof(cache.Honeycomb) == "table" then
        local nextSlot = flattenHoneycomb(cache.Honeycomb, hive.cells, 1)
        hive.slotCount = tonumber(cache.UnlockedCells) or tonumber(cache.HiveSlots) or (nextSlot - 1)
    end

    if #hive.cells == 0 then
        local combs = workspace:FindFirstChild("Honeycombs")
        local myComb = combs and combs:FindFirstChild(LocalPlayer.Name)
        if myComb then
            hive.slotCount = myComb:FindFirstChild("Slots") and myComb.Slots.Value
            local nextSlot = 1
            for _, cell in ipairs(myComb:GetChildren()) do
                if cell:IsA("Model") and cell:FindFirstChild("BeeModel") then
                    local beeModel = cell.BeeModel
                    table.insert(hive.cells, {
                        slot = tonumber(cell.Name) or nextSlot,
                        bee = beeModel.Name,
                        level = tonumber(beeModel:GetAttribute("Level")) or 10,
                        gifted = beeModel:GetAttribute("Gifted") == true,
                    })
                    nextSlot += 1
                end
            end
        end
    end

    table.sort(hive.cells, function(a, b)
        return (a.slot or 0) < (b.slot or 0)
    end)

    return hive
end

local function gatherBackpack()
    local bag = { tools = {}, items = {} }
    if LocalPlayer and LocalPlayer.Backpack then
        for _, item in ipairs(LocalPlayer.Backpack:GetChildren()) do
            table.insert(bag.tools, item.Name)
        end
    end
    local inv = LocalPlayer:FindFirstChild("Inventory") or LocalPlayer:FindFirstChild("Items")
    if inv then
        for _, item in ipairs(inv:GetChildren()) do
            bag.items[item.Name] = item.Value
        end
    end
    return bag
end

local function gatherQuests()
    local quests = {}
    local folder = LocalPlayer:FindFirstChild("PlayerQuests") or LocalPlayer:FindFirstChild("Quests")
    if folder then
        for _, quest in ipairs(folder:GetChildren()) do
            quests[quest.Name] = quest:FindFirstChild("Progress") and quest.Progress.Value or true
        end
    end
    return quests
end

local function gatherPlanters()
    local out = {}
    local planters = workspace:FindFirstChild("Planters")
    if planters then
        for _, planter in ipairs(planters:GetChildren()) do
            if planter.Name and string.find(string.lower(planter.Name), "bulb", 1, true) then
                continue
            end
            local owner = planter:FindFirstChild("Owner")
            if not owner or owner.Value == LocalPlayer then
                table.insert(out, planter.Name)
            end
        end
    end
    return out
end

local ASSET_PROP_NAMES = {
    Image = true,
    ImageId = true,
    Icon = true,
    IconId = true,
    Texture = true,
    TextureId = true,
    TextureID = true,
    Sound = true,
    SoundId = true,
    Animation = true,
    AnimationId = true,
    MeshId = true,
    Asset = true,
    AssetId = true,
    ShirtTemplate = true,
    PantsTemplate = true,
    ColorMap = true,
    MetalnessMap = true,
    NormalMap = true,
    RoughnessMap = true,
}

local ASSET_INSTANCE_PROPS = {
    Decal = { "Texture" },
    Texture = { "Texture" },
    ImageLabel = { "Image" },
    ImageButton = { "Image" },
    Sound = { "SoundId" },
    Animation = { "AnimationId" },
    MeshPart = { "MeshId", "TextureID" },
    SpecialMesh = { "MeshId", "TextureId" },
    ParticleEmitter = { "Texture" },
    Trail = { "Texture" },
    Beam = { "Texture" },
    SurfaceAppearance = { "ColorMap", "MetalnessMap", "NormalMap", "RoughnessMap" },
    Shirt = { "ShirtTemplate" },
    Pants = { "PantsTemplate" },
}

local function createAssetBucket()
    return {
        images = {},
        sounds = {},
        animations = {},
        meshes = {},
        other = {},
        summary = {
            images = 0,
            sounds = 0,
            animations = 0,
            meshes = 0,
            other = 0,
        },
        total = 0,
    }
end

local function classifyAsset(kindHint, source)
    local lowerKind = type(kindHint) == "string" and kindHint:lower() or ""
    local lowerSource = type(source) == "string" and source:lower() or ""
    if lowerKind:find("sound") or lowerSource:find("sound") then
        return "sounds"
    end
    if lowerKind:find("anim") or lowerSource:find("anim") then
        return "animations"
    end
    if lowerKind:find("mesh") or lowerSource:find("mesh") then
        return "meshes"
    end
    if lowerKind:find("image") or lowerKind:find("icon") or lowerKind:find("texture") then
        return "images"
    end
    return "other"
end

local function parseAssetValue(raw)
    if raw == nil then
        return nil
    end

    local asString = tostring(raw)
    local numeric = asString:match("^%d+$")
    if numeric then
        return numeric, "https://www.roblox.com/library/" .. numeric
    end

    local id = asString:match("rbxassetid://(%d+)")
        or asString:match("[?&]id=(%d+)")
        or asString:match("/library/(%d+)")
    if id then
        return id, "https://www.roblox.com/library/" .. id
    end

    if asString:match("^rbxgameasset://") then
        return asString, nil
    end

    return nil
end

local function recordAsset(bucket, kindHint, raw, source)
    local id, link = parseAssetValue(raw)
    if not id then
        return
    end

    bucket._seen = bucket._seen or {}
    local category = classifyAsset(kindHint, source)
    local key = category .. ":" .. id
    if bucket._seen[key] then
        return
    end

    bucket._seen[key] = true
    local list = bucket[category]
    if #list >= 250 then
        return
    end

    table.insert(list, {
        id = id,
        source = source or kindHint or "unknown",
        raw = tostring(raw),
        link = link,
    })
    bucket.summary[category] += 1
    bucket.total += 1
end

local function scanAssetTable(node, bucket, path, seen)
    if typeof(node) ~= "table" then
        return
    end

    seen = seen or {}
    if seen[node] then
        return
    end
    seen[node] = true

    for key, value in pairs(node) do
        local keyName = tostring(key)
        local nextPath = path and (path .. "." .. keyName) or keyName
        if typeof(value) == "table" then
            scanAssetTable(value, bucket, nextPath, seen)
        else
            if ASSET_PROP_NAMES[keyName] or type(value) == "string" then
                recordAsset(bucket, keyName, value, nextPath)
            end
        end
    end
end

local function scanInstances(root, bucket)
    if not root then
        return
    end

    local descendants = {}
    local ok = pcall(function()
        descendants = root:GetDescendants()
    end)
    if not ok then
        return
    end

    for _, inst in ipairs(descendants) do
        local props = ASSET_INSTANCE_PROPS[inst.ClassName]
        if props then
            for _, prop in ipairs(props) do
                local value = safe(function()
                    return inst[prop]
                end)
                if value ~= nil and value ~= "" then
                    recordAsset(bucket, prop, value, inst:GetFullName() .. "." .. prop)
                end
            end
        end
    end
end

local function gatherAssets(cache)
    local assets = createAssetBucket()
    scanAssetTable(cache or {}, assets, "clientCache")
    assets._seen = nil
    return assets
end

local function buildPayload()
    local cache = gatherClientCache()
    return {
        meta = {
            generated = os.date("!%Y-%m-%dT%H:%M:%SZ"),
            player = LocalPlayer and LocalPlayer.Name or "?",
            userId = LocalPlayer and LocalPlayer.UserId or 0,
            key = PROVIDED_KEY,
            version = "${SITE_VERSION}",
            uploadCount = uploadCount,
            uploadInterval = UPLOAD_INTERVAL,
        },
        coreStats = gatherCoreStats(),
        clientCache = cache,
        buffs = gatherBuffs(),
        hive = gatherHive(),
        backpack = gatherBackpack(),
        quests = gatherQuests(),
        planters = gatherPlanters(),
        session = cache.SessionData or {},
        assets = gatherAssets(cache)
    }
end

local function uploadOnce()
    uploadCount += 1
    local payload = buildPayload()
    local body = HttpService:JSONEncode(payload)
    print("[BSS] Payload JSON:")
    print(body)

    local res = request({
        Url = ENDPOINT,
        Method = "POST",
        Headers = {
            ["Content-Type"] = "application/json",
            ["Authorization"] = "Bearer " .. PROVIDED_KEY,
        },
        Body = body
    })

    if res and res.StatusCode then
        print("[BSS] Uploaded -> HTTP", res.StatusCode)
        if res.Body then
            print("[BSS] Response Body:")
            print(res.Body)
        end
    else
        warn("[BSS] Upload failed")
    end
end

task.spawn(function()
    while true do
        local ok, err = pcall(uploadOnce)
        if not ok then
            warn("[BSS] Upload error:", err)
        end
        task.wait(UPLOAD_INTERVAL)
    end
end)
`;
}

function sanitizeSummaryForList(summary) {
  if (!summary) return null;
  return {
    accountId: summary.accountId,
    player: summary.player,
    userId: summary.userId,
    version: summary.version,
    generated: summary.generated,
    updatedAt: summary.updatedAt,
    sessionStartedAt: summary.sessionStartedAt,
    isOnline: summary.isOnline,
    currentHoney: summary.currentHoney,
    currentPollen: summary.currentPollen,
    capacity: summary.capacity,
    hiveSlots: summary.hiveSlots,
    beeCount: summary.beeCount,
    planterCount: summary.planterCount,
    activeBuffs: summary.activeBuffs,
    amuletCount: summary.amuletCount,
    stickerCount: summary.stickerCount,
    previewBee: summary.previewBee,
    equippedCollector: summary.equippedCollector,
    equippedBackpack: summary.equippedBackpack,
    liveSessionSeconds: summary.liveSessionSeconds,
    hasAutoUpdater: summary.hasAutoUpdater,
  };
}

function sortByUpdatedAtDesc(items) {
  return [...items].sort((a, b) => {
    const aTime = new Date(a?.updatedAt || 0).getTime();
    const bTime = new Date(b?.updatedAt || 0).getTime();
    return bTime - aTime;
  });
}

exports.api = onRequest({ region: "us-central1", cors: true }, async (req, res) => {
  cors(res);
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  const path = req.path.replace(/^\/api/, "") || "/";
  const origin = `${req.protocol}://${req.get("host")}`;

  try {
    if (req.method === "POST" && path === "/key") {
      const key = crypto.randomBytes(16).toString("hex");
      await db.collection("apiKeys").doc(key).set({
        key,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      res.set("Set-Cookie", `viewerKey=${encodeURIComponent(key)}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`);
      sendJson(res, 200, {
        apiKey: key,
        key,
        version: SITE_VERSION,
        scriptUrl: `${origin}/api/script`,
        loadstring: `APIKEY = "${key}"\nloadstring(game:HttpGet("${origin}/api/script?k=${key}"))()`,
      });
      return;
    }

    if (req.method === "GET" && path === "/script") {
      const queryKey = String(req.query.k || "");
      res.status(200);
      res.set("Content-Type", "text/plain; charset=utf-8");
      res.send(buildScript(origin, queryKey));
      return;
    }

    if (req.method === "POST" && path === "/upload") {
      const auth = String(req.get("authorization") || "");
      const sentKey = auth.replace(/^Bearer\s+/i, "");
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
      const safeBody = sanitizeForFirestore(body);
      const meta = body.meta || {};
      const resolvedKey = String(sentKey || meta.key || "").trim() || null;
      const accountId = String(meta.userId || meta.player || "unknown");
      const receivedAt = new Date();
      const receivedAtIso = receivedAt.toISOString();
      const now = admin.firestore.FieldValue.serverTimestamp();
      const previousSummarySnap = await db.collection("accountSummaries").doc(accountId).get();
      const previousSummary = previousSummarySnap.exists ? previousSummarySnap.data() : null;
      const previousUpdatedAt = parseTimestamp(previousSummary?.updatedAt);
      const shouldContinueSession = !!(
        previousUpdatedAt &&
        (receivedAt.getTime() - previousUpdatedAt.getTime()) < ONLINE_WINDOW_MS
      );
      const sessionStartedAt = shouldContinueSession
        ? (previousSummary?.sessionStartedAt || receivedAtIso)
        : receivedAtIso;
      const sessionBaseline = shouldContinueSession && previousSummary?.sessionBaseline
        ? previousSummary.sessionBaseline
        : buildSessionBaseline(body);

      const uploadDoc = {
        accountId,
        key: resolvedKey,
        payload: safeBody,
        player: meta.player || "unknown",
        userId: meta.userId || 0,
        generated: meta.generated || null,
        version: meta.version || SITE_VERSION,
        sessionStartedAt,
        sessionBaseline,
        updatedAt: now,
      };

      await db.collection("uploads").doc(accountId).set(uploadDoc, { merge: true });
      const summaryDoc = summarizeAccount({
        ...uploadDoc,
        updatedAt: receivedAtIso,
      });
      await db.collection("accountSummaries").doc(accountId).set({
        ...summaryDoc,
        latestGenerated: meta.generated || null,
        latestUploadCount: Number(meta.uploadCount || 0),
        sessionStartedAt,
        sessionBaseline,
        updatedAt: now,
      }, { merge: true });

      await db.collection("meta").doc("latest").set({
        accountId,
        updatedAt: now,
      });

      sendJson(res, 200, { ok: true, accountId, version: SITE_VERSION });
      return;
    }

      if (req.method === "GET" && path === "/accounts") {
        const viewerKey = getViewerKey(req);
        if (!viewerKey) {
          sendJson(res, 200, {
          version: SITE_VERSION,
          count: 0,
          accounts: [],
        });
          return;
        }

        const snap = await db.collection("uploads").where("key", "==", viewerKey).limit(100).get();
        const accounts = sortByUpdatedAtDesc(
          snap.docs.map((doc) => sanitizeSummaryForList(summarizeAccount(doc.data()))).filter(Boolean)
        ).slice(0, 50);
        sendJson(res, 200, {
          version: SITE_VERSION,
          count: accounts.length,
        accounts,
      });
      return;
    }

      if (req.method === "GET" && path === "/account") {
        const viewerKey = getViewerKey(req);
        const accountId = String(req.query.id || req.query.accountId || "");
      if (!accountId) {
        sendJson(res, 400, { error: "Missing account id", version: SITE_VERSION });
        return;
      }
      if (!viewerKey) {
        sendJson(res, 403, { error: "Missing viewer key", version: SITE_VERSION });
        return;
      }

      const doc = await db.collection("uploads").doc(accountId).get();
      if (!doc.exists) {
        sendJson(res, 404, { error: "Account not found", version: SITE_VERSION });
        return;
      }

      const data = doc.data();
      if (String(data.key || "") !== viewerKey) {
        sendJson(res, 403, { error: "Forbidden", version: SITE_VERSION });
        return;
      }
      sendJson(res, 200, {
        version: SITE_VERSION,
        summary: summarizeAccount(data),
        account: data,
        });
        return;
      }

      if (req.method === "DELETE" && path === "/account") {
        const viewerKey = getViewerKey(req);
      const accountId = String(req.query.id || req.query.accountId || "");
      if (!accountId) {
        sendJson(res, 400, { error: "Missing account id", version: SITE_VERSION });
        return;
      }
      if (!viewerKey) {
        sendJson(res, 403, { error: "Missing viewer key", version: SITE_VERSION });
        return;
      }

      const uploadRef = db.collection("uploads").doc(accountId);
      const uploadDoc = await uploadRef.get();
      if (!uploadDoc.exists) {
        sendJson(res, 404, { error: "Account not found", version: SITE_VERSION });
        return;
      }
      if (String(uploadDoc.data().key || "") !== viewerKey) {
        sendJson(res, 403, { error: "Forbidden", version: SITE_VERSION });
        return;
      }

      await uploadRef.delete();
      await db.collection("accountSummaries").doc(accountId).delete();

      const latestRef = db.collection("meta").doc("latest");
      const latestDoc = await latestRef.get();
      if (latestDoc.exists && String(latestDoc.data().accountId || "") === accountId) {
        const nextLatestSnap = await db.collection("uploads").orderBy("updatedAt", "desc").limit(1).get();
        if (nextLatestSnap.empty) {
          await latestRef.delete();
        } else {
          await latestRef.set({
            accountId: nextLatestSnap.docs[0].id,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
        }
      }

      sendJson(res, 200, { ok: true, deleted: accountId, version: SITE_VERSION });
      return;
    }

    if (req.method === "GET" && path === "/latest") {
      const viewerKey = getViewerKey(req);
      if (!viewerKey) {
        sendJson(res, 200, {
          version: SITE_VERSION,
          accounts: 0,
          latest: null,
          accountList: [],
        });
        return;
      }
      const latestRef = await db.collection("meta").doc("latest").get();
      const latestId = latestRef.exists ? latestRef.data().accountId : null;

      let latestPayload = null;
      if (latestId) {
        const latestDoc = await db.collection("uploads").doc(String(latestId)).get();
        latestPayload = latestDoc.exists && String(latestDoc.data().key || "") === viewerKey ? latestDoc.data() : null;
      }

        const accountsSnap = await db.collection("uploads").where("key", "==", viewerKey).limit(100).get();
        const accountList = sortByUpdatedAtDesc(
          accountsSnap.docs.map((doc) => sanitizeSummaryForList(summarizeAccount(doc.data()))).filter(Boolean)
        ).slice(0, 25);
        sendJson(res, 200, {
          version: SITE_VERSION,
          accounts: accountList.length || 0,
          latest: latestPayload,
          accountList,
        });
        return;
      }

    sendJson(res, 404, { error: "Not found", version: SITE_VERSION });
  } catch (error) {
    logger.error(error);
    sendJson(res, 500, { error: error.message, version: SITE_VERSION });
  }
});
