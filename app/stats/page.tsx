"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/app-shell";
import { LoadingState } from "@/components/empty-state";
import { useAccount, useAccountPayloadDetail, useAccounts, usePlanters } from "@/lib/firebase-hooks";
import { cn, formatNumber, formatTime } from "@/lib/utils";
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import {
  BarChart3,
  ChevronDown,
  Check,
  Users,
  Zap,
  Target,
  Flower2,
  TrendingUp,
  Activity,
  Database,
  Skull,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getBuffIconAsset, getPlanterAsset } from "@/lib/asset-paths";

type UploadSample = {
  time: string;
  timestamp: number;
  honeyTotal: number;
  sessionHoney: number;
  backpack: number;
  honeyPerSec: number;
};

type ChartSample = {
  time: string;
  timestamp: number;
  honeyPerSec: number;
  backpack: number;
  honey: number;
};

type DistributionEntry = {
  name: string;
  value: number;
  color: string;
  time: string;
};

type BuffTrack = {
  name: string;
  color: string;
  mode: "stack" | "toggle";
  max: number;
  value: number;
  label: string;
};

type StackBuffDisplay = {
  name: string;
  color: string;
  value: number;
  max: number;
};

const SESSION_SAMPLE_INTERVAL_MS = 1000;
const MAX_SESSION_POINTS = 3600;

const BUFF_TRACK_DEFS = [
  { name: "Blue Boost", color: "#3b82f6", mode: "stack", max: 10 },
  { name: "White Boost", color: "#d1d5db", mode: "stack", max: 10 },
  { name: "Red Boost", color: "#ef4444", mode: "stack", max: 10 },
  { name: "Haste", color: "#f8fafc", mode: "stack", max: 10 },
  { name: "Focus", color: "#84cc16", mode: "stack", max: 10 },
  { name: "Bomb Combo", color: "#eab308", mode: "stack", max: 10 },
  { name: "Balloon Aura", color: "#f59e0b", mode: "stack", max: 10 },
  { name: "Inspire", color: "#22c55e", mode: "stack", max: 10 },
  { name: "Reindeer Guidance", color: "#0ea5e9", mode: "stack", max: 10 },
  { name: "Pollen Mark", color: "#d97706", mode: "toggle", max: 1 },
  { name: "Honey Mark", color: "#eab308", mode: "toggle", max: 1 },
  { name: "Festive Mark", color: "#dc2626", mode: "toggle", max: 1 },
  { name: "Scorching Star", color: "#b91c1c", mode: "toggle", max: 1 },
  { name: "Melody", color: "#f3f4f6", mode: "toggle", max: 1 },
  { name: "Bear Morph", color: "#b45309", mode: "toggle", max: 1 },
  { name: "Baby Love", color: "#67e8f9", mode: "toggle", max: 1 },
  { name: "Jelly Bean Sharing", color: "#ec4899", mode: "toggle", max: 1 },
  { name: "Guiding Star Aura", color: "#fde68a", mode: "toggle", max: 1 },
] as const;

const STACK_PANEL_DEFS = [
  { name: "Wealth Clock", color: "#f59e0b", max: 5 },
  { name: "Balloon Blessing", color: "#3b82f6", max: 100 },
  { name: "Tide Power", color: "#06b6d4", max: 500 },
  { name: "Bubble Bloat", color: "#22c55e", max: 100 },
  { name: "Mondo Chick Blessing", color: "#fb7185", max: 25 },
] as const;

export default function StatsPage() {
  return <StatsView />;
}

function getSessionStorageKey(accountId: string, sessionStartedAt?: string | null) {
  return `hivetracker:stats-session:${accountId}:${sessionStartedAt || "unknown"}`;
}

function loadStoredSamples(accountId: string, sessionStartedAt?: string | null): UploadSample[] {
  if (typeof window === "undefined" || !accountId) return [];
  try {
    const raw = window.localStorage.getItem(getSessionStorageKey(accountId, sessionStartedAt));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredSamples(accountId: string, sessionStartedAt: string | null | undefined, samples: UploadSample[]) {
  if (typeof window === "undefined" || !accountId) return;
  try {
    window.localStorage.setItem(getSessionStorageKey(accountId, sessionStartedAt), JSON.stringify(samples));
  } catch {
    // Ignore storage failures.
  }
}

function formatClock(seconds: number) {
  const hours = Math.floor(seconds / 3600).toString().padStart(2, "0");
  const minutes = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}:${secs}`;
}

function formatCompactValue(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "0";
  return formatNumber(value);
}

function getCollectibles(payload: any) {
  return payload?.clientCache?.Totals?.Collectibles || {};
}

function getKills(payload: any) {
  return payload?.clientCache?.Totals?.Kills || payload?.clientCache?.Kills || {};
}

function getSessionSeconds(account: any) {
  return Number(account?.uptime || account?.sessionTime || 0);
}

function estimateDistribution(samples: ChartSample[], totalSeconds: number): DistributionEntry[] {
  if (!samples.length || totalSeconds <= 0) {
    return [
      { name: "Gather", value: 0, color: "#22c55e", time: "00:00:00" },
      { name: "Convert", value: 0, color: "#f59e0b", time: "00:00:00" },
      { name: "Other", value: 0, color: "#64748b", time: "00:00:00" },
    ];
  }

  let gatherSeconds = 0;
  let convertSeconds = 0;
  let otherSeconds = 0;

  for (let i = 1; i < samples.length; i += 1) {
    const prev = samples[i - 1];
    const current = samples[i];
    const delta = Math.max(1, Math.round((current.timestamp - prev.timestamp) / 1000));

    if (prev.backpack >= 90) {
      convertSeconds += delta;
    } else if (prev.honeyPerSec > 0 || prev.backpack > 5) {
      gatherSeconds += delta;
    } else {
      otherSeconds += delta;
    }
  }

  const assigned = gatherSeconds + convertSeconds + otherSeconds;
  if (assigned < totalSeconds) {
    otherSeconds += totalSeconds - assigned;
  }

  const gatherPercent = Math.round((gatherSeconds / totalSeconds) * 100);
  const convertPercent = Math.round((convertSeconds / totalSeconds) * 100);
  const otherPercent = Math.max(0, 100 - gatherPercent - convertPercent);

  return [
    { name: "Gather", value: gatherPercent, color: "#22c55e", time: formatClock(gatherSeconds) },
    { name: "Convert", value: convertPercent, color: "#f59e0b", time: formatClock(convertSeconds) },
    { name: "Other", value: otherPercent, color: "#64748b", time: formatClock(otherSeconds) },
  ];
}

function collectModifierSources(payload: any) {
  const sources = new Map<string, number>();
  const modifiers = payload?.clientCache?.Modifiers || {};

  Object.values(modifiers).forEach((group: any) => {
    Object.values(group || {}).forEach((entry: any) => {
      const mods = Array.isArray(entry?.Mods) ? entry.Mods : [];
      mods.forEach((modifier: any) => {
        const source = String(modifier?.Src || "").trim();
        if (!source) return;
        const lower = source.toLowerCase();
        const combo = Number(modifier?.Combo);
        const stackValue = Number(modifier?.Value);
        const existing = sources.get(lower) || 0;
        let next = existing || 1;
        if (Number.isFinite(combo) && combo > 0) next = Math.max(next, combo);
        if (Number.isFinite(stackValue) && stackValue > 0 && stackValue <= 1000) next = Math.max(next, stackValue);
        sources.set(lower, next);
      });
    });
  });

  return sources;
}

function getBuffTracks(payload: any): BuffTrack[] {
  const sources = collectModifierSources(payload);
  const modifierCache = payload?.clientCache?.ModifierCaches?.Value || {};
  const getSourceValue = (...patterns: string[]) => {
    for (const [source, value] of sources.entries()) {
      if (patterns.some((pattern) => source.includes(pattern))) return Number(value || 0);
    }
    return 0;
  };
  const hasSource = (...patterns: string[]) => getSourceValue(...patterns) > 0;
  const cap = (value: number, max: number) => Math.max(0, Math.min(max, Math.round(value)));

  return BUFF_TRACK_DEFS.map((def) => {
    let value = 0;
    if (def.name === "Blue Boost") value = cap(getSourceValue("blue boost"), 10);
    else if (def.name === "White Boost") value = cap(getSourceValue("white boost"), 10);
    else if (def.name === "Red Boost") value = cap(getSourceValue("red boost"), 10);
    else if (def.name === "Haste") value = cap(getSourceValue("haste"), 10);
    else if (def.name === "Focus") value = cap(getSourceValue("focus"), 10);
    else if (def.name === "Bomb Combo") value = cap(getSourceValue("bomb combo"), 10);
    else if (def.name === "Balloon Aura") value = cap(getSourceValue("balloon aura"), 10);
    else if (def.name === "Inspire") value = cap(getSourceValue("inspire"), 10);
    else if (def.name === "Reindeer Guidance") value = cap(getSourceValue("reindeer guidance"), 10);
    else if (def.name === "Pollen Mark") value = hasSource("pollen mark") ? 1 : 0;
    else if (def.name === "Honey Mark") value = hasSource("honey mark") ? 1 : 0;
    else if (def.name === "Festive Mark") value = hasSource("festive mark") ? 1 : 0;
    else if (def.name === "Scorching Star") value = hasSource("scorching star") ? 1 : 0;
    else if (def.name === "Melody") value = hasSource("melody") ? 1 : 0;
    else if (def.name === "Bear Morph") value = hasSource("bear morph") || String(modifierCache?.Morph?._ || "").toLowerCase().includes("bear") ? 1 : 0;
    else if (def.name === "Baby Love") value = hasSource("baby love") ? 1 : 0;
    else if (def.name === "Jelly Bean Sharing") value = hasSource("jelly bean") ? 1 : 0;
    else if (def.name === "Guiding Star Aura") value = hasSource("guiding star") ? 1 : 0;

    return def.mode === "toggle"
      ? { ...def, value: value > 0 ? 1 : 0, label: value > 0 ? "On" : "Off" }
      : { ...def, value, label: `x${Math.max(0, Math.min(def.max, value))}` };
  });
}

function getStackPanelData(payload: any): StackBuffDisplay[] {
  const valueCache = payload?.clientCache?.ModifierCaches?.Value || {};
  const sources = collectModifierSources(payload);
  const collectibles = getCollectibles(payload);
  const getSourceValue = (...patterns: string[]) => {
    for (const [source, value] of sources.entries()) {
      if (patterns.some((pattern) => source.includes(pattern))) return Number(value || 0);
    }
    return 0;
  };

  return STACK_PANEL_DEFS.map((entry) => {
    let value = 0;
    if (entry.name === "Wealth Clock") {
      const uses = Number(payload?.clientCache?.ToyUses?.["Wealth Clock"] || 0);
      value = Math.max(0, Math.min(entry.max, uses > 0 ? uses % 6 : 0));
    } else if (entry.name === "Balloon Blessing") {
      value = Math.max(0, Math.min(entry.max, Math.round(Number(valueCache?.BalloonBlessing?._ || getSourceValue("balloon blessing") || 0))));
    } else if (entry.name === "Tide Power") {
      value = Math.max(0, Math.min(entry.max, Math.round(Number(valueCache?.TidePower?._ || getSourceValue("tide power") || 0))));
    } else if (entry.name === "Bubble Bloat") {
      value = Math.max(0, Math.min(entry.max, Math.round(Number(valueCache?.BubbleBloat?._ || getSourceValue("bubble bloat") || 0))));
    } else if (entry.name === "Mondo Chick Blessing") {
      value = Math.max(0, Math.min(entry.max, Math.round(Number(getSourceValue("mondo chick blessing") || collectibles["Mondo Chick Blessing"] || 0))));
    }
    return { ...entry, value };
  });
}

function buildLiveSamples(uploadSamples: UploadSample[], now: number, isOnline: boolean): ChartSample[] {
  if (!uploadSamples.length) return [];

  const base = uploadSamples.map((sample) => ({
    time: sample.time,
    timestamp: sample.timestamp,
    honeyPerSec: sample.honeyPerSec,
    backpack: sample.backpack,
    honey: sample.sessionHoney,
  }));

  if (!isOnline) return base.slice(-MAX_SESSION_POINTS);

  const last = uploadSamples[uploadSamples.length - 1];
  const previous = uploadSamples.length > 1 ? uploadSamples[uploadSamples.length - 2] : null;
  const inferredRate = previous
    ? Math.max(0, (last.sessionHoney - previous.sessionHoney) / Math.max(1, Math.round((last.timestamp - previous.timestamp) / 1000)))
    : Math.max(0, last.honeyPerSec);

  let cursor = last.timestamp + SESSION_SAMPLE_INTERVAL_MS;
  while (cursor <= now) {
    const elapsedSeconds = Math.max(0, Math.round((cursor - last.timestamp) / 1000));
    base.push({
      time: new Date(cursor).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      timestamp: cursor,
      honeyPerSec: inferredRate,
      backpack: last.backpack,
      honey: last.sessionHoney + (inferredRate * elapsedSeconds),
    });
    cursor += SESSION_SAMPLE_INTERVAL_MS;
  }

  return base.slice(-MAX_SESSION_POINTS);
}

function StatsView() {
  const { selectedAccountId, setSelectedAccountId } = useApp();
  const { accounts, loading: accountsLoading } = useAccounts();
  const { account, loading: accountLoading } = useAccount(selectedAccountId || "");
  const { detail, payload } = useAccountPayloadDetail(selectedAccountId || "");
  const { planters } = usePlanters(selectedAccountId || "");
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [uploadSamples, setUploadSamples] = useState<UploadSample[]>([]);
  const [now, setNow] = useState(Date.now());

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
  const sessionStartedAt = detail?.summary?.sessionStartedAt || null;
  const loading = accountsLoading || accountLoading;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedAccountId) {
      setUploadSamples([]);
      return;
    }
    setUploadSamples(loadStoredSamples(selectedAccountId, sessionStartedAt));
  }, [selectedAccountId, sessionStartedAt]);

  useEffect(() => {
    if (!selectedAccountId || !account) return;

    const currentHoney = Number(payload?.coreStats?.Honey || account.honey || 0);
    const capacity = Number(payload?.coreStats?.Capacity || 0);
    const pollen = Number(payload?.coreStats?.Pollen || 0);
    const backpackPercent = capacity > 0 ? Math.max(0, Math.min(100, (pollen / capacity) * 100)) : 0;
    const sample: UploadSample = {
      time: new Date(now).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      timestamp: now,
      honeyTotal: currentHoney,
      sessionHoney: Number(account.sessionHoney || 0),
      backpack: Math.round(backpackPercent),
      honeyPerSec: Math.max(0, Number(account.honeyPerHour || 0) / 3600),
    };

    setUploadSamples((current) => {
      const last = current[current.length - 1];
      if (last && Math.abs(last.honeyTotal - sample.honeyTotal) < 1 && Math.abs(last.backpack - sample.backpack) < 1 && (now - last.timestamp) < 5000) {
        return current;
      }
      if (last && Math.abs(last.honeyTotal - sample.honeyTotal) < 1 && Math.abs(last.sessionHoney - sample.sessionHoney) < 1 && (now - last.timestamp) < 25000) {
        return current;
      }
      const next = [...current, sample].slice(-MAX_SESSION_POINTS);
      saveStoredSamples(selectedAccountId, sessionStartedAt, next);
      return next;
    });
  }, [selectedAccountId, sessionStartedAt, account?.honey, account?.sessionHoney, account?.honeyPerHour, payload?.coreStats?.Honey, payload?.coreStats?.Pollen, payload?.coreStats?.Capacity, now]);

  const chartSamples = useMemo(() => buildLiveSamples(uploadSamples, now, !!account?.isOnline), [uploadSamples, now, account?.isOnline]);
  const lastHourSamples = useMemo(() => chartSamples.filter((sample) => (now - sample.timestamp) <= 60 * 60 * 1000), [chartSamples, now]);
  const sessionSamples = chartSamples;

  const lastHourTrend = useMemo(() => {
    if (!lastHourSamples.length) return [];
    const first = lastHourSamples[0].honey;
    return lastHourSamples.map((sample) => ({ time: sample.time, honey: Math.max(0, sample.honey - first) }));
  }, [lastHourSamples]);

  const sessionTrend = useMemo(() => sessionSamples.map((sample) => ({ time: sample.time, honey: Math.max(0, sample.honey) })), [sessionSamples]);

  const currentHoney = Number(payload?.coreStats?.Honey || account?.honey || 0);
  const sessionHoney = Number(account?.sessionHoney || 0);
  const sessionTime = getSessionSeconds(account);
  const lastHourHoney = useMemo(() => {
    if (!lastHourSamples.length) return 0;
    return Math.max(0, lastHourSamples[lastHourSamples.length - 1].honey - lastHourSamples[0].honey);
  }, [lastHourSamples]);
  const lastHourDuration = useMemo(() => {
    if (lastHourSamples.length < 2) return 0;
    return Math.max(1, Math.round((lastHourSamples[lastHourSamples.length - 1].timestamp - lastHourSamples[0].timestamp) / 1000));
  }, [lastHourSamples]);

  const hourlyAverage = lastHourDuration > 0
    ? Math.round(lastHourHoney / (lastHourDuration / 3600))
    : Number(account?.honeyPerHour || 0);

  const sessionStats = {
    currentHoney: currentHoney > 0 ? formatCompactValue(currentHoney) : "No data",
    sessionHoney: sessionHoney > 0 ? formatCompactValue(sessionHoney) : "No data",
    sessionTime: sessionTime > 0 ? formatTime(sessionTime) : "No data",
    honeyEarned: lastHourHoney > 0 ? formatCompactValue(lastHourHoney) : "No data",
    hourlyAverage: hourlyAverage > 0 ? formatCompactValue(hourlyAverage) : "No data",
  };

  const lastHourDistribution = useMemo(() => estimateDistribution(lastHourSamples, lastHourDuration || Math.min(3600, sessionTime)), [lastHourSamples, lastHourDuration, sessionTime]);
  const sessionDistribution = useMemo(() => estimateDistribution(sessionSamples, sessionTime), [sessionSamples, sessionTime]);
  const buffTracks = useMemo(() => getBuffTracks(payload), [payload]);
  const stackPanelData = useMemo(() => getStackPanelData(payload), [payload]);

  const nectarProgress = useMemo(() => {
    const order = [
      { type: "comforting", name: "COM", color: "#f59e0b" },
      { type: "motivating", name: "MOT", color: "#ef4444" },
      { type: "satisfying", name: "SAT", color: "#3b82f6" },
      { type: "refreshing", name: "REF", color: "#06b6d4" },
      { type: "invigorating", name: "INV", color: "#22c55e" },
    ] as const;
    return order.map((entry) => {
      const active = (account?.nectars || []).find((nectar) => nectar.type === entry.type);
      const leftPercent = active && active.totalTime > 0 ? Math.round((active.timeRemaining / active.totalTime) * 100) : 0;
      return { ...entry, percent: leftPercent };
    });
  }, [account?.nectars]);

  const statRows = useMemo(() => {
    const kills = getKills(payload);
    const collectibles = getCollectibles(payload);
    const bossNames = ["King Beetle", "Tunnel Bear", "Mondo Chick", "Coconut Crab", "Stump Snail", "Commando Chick"];
    const excludedBugNames = new Set([...bossNames, "Vicious Bee", "Gifted Vicious Bee", "Windy Bee"]);
    const totalBossKills = bossNames.reduce((sum, key) => sum + Number(kills[key] || 0), 0);
    const totalWindyKills = Number(kills["Windy Bee"] || 0);
    const totalViciousKills = Number(kills["Vicious Bee"] || 0) + Number(kills["Gifted Vicious Bee"] || 0);
    const totalBugKills = Object.entries(kills).reduce((sum, [key, value]) => excludedBugNames.has(key) ? sum : sum + Number(value || 0), 0);
    const questsDone = Array.isArray(payload?.clientCache?.Quests?.Completed) ? payload.clientCache.Quests.Completed.length : 0;
    const disconnects = Number(payload?.clientCache?.Sessions || 0) > 0 ? Math.max(0, Number(payload.clientCache.Sessions) - 1) : 0;
    const totalPlanters = Number(payload?.clientCache?.Totals?.PlanterDataCreated || payload?.clientCache?.Totals?.Planter || 0);
    const collectedTickets = Number(collectibles?.Ticket || payload?.clientCache?.Eggs?.Ticket || 0);

    return [
      { name: "Quests Done", value: questsDone },
      { name: "Total Boss Kills", value: totalBossKills },
      { name: "Total Windy Kills", value: totalWindyKills },
      { name: "Total Planters", value: totalPlanters },
      { name: "Total Bug Kills", value: totalBugKills },
      { name: "Disconnects", value: disconnects },
      { name: "Total Vicious Kills", value: totalViciousKills },
      { name: "Collected Tickets", value: collectedTickets },
    ];
  }, [payload]);

  if (!selectedAccountId) {
    return (
      <motion.div className="space-y-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Stats &amp; Graphs</h1>
          <p className="text-muted-foreground mt-1">View detailed statistics and performance graphs</p>
        </div>
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <BarChart3 className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">Select an Account</h3>
          <p className="text-muted-foreground text-center mb-6 max-w-md">Choose an account to view detailed statistics and graphs</p>
          <AccountDialog open={accountDialogOpen} onOpenChange={setAccountDialogOpen} accounts={accounts} selectedAccountId={selectedAccountId} onSelect={setSelectedAccountId} />
        </div>
      </motion.div>
    );
  }

  if (loading) {
    return <LoadingState message="Loading stats..." />;
  }

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <motion.div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Stats &amp; Graphs</h1>
          <p className="text-muted-foreground mt-1">Viewing stats for <span className="text-foreground font-medium">{selectedAccount?.name}</span></p>
        </div>
        <AccountDialog open={accountDialogOpen} onOpenChange={setAccountDialogOpen} accounts={accounts} selectedAccountId={selectedAccountId} triggerLabel={selectedAccount?.name || "Select Account"} onSelect={setSelectedAccountId} />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ChartCard title="HONEY/SEC" icon={<TrendingUp className="h-5 w-5 text-primary" />}>
            <ChartArea data={lastHourSamples} dataKey="honeyPerSec" gradientId="honeyGradient" stroke="#98fb70" />
          </ChartCard>
          <ChartCard title="BACKPACK" icon={<Activity className="h-5 w-5 text-primary" />}>
            <ChartArea data={lastHourSamples} dataKey="backpack" gradientId="backpackGradient" stroke="#22c55e" domain={[0, 100]} />
          </ChartCard>
          <BuffUptimeCard buffTracks={buffTracks} />
        </div>

        <div className="space-y-6">
          <SummaryCard title="LAST HOUR" primaryLabel="Honey Earned" primaryValue={sessionStats.honeyEarned} secondaryLabel="Hourly Average" secondaryValue={sessionStats.hourlyAverage} distribution={lastHourDistribution} trend={lastHourTrend} trendColor="#98fb70" />
          <SessionCard sessionStats={sessionStats} distribution={sessionDistribution} trend={sessionTrend} />
          <BuffsPanel stackPanelData={stackPanelData} nectarProgress={nectarProgress} />
          <PlantersCard planters={planters} />
          <StatsCard rows={statRows} />
        </div>
      </div>

      <HistoricalStatsSection payload={payload} />
    </motion.div>
  );
}

function ChartCard({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <motion.div className="p-4 rounded-xl bg-card border border-border" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <div className="flex items-center gap-2 mb-4">{icon}<h2 className="font-bold text-foreground">{title}</h2></div>
      <div className="h-64">{children}</div>
    </motion.div>
  );
}

function ChartArea({ data, dataKey, gradientId, stroke, domain }: { data: any[]; dataKey: string; gradientId: string; stroke: string; domain?: [number, number] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={stroke} stopOpacity={0.45} />
            <stop offset="95%" stopColor={stroke} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
        <XAxis dataKey="time" stroke="#666" fontSize={10} />
        <YAxis stroke="#666" fontSize={10} domain={domain} />
        <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #333" }} labelStyle={{ color: "#fff" }} />
        <Area type="monotone" dataKey={dataKey} stroke={stroke} fill={`url(#${gradientId})`} strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function BuffUptimeCard({ buffTracks }: { buffTracks: BuffTrack[] }) {
  return (
    <motion.div className="p-4 rounded-xl bg-card border border-border" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <div className="flex items-center gap-2 mb-4"><Zap className="h-5 w-5 text-primary" /><h2 className="font-bold text-foreground">BUFF UPTIME</h2></div>
      <div className="space-y-3">
        {buffTracks.map((buff, index) => (
          <motion.div key={buff.name} className="flex items-center gap-3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: index * 0.03 }}>
            <div className="flex items-center gap-2 w-36 shrink-0">
              {getBuffIconAsset(buff.name) ? (
                <img src={getBuffIconAsset(buff.name)!} alt={buff.name} className="h-5 w-5 object-contain shrink-0" />
              ) : (
                <div className="h-5 w-5 rounded shrink-0" style={{ backgroundColor: `${buff.color}30` }} />
              )}
              <span className="text-sm text-muted-foreground truncate">{buff.name}</span>
            </div>
            <div className="flex-1 h-5 rounded bg-muted overflow-hidden">
              <motion.div className="h-full rounded" style={{ backgroundColor: buff.color }} initial={{ width: 0 }} animate={{ width: `${buff.mode === "toggle" ? (buff.value ? 100 : 0) : ((buff.value / buff.max) * 100)}%` }} transition={{ duration: 0.4 }} />
            </div>
            <span className="text-xs font-medium text-foreground w-14 text-right">{buff.label}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function SummaryCard({
  title,
  primaryLabel,
  primaryValue,
  secondaryLabel,
  secondaryValue,
  distribution,
  trend,
  trendColor,
}: {
  title: string;
  primaryLabel: string;
  primaryValue: string;
  secondaryLabel: string;
  secondaryValue: string;
  distribution: DistributionEntry[];
  trend: Array<{ time: string; honey: number }>;
  trendColor: string;
}) {
  return (
    <motion.div className="p-4 rounded-xl bg-card border border-border" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
      <h3 className="font-bold text-foreground text-center mb-4">{title}</h3>
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">{primaryLabel}</span><span className="text-red-400 font-medium">{primaryValue}</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">{secondaryLabel}</span><span className="text-emerald-400 font-medium">{secondaryValue}</span></div>
      </div>
      <div className="flex items-center gap-4 mb-4">
        <div className="h-24 w-24">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={distribution} cx="50%" cy="50%" innerRadius={25} outerRadius={40} paddingAngle={2} dataKey="value">
                {distribution.map((entry, index) => <Cell key={`${title}-${index}`} fill={entry.color} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex-1 space-y-1">
          {distribution.map((item) => (
            <div key={`${title}-${item.name}`} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} /><span className="text-muted-foreground">{item.name}</span></div>
              <div className="flex items-center gap-2"><span className="text-foreground">{item.time}</span><span className="text-muted-foreground">{item.value}%</span></div>
            </div>
          ))}
        </div>
      </div>
      <div className="h-24">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend}>
            <defs>
              <linearGradient id={`${title}-trend`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={trendColor} stopOpacity={0.4} />
                <stop offset="95%" stopColor={trendColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" stroke="#666" fontSize={8} tickLine={false} axisLine={false} />
            <YAxis stroke="#666" fontSize={8} tickLine={false} axisLine={false} width={30} />
            <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #333", fontSize: 10 }} labelStyle={{ color: "#fff" }} />
            <Area type="monotone" dataKey="honey" stroke={trendColor} fill={`url(#${title}-trend)`} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

function SessionCard({
  sessionStats,
  distribution,
  trend,
}: {
  sessionStats: { currentHoney: string; sessionHoney: string; sessionTime: string };
  distribution: DistributionEntry[];
  trend: Array<{ time: string; honey: number }>;
}) {
  return (
    <motion.div className="p-4 rounded-xl bg-card border border-border" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
      <h3 className="font-bold text-foreground text-center mb-4">SESSION</h3>
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Current Honey</span><span className="text-foreground font-medium">{sessionStats.currentHoney}</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Session Honey</span><span className="text-foreground font-medium">{sessionStats.sessionHoney}</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Session Time</span><span className="text-foreground font-medium">{sessionStats.sessionTime}</span></div>
      </div>
      <div className="flex items-center gap-4 mb-4">
        <div className="h-24 w-24">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={distribution} cx="50%" cy="50%" innerRadius={25} outerRadius={40} paddingAngle={2} dataKey="value">
                {distribution.map((entry, index) => <Cell key={`session-card-${index}`} fill={entry.color} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex-1 space-y-1">
          {distribution.map((item) => (
            <div key={`session-card-${item.name}`} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} /><span className="text-muted-foreground">{item.name}</span></div>
              <div className="flex items-center gap-2"><span className="text-foreground">{item.time}</span><span className="text-muted-foreground">{item.value}%</span></div>
            </div>
          ))}
        </div>
      </div>
      <div className="h-24">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend}>
            <defs>
              <linearGradient id="session-card-trend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" stroke="#666" fontSize={8} tickLine={false} axisLine={false} />
            <YAxis stroke="#666" fontSize={8} tickLine={false} axisLine={false} width={30} />
            <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #333", fontSize: 10 }} labelStyle={{ color: "#fff" }} />
            <Area type="monotone" dataKey="honey" stroke="#3b82f6" fill="url(#session-card-trend)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

function BuffsPanel({ stackPanelData, nectarProgress }: { stackPanelData: StackBuffDisplay[]; nectarProgress: Array<{ name: string; color: string; percent: number }> }) {
  return (
    <motion.div className="p-4 rounded-xl bg-card border border-border" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
      <h3 className="font-bold text-foreground text-center mb-4">BUFFS</h3>
      <div className="grid grid-cols-5 gap-2 mb-4">
        {stackPanelData.map((entry) => (
          <div key={entry.name} className="rounded-xl border border-border bg-muted/40 p-2 text-center">
            <div className="h-10 w-10 rounded-full mx-auto mb-2 border-2 flex items-center justify-center overflow-hidden" style={{ borderColor: entry.color, color: entry.color }}>
              {getBuffIconAsset(entry.name) ? (
                <img src={getBuffIconAsset(entry.name)!} alt={entry.name} className="h-7 w-7 object-contain" />
              ) : (
                <span className="text-xs font-bold">{entry.value}</span>
              )}
            </div>
            <div className="text-[10px] font-bold mb-0.5" style={{ color: entry.color }}>{entry.value}</div>
            <div className="text-[10px] text-muted-foreground leading-tight">{entry.name}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-2">
        {nectarProgress.map((nectar, index) => (
          <motion.div key={nectar.name} className="flex flex-col items-center" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: index * 0.05 }}>
            <div className="relative h-12 w-12 mb-1">
              <svg className="h-12 w-12 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" fill="none" stroke="#333" strokeWidth="3" />
                <motion.circle cx="18" cy="18" r="15" fill="none" stroke={nectar.color} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${nectar.percent}, 100`} initial={{ strokeDasharray: "0, 100" }} animate={{ strokeDasharray: `${nectar.percent}, 100` }} transition={{ duration: 0.8 }} />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-foreground">{nectar.percent}%</span>
            </div>
            <span className="text-[10px] text-muted-foreground">{nectar.name}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function PlantersCard({ planters }: { planters: Array<{ id: string; field?: string; name: string; timeRemaining: number }> }) {
  return (
    <motion.div className="p-4 rounded-xl bg-card border border-border" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
      <div className="flex items-center justify-center gap-2 mb-4"><Flower2 className="h-4 w-4 text-primary" /><h3 className="font-bold text-foreground">PLANTERS</h3></div>
      <div className="grid grid-cols-3 gap-2">
        {planters.slice(0, 3).map((planter, index) => {
          const planterImg = getPlanterAsset(planter.name);
          return (
            <motion.div key={planter.id} className="flex flex-col items-center p-2 rounded-lg bg-muted/50" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: index * 0.05 }}>
              {planterImg ? (
                <img src={planterImg} alt={planter.name} className="h-8 w-8 object-contain mb-1" />
              ) : (
                <Flower2 className="h-6 w-6 text-primary mb-1" />
              )}
              <span className="text-[10px] font-medium text-foreground truncate w-full text-center">{planter.field || planter.name}</span>
              <span className="text-[10px] text-muted-foreground">{formatTime(planter.timeRemaining)}</span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

function StatsCard({ rows }: { rows: Array<{ name: string; value: number }> }) {
  return (
    <motion.div className="p-4 rounded-xl bg-card border border-border" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
      <div className="flex items-center justify-center gap-2 mb-4"><Target className="h-4 w-4 text-primary" /><h3 className="font-bold text-foreground">STATS</h3></div>
      <div className="space-y-2">
        {rows.map((stat, index) => (
          <motion.div key={stat.name} className="flex items-center justify-between text-sm" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: index * 0.03 }}>
            <span className="text-muted-foreground">{stat.name}</span>
            <div className="flex items-center gap-2"><span className="font-medium text-foreground">{stat.value.toLocaleString()}</span><span className="text-xs text-muted-foreground">-</span></div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Historical Stats ──────────────────────────────────────────────────────

type IntervalType = "Hour" | "Day" | "Week" | "Month";

function getIntervalTotals(payload: any, interval: IntervalType) {
  return (
    payload?.stats?.intervalBackups?.value?.[interval]?.Stats?.Totals ||
    (interval === "Day" ? payload?.clientCache?.Totals : null) ||
    {}
  );
}

function HistoricalStatsSection({ payload }: { payload: any }) {
  const [activeInterval, setActiveInterval] = useState<IntervalType>("Day");

  const intervals: IntervalType[] = ["Hour", "Day", "Week", "Month"];

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="flex items-center gap-3">
        <Database className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-bold text-foreground">Historical Stats</h2>
        <div className="flex gap-1 ml-auto">
          {intervals.map((interval) => (
            <button
              key={interval}
              onClick={() => setActiveInterval(interval)}
              className={cn(
                "px-3 py-1 text-xs font-medium rounded-md transition-all",
                activeInterval === interval
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {interval}
            </button>
          ))}
        </div>
      </div>
      <HistoricalStatsPanel interval={activeInterval} payload={payload} />
    </motion.div>
  );
}

function HistoricalStatsPanel({ interval, payload }: { interval: IntervalType; payload: any }) {
  const totals = getIntervalTotals(payload, interval);
  const farmedHoney = Number(totals?.FarmedHoney || 0);
  const pollen = totals?.Pollen || {};
  const pollenTotal = Number(pollen?.All || 0);
  const blooms = Number(totals?.Blooms?.Defeated?.Any || totals?.Blooms || 0);
  const kills = totals?.Kills || {};
  const totalKills = Object.values(kills).reduce((sum: number, v) => sum + Number(v || 0), 0);
  const goo = Number(totals?.Goo?.All || totals?.Goo || 0);

  const zonePollenEntries = Object.entries(pollen?.Zones || {})
    .map(([name, value]) => ({
      name: name.replace(" Field", "").replace(" Forest", "").replace(" Patch", "").replace(" Zone", ""),
      pollen: Number(value),
    }))
    .filter((e) => e.pollen > 0)
    .sort((a, b) => b.pollen - a.pollen)
    .slice(0, 12);

  const killEntries = Object.entries(kills)
    .map(([name, value]) => ({ name, kills: Number(value || 0) }))
    .filter((e) => e.kills > 0)
    .sort((a, b) => b.kills - a.kills)
    .slice(0, 8);

  const blueP = Number(pollen?.Blue || 0);
  const whiteP = Number(pollen?.White || 0);
  const redP = Number(pollen?.Red || 0);
  const pollenColorTotal = blueP + whiteP + redP;

  const hasData = farmedHoney > 0 || pollenTotal > 0 || totalKills > 0;

  if (!hasData) {
    return (
      <div className="p-8 rounded-xl bg-card border border-border text-center">
        <Database className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground text-sm">No {interval.toLowerCase()} data available</p>
        <p className="text-muted-foreground/60 text-xs mt-1">Data is captured by the tracker script each interval</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <HistStatCard label="Honey Farmed" value={formatNumber(farmedHoney)} color="#f59e0b" />
        <HistStatCard label="Total Pollen" value={formatNumber(pollenTotal)} color="#3b82f6" />
        <HistStatCard label="Blooms" value={blooms.toLocaleString()} color="#a855f7" />
        <HistStatCard label="Total Kills" value={totalKills.toLocaleString()} color="#ef4444" />
        <HistStatCard label="Total Goo" value={formatNumber(goo)} color="#22c55e" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pollen by Zone Chart */}
        {zonePollenEntries.length > 0 && (
          <div className="p-4 rounded-xl bg-card border border-border">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <h3 className="font-bold text-foreground text-sm">POLLEN BY ZONE</h3>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={zonePollenEntries} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <XAxis type="number" stroke="#666" fontSize={9} tickFormatter={(v) => formatNumber(v)} />
                  <YAxis type="category" dataKey="name" stroke="#666" fontSize={9} width={80} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #333", fontSize: 11 }}
                    formatter={(v: number) => [formatNumber(v), "Pollen"]}
                  />
                  <Bar dataKey="pollen" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {/* Kill Breakdown */}
          {killEntries.length > 0 && (
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-2 mb-3">
                <Skull className="h-4 w-4 text-primary" />
                <h3 className="font-bold text-foreground text-sm">KILL BREAKDOWN</h3>
              </div>
              <div className="space-y-2">
                {killEntries.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-28 truncate shrink-0">{entry.name}</span>
                    <div className="flex-1 h-4 rounded bg-muted overflow-hidden">
                      <div
                        className="h-full rounded bg-red-500/70"
                        style={{ width: `${totalKills > 0 ? (entry.kills / totalKills) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-foreground w-12 text-right shrink-0">
                      {entry.kills.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pollen Color Breakdown */}
          {pollenColorTotal > 0 && (
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-2 mb-3">
                <Flower2 className="h-4 w-4 text-primary" />
                <h3 className="font-bold text-foreground text-sm">POLLEN COLORS</h3>
              </div>
              <div className="space-y-2">
                {[
                  { label: "Blue", value: blueP, color: "#3b82f6" },
                  { label: "White", value: whiteP, color: "#d1d5db" },
                  { label: "Red", value: redP, color: "#ef4444" },
                ].map((entry) => (
                  <div key={entry.label} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-10 shrink-0">{entry.label}</span>
                    <div className="flex-1 h-4 rounded bg-muted overflow-hidden">
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${pollenColorTotal > 0 ? (entry.value / pollenColorTotal) * 100 : 0}%`,
                          backgroundColor: entry.color,
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-foreground w-16 text-right shrink-0">
                      {formatNumber(entry.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function HistStatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="p-3 rounded-xl bg-card border border-border">
      <p className="text-[10px] text-muted-foreground mb-1">{label}</p>
      <p className="text-lg font-bold truncate" style={{ color }}>
        {value}
      </p>
    </div>
  );
}

function AccountDialog({
  open,
  onOpenChange,
  accounts,
  selectedAccountId,
  onSelect,
  triggerLabel = "Select Account",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: Array<{ id: string; name: string; isOnline: boolean }>;
  selectedAccountId: string | null;
  onSelect: (accountId: string) => void;
  triggerLabel?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant={triggerLabel === "Select Account" ? "default" : "outline"} className="gap-2">
          <Users className="h-4 w-4" />
          {triggerLabel}
          {triggerLabel !== "Select Account" ? <ChevronDown className="h-4 w-4" /> : null}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Select Account</DialogTitle></DialogHeader>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {accounts.map((account) => (
            <button
              key={account.id}
              onClick={() => {
                onSelect(account.id);
                onOpenChange(false);
              }}
              className={cn("w-full flex items-center justify-between p-3 rounded-lg border transition-all", selectedAccountId === account.id ? "bg-primary/10 border-primary" : "bg-card border-border hover:bg-muted")}
            >
              <div className="flex items-center gap-3">
                <div className={cn("h-3 w-3 rounded-full", account.isOnline ? "bg-emerald-500" : "bg-muted-foreground")} />
                <span className="font-medium">{account.name}</span>
              </div>
              {selectedAccountId === account.id ? <Check className="h-5 w-5 text-primary" /> : null}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
