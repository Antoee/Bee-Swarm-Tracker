-- BeeSwarmTracker.client.luau
-- Comprehensive Bee Swarm Simulator tracker with auto-upload to bee-swarm-tracker.web.app

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Workspace = game:GetService("Workspace")
local HttpService = game:GetService("HttpService")
local RunService = game:GetService("RunService")

local LocalPlayer = Players.LocalPlayer

if not RunService:IsClient() then
	error("BeeSwarmTracker.client.luau must run on the client")
end

-- ═══════════════════════════════════════════════════════════════════
-- Configuration
-- ═══════════════════════════════════════════════════════════════════

local BASE_URL = "https://bee-swarm-tracker.web.app"
local UPLOAD_ENDPOINT = BASE_URL .. "/api/upload"
local UPLOAD_INTERVAL = 120 -- seconds between uploads
local SITE_VERSION = "v13"

-- API key: set APIKEY before running, or use _G.APIKEY / shared.APIKEY / getgenv().APIKEY
local PROVIDED_KEY = APIKEY
	or (type(getgenv) == "function" and getgenv().APIKEY)
	or _G.APIKEY
	or shared.APIKEY

-- HTTP request function detection
local request = (type(syn) == "table" and syn.request)
	or (type(http) == "table" and http.request)
	or (type(http_request) == "function" and http_request)
	or (type(request) == "function" and request)

if not request then
	-- Fallback to HttpService:RequestAsync wrapper
	request = function(args)
		return HttpService:RequestAsync({
			Url = args.Url,
			Method = args.Method or "GET",
			Headers = args.Headers,
			Body = args.Body,
		})
	end
end

-- ═══════════════════════════════════════════════════════════════════
-- Utilities
-- ═══════════════════════════════════════════════════════════════════

local Tracker = {}
local uploadCount = 0

local KNOWN_BUCKETS = {
	"Honeycomb", "DiscoveredBees", "DiscGiftTypes", "Eggs", "Settings",
	"Badges", "Cubs", "Beequips", "Stickers", "Flags", "SystemTimes",
	"Quests", "Totals", "MonsterTimes", "Amulets", "Nectar",
	"LoadTime", "PlaytimeAtLoad", "OfflineProgressTime",
}

local SAFE_REMOTE_CALLS = {
	{ Name = "RetrievePlayerStats" },
	{ Name = "RetrievePlayerStatsSummary" },
	{ Name = "RetrievePlayerStatsIntervalBackups" },
}

local function safeRequire(moduleScript)
	if not moduleScript then return false, "missing module" end
	return pcall(require, moduleScript)
end

local function safeCall(label, fn, ...)
	local args = table.pack(...)
	local ok, result = pcall(function()
		return fn(table.unpack(args, 1, args.n))
	end)
	if ok then
		return { ok = true, value = result }
	end
	return { ok = false, error = tostring(result), label = label }
end

local function hasClipboard()
	return type(setclipboard) == "function"
		or type(toclipboard) == "function"
		or (type(Clipboard) == "table" and type(Clipboard.set) == "function")
end

local function copyText(text)
	if type(setclipboard) == "function" then
		setclipboard(text)
		return true, "setclipboard"
	end
	if type(toclipboard) == "function" then
		toclipboard(text)
		return true, "toclipboard"
	end
	if type(Clipboard) == "table" and type(Clipboard.set) == "function" then
		Clipboard.set(text)
		return true, "Clipboard.set"
	end
	return false, "clipboard api unavailable"
end

local function identifyExecutorName()
	if type(identifyexecutor) == "function" then
		local ok, value = pcall(identifyexecutor)
		if ok then return tostring(value) end
	end
	return "unknown"
end

local function getPath(instance)
	local ok, fullName = pcall(function() return instance:GetFullName() end)
	return ok and fullName or instance.Name
end

local function round(n, places)
	local m = 10 ^ (places or 0)
	return math.floor(n * m + 0.5) / m
end

local function pointInsidePart(part, worldPoint)
	local localPoint = part.CFrame:PointToObjectSpace(worldPoint)
	local half = part.Size * 0.5
	return math.abs(localPoint.X) <= half.X
		and math.abs(localPoint.Y) <= half.Y
		and math.abs(localPoint.Z) <= half.Z
end

local function collectValueObjectInfo(container)
	local out = {}
	if not container then return out end
	for _, child in ipairs(container:GetChildren()) do
		if child:IsA("ValueBase") then
			out[child.Name] = child.Value
		elseif child:IsA("ObjectValue") then
			out[child.Name] = child.Value and {
				name = child.Value.Name,
				className = child.Value.ClassName,
				path = getPath(child.Value),
			} or nil
		end
	end
	return out
end

-- ═══════════════════════════════════════════════════════════════════
-- Zone / Field detection
-- ═══════════════════════════════════════════════════════════════════

local function buildZonePartIndex()
	local zonesFolder = Workspace:FindFirstChild("FlowerZones")
	if not zonesFolder then return {} end
	local zoneIndex = {}
	for _, zone in ipairs(zonesFolder:GetChildren()) do
		local parts = {}
		for _, desc in ipairs(zone:GetDescendants()) do
			if desc:IsA("BasePart") then table.insert(parts, desc) end
		end
		table.insert(zoneIndex, {
			name = zone.Name,
			instance = zone,
			parts = parts,
			id = zone:FindFirstChild("ID") and zone.ID.Value or nil,
		})
	end
	return zoneIndex
end

local function resolveFieldName(worldPoint, zoneIndex)
	local containing = {}
	for _, zone in ipairs(zoneIndex) do
		for _, part in ipairs(zone.parts) do
			if pointInsidePart(part, worldPoint) then
				table.insert(containing, zone.name)
				break
			end
		end
	end
	if #containing > 0 then
		table.sort(containing)
		return containing[1], containing
	end
	local nearestName, nearestDistance = nil, math.huge
	for _, zone in ipairs(zoneIndex) do
		for _, part in ipairs(zone.parts) do
			local distance = (part.Position - worldPoint).Magnitude
			if distance < nearestDistance then
				nearestDistance = distance
				nearestName = zone.name
			end
		end
	end
	return nearestName, nil
end

-- ═══════════════════════════════════════════════════════════════════
-- Data gatherers
-- ═══════════════════════════════════════════════════════════════════

local function getPlayerLiveData()
	local playerData = {
		name = LocalPlayer.Name,
		displayName = LocalPlayer.DisplayName,
		userId = LocalPlayer.UserId,
		accountAge = LocalPlayer.AccountAge,
		membershipType = tostring(LocalPlayer.MembershipType),
		path = getPath(LocalPlayer),
		attributes = LocalPlayer:GetAttributes(),
		valueObjects = collectValueObjectInfo(LocalPlayer),
	}

	local coreStats = LocalPlayer:FindFirstChild("CoreStats")
	if coreStats then
		playerData.coreStats = collectValueObjectInfo(coreStats)
		playerData.coreStatsPath = getPath(coreStats)
	end

	local tradeConfig = LocalPlayer:FindFirstChild("TradeConfig")
	if tradeConfig then
		playerData.tradeConfig = collectValueObjectInfo(tradeConfig)
	end

	local honeycombValue = LocalPlayer:FindFirstChild("Honeycomb")
	if honeycombValue then
		if honeycombValue:IsA("StringValue") then
			playerData.localHoneycombValue = honeycombValue.Value
		elseif honeycombValue:IsA("ObjectValue") and honeycombValue.Value then
			playerData.honeycombInstance = {
				name = honeycombValue.Value.Name,
				className = honeycombValue.Value.ClassName,
				path = getPath(honeycombValue.Value),
			}
		end
	end

	local spawnPos = LocalPlayer:FindFirstChild("SpawnPos")
	if spawnPos and spawnPos:IsA("CFrameValue") then
		local p = spawnPos.Value.Position
		playerData.spawnPos = { x = round(p.X, 3), y = round(p.Y, 3), z = round(p.Z, 3) }
	end

	return playerData
end

local function getGlobalWorldData()
	local out = { serverVersion = nil, globalSettings = {}, flowerZones = {} }

	local serverVersion = Workspace:FindFirstChild("ServerVersion")
	if serverVersion and serverVersion:IsA("ValueBase") then
		out.serverVersion = serverVersion.Value
	end

	local globalSettings = Workspace:FindFirstChild("GlobalSettings")
	if globalSettings then
		out.globalSettings = collectValueObjectInfo(globalSettings)
	end

	local zoneIndex = buildZonePartIndex()
	for _, zone in ipairs(zoneIndex) do
		table.insert(out.flowerZones, {
			name = zone.name,
			id = zone.id,
			partCount = #zone.parts,
		})
	end
	table.sort(out.flowerZones, function(a, b) return a.name < b.name end)

	return out, zoneIndex
end

local function getClientStatCacheData()
	local out = {
		cache = nil,
		intervalBackups = nil,
		summary = nil,
		perBucket = {},
		derived = {},
		remoteCalls = {},
	}

	local clientStatCacheModule = ReplicatedStorage:FindFirstChild("ClientStatCache")
	local eventsModule = ReplicatedStorage:FindFirstChild("Events")

	local okCache, ClientStatCache = safeRequire(clientStatCacheModule)
	if not okCache then
		out.error = ClientStatCache
		return out
	end

	safeCall("ClientStatCache.WaitUntilLoad", function()
		if type(ClientStatCache.WaitUntilLoad) == "function" then
			ClientStatCache.WaitUntilLoad()
		end
	end)

	out.cache = safeCall("ClientStatCache.Get", function()
		if type(ClientStatCache.Get) == "function" then
			return ClientStatCache:Get()
		end
		error("ClientStatCache.Get unavailable")
	end)

	out.intervalBackups = safeCall("ClientStatCache.GetIntervalBackups", function()
		if type(ClientStatCache.GetIntervalBackups) == "function" then
			return ClientStatCache.GetIntervalBackups()
		end
		error("ClientStatCache.GetIntervalBackups unavailable")
	end)

	if out.cache.ok and type(out.cache.value) == "table" then
		for _, bucket in ipairs(KNOWN_BUCKETS) do
			out.perBucket[bucket] = out.cache.value[bucket]
		end
	end

	local okEvents, Events = safeRequire(eventsModule)
	if okEvents and type(Events) == "table" then
		for _, callInfo in ipairs(SAFE_REMOTE_CALLS) do
			local remoteName = callInfo.Name
			if type(Events[remoteName]) == "function" then
				out.remoteCalls[remoteName] = safeCall("Events." .. remoteName, function()
					return Events[remoteName]()
				end)
			end
		end
	end

	out.summary = out.remoteCalls.RetrievePlayerStatsSummary
	out.derived = out.remoteCalls.RetrievePlayerStats

	return out
end

local function getPlanterDisplayName(planterModel)
	if planterModel:GetAttribute("Type") ~= nil then return planterModel:GetAttribute("Type") end
	if planterModel:GetAttribute("PlanterType") ~= nil then return planterModel:GetAttribute("PlanterType") end
	return planterModel.Name
end

local function getPlanterOwner(planterModel)
	for _, key in ipairs({"Owner","OwnerName","PlayerName","Username","Collector","ActorID","UserId","PlayerUserId"}) do
		local attr = planterModel:GetAttribute(key)
		if attr ~= nil then return attr end
	end
	local ownerValue = planterModel:FindFirstChild("Owner")
	if ownerValue and ownerValue:IsA("ValueBase") then return ownerValue.Value end
	return nil
end

local function getPlanterPosition(planterModel)
	if planterModel.PrimaryPart then return planterModel.PrimaryPart.Position end
	local root = planterModel:FindFirstChildWhichIsA("BasePart", true)
	return root and root.Position or nil
end

local function getWorkspacePlanters(zoneIndex)
	local result = { planters = {}, nectarPots = {} }

	local plantersFolder = Workspace:FindFirstChild("Planters")
	local candidates = {}
	if plantersFolder then
		for _, child in ipairs(plantersFolder:GetChildren()) do
			table.insert(candidates, child)
		end
	else
		for _, desc in ipairs(Workspace:GetDescendants()) do
			if desc:IsA("Model") and desc.Name:lower():find("planter") then
				table.insert(candidates, desc)
			end
		end
	end

	for _, planter in ipairs(candidates) do
		if planter:IsA("Model") then
			local pos = getPlanterPosition(planter)
			local field, containingFields
			if pos then
				field, containingFields = resolveFieldName(pos, zoneIndex)
			end

			local closestBulb = planter:FindFirstChild("Bulb", true)
			if not closestBulb then
				for _, desc in ipairs(planter:GetDescendants()) do
					if desc.Name == "GrowthPercent" and desc.Parent then
						closestBulb = desc.Parent
						break
					end
				end
			end

			local planterInfo = {
				name = planter.Name,
				displayName = getPlanterDisplayName(planter),
				path = getPath(planter),
				field = field,
				containingFields = containingFields,
				owner = getPlanterOwner(planter),
				attributes = planter:GetAttributes(),
			}

			if pos then
				planterInfo.position = { x = round(pos.X, 3), y = round(pos.Y, 3), z = round(pos.Z, 3) }
			end

			local growthValue = planter:FindFirstChild("GrowthPercent", true)
			if growthValue and growthValue:IsA("NumberValue") then
				planterInfo.growthPercent = growthValue.Value
			elseif closestBulb and closestBulb:FindFirstChild("GrowthPercent") and closestBulb.GrowthPercent:IsA("NumberValue") then
				planterInfo.growthPercent = closestBulb.GrowthPercent.Value
			end

			local timeRemaining = planter:FindFirstChild("TimeRemaining", true)
			if timeRemaining and timeRemaining:IsA("NumberValue") then
				planterInfo.timeRemaining = timeRemaining.Value
			end

			local nectar = planter:FindFirstChild("Nectar", true)
			if nectar and nectar:IsA("ValueBase") then
				planterInfo.nectar = nectar.Value
			end

			planterInfo.glittered = closestBulb and closestBulb:FindFirstChild("Sparkles") and closestBulb.Sparkles.Enabled or false
			planterInfo.puffshroom = closestBulb and closestBulb:FindFirstChild("PuffshroomSpores") and closestBulb.PuffshroomSpores.Enabled or false
			planterInfo.hasGui = closestBulb and closestBulb:FindFirstChild("Gui Attach") ~= nil or false
			planterInfo.isMine = planterInfo.owner == LocalPlayer.Name
				or planterInfo.owner == LocalPlayer.UserId
				or planterInfo.owner == tostring(LocalPlayer.UserId)

			table.insert(result.planters, planterInfo)
		end
	end

	table.sort(result.planters, function(a, b) return tostring(a.displayName) < tostring(b.displayName) end)

	local okNP, LocalNectarPots = safeRequire(ReplicatedStorage:FindFirstChild("LocalNectarPots"))
	if okNP and type(LocalNectarPots.GetTagPotData) == "function" then
		for _, tag in ipairs({"30Zone"}) do
			result.nectarPots[tag] = safeCall("LocalNectarPots.GetTagPotData." .. tag, function()
				return LocalNectarPots.GetTagPotData(tag)
			end)
		end
	end

	return result
end

-- ═══════════════════════════════════════════════════════════════════
-- Hive gathering (for upload compatibility)
-- ═══════════════════════════════════════════════════════════════════

local function extractCoordinate(label)
	if type(label) ~= "string" then return nil end
	return tonumber(label:match("^[xyXY](%d+)$"))
end

local function slotFromCoords(x, y)
	if not x or not y then return nil end
	return ((x - 1) * 10) + y
end

local function flattenHoneycomb(node, cells, nextSlot, coordState)
	if typeof(node) ~= "table" then return nextSlot end

	coordState = coordState or {}
	local beeType = node.BeeType or node.Type or node.Transform
	local level = node.Lvl or node.Level
	local gifted = node.Gifted == true
	if typeof(node.Traits) == "table" then
		if node.Traits.Gifted then
			gifted = true
		else
			for _, trait in pairs(node.Traits) do
				if tostring(trait) == "Gifted" then gifted = true; break end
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
			local nextCoords = { x = coordState.x, y = coordState.y }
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

local function gatherHive(clientCache)
	local hive = { cells = {} }

	if typeof(clientCache.Honeycomb) == "table" then
		local nextSlot = flattenHoneycomb(clientCache.Honeycomb, hive.cells, 1)
		hive.slotCount = tonumber(clientCache.UnlockedCells) or tonumber(clientCache.HiveSlots) or (nextSlot - 1)
	end

	if #hive.cells == 0 then
		local combs = Workspace:FindFirstChild("Honeycombs")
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

	table.sort(hive.cells, function(a, b) return (a.slot or 0) < (b.slot or 0) end)
	return hive
end

local function gatherBuffs(clientCache)
	local buffs = {}
	if clientCache.Transient and clientCache.Transient.Buffs then
		for name, data in pairs(clientCache.Transient.Buffs) do
			buffs[name] = data
		end
	end
	if clientCache.Flags then
		for _, flag in ipairs(clientCache.Flags) do
			if type(flag) == "string" and buffs[flag] == nil then
				buffs[flag] = true
			end
		end
	end
	return buffs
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

-- ═══════════════════════════════════════════════════════════════════
-- Sanitizer (convert Roblox types to JSON-safe)
-- ═══════════════════════════════════════════════════════════════════

local function convertKey(key)
	local keyType = typeof(key)
	if keyType == "string" or keyType == "number" or keyType == "boolean" then return tostring(key) end
	if keyType == "Instance" then return getPath(key) end
	return tostring(key)
end

local function isArray(tbl)
	local count = 0
	for key in pairs(tbl) do
		if type(key) ~= "number" then return false end
		count += 1
	end
	for i = 1, count do
		if tbl[i] == nil then return false end
	end
	return true
end

local function sanitize(value, seen, depth)
	seen = seen or {}
	depth = depth or 0
	if depth > 20 then return "<max_depth>" end

	local valueType = typeof(value)
	if value == nil then return nil end
	if valueType == "string" or valueType == "number" or valueType == "boolean" then return value end
	if valueType == "Vector3" then return { __type = "Vector3", X = value.X, Y = value.Y, Z = value.Z } end
	if valueType == "Vector2" then return { __type = "Vector2", X = value.X, Y = value.Y } end
	if valueType == "CFrame" then return { __type = "CFrame", components = { value:GetComponents() } } end
	if valueType == "Color3" then return { __type = "Color3", R = value.R, G = value.G, B = value.B } end
	if valueType == "UDim" then return { __type = "UDim", Scale = value.Scale, Offset = value.Offset } end
	if valueType == "UDim2" then return { __type = "UDim2", X = { Scale = value.X.Scale, Offset = value.X.Offset }, Y = { Scale = value.Y.Scale, Offset = value.Y.Offset } } end
	if valueType == "BrickColor" then return { __type = "BrickColor", Name = value.Name, Number = value.Number } end
	if valueType == "EnumItem" then return tostring(value) end
	if valueType == "Instance" then
		local data = { __type = "Instance", name = value.Name, className = value.ClassName, path = getPath(value), attributes = value:GetAttributes() }
		if value:IsA("ValueBase") then data.value = sanitize(value.Value, seen, depth + 1) end
		return data
	end
	if valueType == "function" or valueType == "RBXScriptConnection" then return tostring(value) end
	if valueType ~= "table" then return tostring(value) end

	if seen[value] then return "<cycle>" end
	seen[value] = true

	if isArray(value) then
		local arr = table.create(#value)
		for i = 1, #value do arr[i] = sanitize(value[i], seen, depth + 1) end
		seen[value] = nil
		return arr
	end

	local out = {}
	for key, v in pairs(value) do
		out[convertKey(key)] = sanitize(v, seen, depth + 1)
	end
	seen[value] = nil
	return out
end

-- ═══════════════════════════════════════════════════════════════════
-- Console output helpers
-- ═══════════════════════════════════════════════════════════════════

local function fmt(n)
	if type(n) ~= "number" then return tostring(n) end
	local abs = math.abs(n)
	if abs >= 1e15 then return string.format("%.2fq", n / 1e15)
	elseif abs >= 1e12 then return string.format("%.2ft", n / 1e12)
	elseif abs >= 1e9 then return string.format("%.2fb", n / 1e9)
	elseif abs >= 1e6 then return string.format("%.2fm", n / 1e6)
	elseif abs >= 1e3 then return string.format("%.2fk", n / 1e3) end
	return math.floor(n) == n and tostring(n) or string.format("%.2f", n)
end

local function line(label, value)
	print(string.format("  %-22s %s", label .. ":", tostring(value)))
end

local function section(title)
	print("")
	print(string.rep("=", 54))
	print("  " .. title)
	print(string.rep("=", 54))
end

-- ═══════════════════════════════════════════════════════════════════
-- Gather all data
-- ═══════════════════════════════════════════════════════════════════

function Tracker.Gather()
	local worldData, zoneIndex = getGlobalWorldData()
	local playerData = getPlayerLiveData()
	local statsData = getClientStatCacheData()
	local planterData = getWorkspacePlanters(zoneIndex)

	-- Get the raw client cache for backward-compatible fields
	local clientCache = (statsData.cache and statsData.cache.ok and statsData.cache.value) or {}

	local myPlanterCount = 0
	for _, planter in ipairs(planterData.planters) do
		if planter.isMine then myPlanterCount += 1 end
	end

	-- Simple planter name list for backward compat
	local planterNames = {}
	for _, planter in ipairs(planterData.planters) do
		if planter.isMine or planter.owner == nil then
			local name = planter.displayName or planter.name
			if name and not name:lower():find("bulb") then
				table.insert(planterNames, name)
			end
		end
	end

	local dump = {
		-- Upload metadata
		meta = {
			generated = DateTime.now():ToIsoDate(),
			timestampUnix = os.time(),
			timestampIso = DateTime.now():ToIsoDate(),
			placeId = game.PlaceId,
			gameId = game.GameId,
			jobId = game.JobId,
			player = LocalPlayer.Name,
			userId = LocalPlayer.UserId,
			key = PROVIDED_KEY,
			version = SITE_VERSION,
			uploadCount = uploadCount,
			uploadInterval = UPLOAD_INTERVAL,
			executor = identifyExecutorName(),
			hasClipboard = hasClipboard(),
		},

		-- Core stats (top-level for API compat)
		coreStats = playerData.coreStats or {},

		-- Full client cache (for backward compat with existing website)
		clientCache = clientCache,

		-- New: structured stats with interval backups & modifier caches
		stats = {
			cache = statsData.cache,
			intervalBackups = statsData.intervalBackups,
			summary = statsData.summary,
			derived = statsData.derived,
			perBucket = statsData.perBucket,
			remoteCalls = statsData.remoteCalls,
		},

		-- Hive data
		hive = gatherHive(clientCache),

		-- Buffs
		buffs = gatherBuffs(clientCache),

		-- Backpack / inventory
		backpack = gatherBackpack(),

		-- Quests
		quests = gatherQuests(),

		-- Planter names (backward compat, simple list)
		planters = planterNames,

		-- Detailed planter data (new format)
		planterDetails = planterData,

		-- Session data
		session = clientCache.SessionData or {},

		-- Player metadata
		player = playerData,

		-- World data
		world = {
			serverVersion = worldData.serverVersion,
			globalSettings = worldData.globalSettings,
			flowerZones = worldData.flowerZones,
		},

		-- Summary flags
		summary = {
			cacheLoaded = statsData.cache and statsData.cache.ok or false,
			workspacePlanterCount = #(planterData.planters or {}),
			myPlanterCount = myPlanterCount,
			flowerZoneCount = #(worldData.flowerZones or {}),
			hasTradeConfig = playerData.tradeConfig ~= nil,
			hasCoreStats = playerData.coreStats ~= nil,
		},
	}

	return dump
end

-- ═══════════════════════════════════════════════════════════════════
-- JSON / Clipboard
-- ═══════════════════════════════════════════════════════════════════

function Tracker.ToJSON(data)
	return HttpService:JSONEncode(sanitize(data))
end

function Tracker.Copy(data)
	local json = Tracker.ToJSON(data)
	return copyText(json)
end

-- ═══════════════════════════════════════════════════════════════════
-- Upload to website
-- ═══════════════════════════════════════════════════════════════════

function Tracker.Upload(dump)
	if not PROVIDED_KEY or tostring(PROVIDED_KEY) == "" then
		warn("[BSS Tracker] No API key set. Set APIKEY before running.")
		warn("[BSS Tracker] Example: APIKEY = \"your-key-here\"")
		return false, "missing API key"
	end

	uploadCount += 1
	dump.meta.uploadCount = uploadCount

	local json = Tracker.ToJSON(dump)

	local ok, result = pcall(function()
		return request({
			Url = UPLOAD_ENDPOINT,
			Method = "POST",
			Headers = {
				["Content-Type"] = "application/json",
				["Authorization"] = "Bearer " .. tostring(PROVIDED_KEY),
			},
			Body = json,
		})
	end)

	if ok and result and result.StatusCode then
		if result.StatusCode == 200 then
			print(string.format("[BSS Tracker] Upload #%d OK (HTTP %d) - %s", uploadCount, result.StatusCode, LocalPlayer.Name))
			return true
		else
			warn(string.format("[BSS Tracker] Upload #%d failed: HTTP %d", uploadCount, result.StatusCode))
			if result.Body then warn("[BSS Tracker] Response: " .. result.Body) end
			return false, "HTTP " .. tostring(result.StatusCode)
		end
	end

	warn("[BSS Tracker] Upload #" .. uploadCount .. " request failed: " .. tostring(result))
	return false, tostring(result)
end

-- ═══════════════════════════════════════════════════════════════════
-- Console dump
-- ═══════════════════════════════════════════════════════════════════

local function prettyConsoleDump(dump)
	section("Bee Swarm Tracker " .. SITE_VERSION)

	line("Player", dump.player.name)
	line("User ID", dump.player.userId)
	line("Place ID", dump.meta.placeId)
	line("Job ID", dump.meta.jobId)
	line("Timestamp", dump.meta.timestampIso)
	line("Executor", dump.meta.executor)
	line("API Key", PROVIDED_KEY and (string.sub(tostring(PROVIDED_KEY), 1, 8) .. "...") or "NOT SET")

	section("Core Stats")
	line("Honey", dump.coreStats and fmt(dump.coreStats.Honey) or "N/A")
	line("Pollen", dump.coreStats and fmt(dump.coreStats.Pollen) or "N/A")
	line("Capacity", dump.coreStats and fmt(dump.coreStats.Capacity) or "N/A")

	section("Hive")
	line("Bees", dump.hive and #dump.hive.cells or 0)
	line("Slots", dump.hive and dump.hive.slotCount or "N/A")

	section("Summary")
	line("Cache Loaded", dump.summary.cacheLoaded)
	line("My Planters", dump.summary.myPlanterCount)
	line("Flower Zones", dump.summary.flowerZoneCount)
	line("Upload Count", uploadCount)
	line("Upload Interval", UPLOAD_INTERVAL .. "s")
	line("Clipboard", dump.meta.hasClipboard)
end

-- ═══════════════════════════════════════════════════════════════════
-- Main entry point
-- ═══════════════════════════════════════════════════════════════════

function Tracker.Run()
	-- Initial gather and console print
	local dump = Tracker.Gather()
	prettyConsoleDump(dump)

	-- Copy to clipboard on first run
	local copied, method = Tracker.Copy(dump)
	if copied then
		print("\n[BSS Tracker] JSON copied to clipboard via " .. tostring(method))
	end

	-- Attempt first upload
	local uploadOk, uploadErr = Tracker.Upload(dump)
	if not uploadOk and PROVIDED_KEY then
		warn("[BSS Tracker] First upload failed: " .. tostring(uploadErr))
	end

	-- Store globally for manual access
	_G.BeeSwarmTracker = dump
	_G.CopyBeeSwarmTracker = function()
		local ok2, m = Tracker.Copy(_G.BeeSwarmTracker)
		if ok2 then print("[BSS Tracker] Copied via " .. tostring(m))
		else warn("[BSS Tracker] Copy failed: " .. tostring(m)) end
	end
	_G.GetBeeSwarmTrackerJSON = function()
		return Tracker.ToJSON(_G.BeeSwarmTracker)
	end
	_G.UploadBeeSwarmTracker = function()
		return Tracker.Upload(_G.BeeSwarmTracker)
	end

	-- Auto-upload loop
	if PROVIDED_KEY and tostring(PROVIDED_KEY) ~= "" then
		print(string.format("\n[BSS Tracker] Auto-upload enabled (every %ds to %s)", UPLOAD_INTERVAL, BASE_URL))

		task.spawn(function()
			while true do
				task.wait(UPLOAD_INTERVAL)
				local ok2, err = pcall(function()
					local newDump = Tracker.Gather()
					_G.BeeSwarmTracker = newDump
					Tracker.Upload(newDump)
				end)
				if not ok2 then
					warn("[BSS Tracker] Upload loop error: " .. tostring(err))
				end
			end
		end)
	else
		print("\n[BSS Tracker] Auto-upload DISABLED (no API key)")
		print("[BSS Tracker] To enable: set APIKEY = \"your-key\" before running")
		print("[BSS Tracker] Get a key at " .. BASE_URL .. "/settings")
	end

	return dump
end

return Tracker.Run()
