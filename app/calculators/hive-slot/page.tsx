"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

import { useAccounts } from "@/lib/firebase-hooks";
import { cn, formatNumber } from "@/lib/utils";
import { ArrowLeft, Hexagon, Plus, Minus, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HIVE_SLOT_COSTS } from "@/lib/test-data";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function HiveSlotCalculatorPage() {
  return <HiveSlotCalculator />;
}

function HiveSlotCalculator() {
  const { accounts } = useAccounts();
  const [currentBees, setCurrentBees] = useState(25);
  const [targetBees, setTargetBees] = useState(50);
  const [honeyAvailable, setHoneyAvailable] = useState(1000000000000);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  const selectedAccount = accounts.find((account) => account.id === selectedAccountId);

  // Calculate costs
  const slotData = useMemo(() => {
    const currentSlotsBought = Math.max(0, currentBees - 25);
    const targetSlotsBought = Math.max(0, targetBees - 25);
    const slotsToBuy = targetSlotsBought - currentSlotsBought;

    // Get relevant slot costs
    const relevantSlots = HIVE_SLOT_COSTS.filter(
      (slot) => slot.bees > currentBees && slot.bees <= targetBees
    );

    // Calculate total cost
    let totalCost = 0;
    relevantSlots.forEach((slot) => {
      totalCost += slot.cost;
    });

    // Cost to next slot
    const nextSlot = HIVE_SLOT_COSTS.find((slot) => slot.bees === currentBees + 1);
    const costToNext = nextSlot?.cost || 0;

    return {
      currentSlotsBought,
      targetSlotsBought,
      slotsToBuy,
      relevantSlots,
      totalCost,
      costToNext,
    };
  }, [currentBees, targetBees]);

  const canAfford = honeyAvailable >= slotData.totalCost;
  const honeyNeeded = Math.max(0, slotData.totalCost - honeyAvailable);

  // Calculate how many slots can be afforded
  const affordableSlots = useMemo(() => {
    let remaining = honeyAvailable;
    let slots = 0;
    let spent = 0;

    for (const slot of slotData.relevantSlots) {
      if (remaining >= slot.cost) {
        remaining -= slot.cost;
        spent += slot.cost;
        slots++;
      } else {
        break;
      }
    }

    return { slots, spent, finalBees: currentBees + slots };
  }, [honeyAvailable, slotData.relevantSlots, currentBees]);

  const loadAccountData = (accountId: string) => {
    const account = accounts.find((entry) => entry.id === accountId);
    if (!account) return;
    setSelectedAccountId(accountId);
    const loadedHiveSlots = Math.max(25, Math.min(50, account.hiveSlots || 25));
    setCurrentBees(loadedHiveSlots);
    setTargetBees(Math.max(loadedHiveSlots, 50));
    setHoneyAvailable(account.honey || 0);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/calculators">
          <Button variant="ghost" size="icon" className="hover:bg-muted transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Hive Slot Calculator
          </h1>
          <p className="text-muted-foreground mt-1">
            Calculate honey cost for expanding hive slots
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2 ml-auto">
              <span>{selectedAccount?.name || "Load Account"}</span>
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setSelectedAccountId(null)}>
              Manual Entry
            </DropdownMenuItem>
            {accounts.map((account) => (
              <DropdownMenuItem
                key={account.id}
                onClick={() => loadAccountData(account.id)}
                className="flex items-center justify-between"
              >
                <span>{account.name}</span>
                {selectedAccountId === account.id && <Check className="h-4 w-4 text-primary" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="space-y-4">
          {/* Current Bees */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="p-4 rounded-xl bg-card border border-border"
          >
            <label className="text-sm font-medium text-muted-foreground block mb-2">
              Current Hive Size (Bees)
            </label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentBees(Math.max(25, currentBees - 1))}
                className="transition-transform hover:scale-105 active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <input
                type="number"
                value={currentBees}
                onChange={(e) =>
                  setCurrentBees(
                    Math.max(25, Math.min(50, parseInt(e.target.value) || 25))
                  )
                }
                className="flex-1 h-12 px-4 rounded-lg bg-muted border border-border text-center font-mono text-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentBees(Math.min(50, currentBees + 1))}
                className="transition-transform hover:scale-105 active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Base hive has 25 slots. Range: 25-50
            </p>
          </motion.div>

          {/* Target Bees */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-xl bg-card border border-border"
          >
            <label className="text-sm font-medium text-muted-foreground block mb-2">
              Target Hive Size (Bees)
            </label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setTargetBees(Math.max(currentBees, targetBees - 1))
                }
                className="transition-transform hover:scale-105 active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <input
                type="number"
                value={targetBees}
                onChange={(e) =>
                  setTargetBees(
                    Math.max(
                      currentBees,
                      Math.min(50, parseInt(e.target.value) || currentBees)
                    )
                  )
                }
                className="flex-1 h-12 px-4 rounded-lg bg-muted border border-border text-center font-mono text-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => setTargetBees(Math.min(50, targetBees + 1))}
                className="transition-transform hover:scale-105 active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex gap-2 mt-3">
              {[30, 35, 40, 45, 50].map((n) => (
                <button
                  key={n}
                  onClick={() => setTargetBees(Math.max(currentBees, n))}
                  disabled={n < currentBees}
                  className={cn(
                    "flex-1 py-1.5 rounded text-sm font-medium transition-all duration-200",
                    targetBees === n
                      ? "bg-primary text-primary-foreground scale-105"
                      : n < currentBees
                      ? "bg-muted/50 text-muted-foreground/50 cursor-not-allowed"
                      : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Honey Available */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="p-4 rounded-xl bg-card border border-border"
          >
            <label className="text-sm font-medium text-muted-foreground block mb-2">
              Honey Available
            </label>
            <input
              type="number"
              value={honeyAvailable}
              onChange={(e) =>
                setHoneyAvailable(Math.max(0, parseInt(e.target.value) || 0))
              }
              className="w-full h-12 px-4 rounded-lg bg-muted border border-border font-mono text-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
            />
            <div className="flex gap-2 mt-3 flex-wrap">
              {[1000000000, 10000000000, 100000000000, 1000000000000].map(
                (n) => (
                  <button
                    key={n}
                    onClick={() => setHoneyAvailable(n)}
                    className={cn(
                      "px-3 py-1.5 rounded text-sm font-medium transition-all duration-200",
                      honeyAvailable === n
                        ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
                    )}
                  >
                    {formatNumber(n)}
                  </button>
                )
              )}
            </div>
          </motion.div>
        </div>

        {/* Results Panel */}
        <div className="space-y-4">
          {/* Summary Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className={cn(
              "p-6 rounded-xl border transition-colors duration-300",
              canAfford
                ? "bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/20"
                : "bg-gradient-to-br from-purple-500/10 to-transparent border-purple-500/20"
            )}
          >
            <div className="flex items-start gap-4 mb-6">
              <motion.div
                animate={{ rotate: canAfford ? 0 : 180 }}
                transition={{ duration: 0.3 }}
                className={cn(
                  "h-14 w-14 rounded-xl flex items-center justify-center shrink-0",
                  canAfford
                    ? "bg-emerald-500/20 border border-emerald-500/30"
                    : "bg-purple-500/20 border border-purple-500/30"
                )}
              >
                <Hexagon
                  className={cn(
                    "h-7 w-7 transition-colors",
                    canAfford ? "text-emerald-500" : "text-purple-500"
                  )}
                />
              </motion.div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {currentBees} → {targetBees} Bees
                </h2>
                <p className="text-muted-foreground">
                  {canAfford
                    ? "You have enough honey!"
                    : `Need ${formatNumber(honeyNeeded)} more honey`}
                </p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="p-4 rounded-lg bg-background/50 border border-border"
              >
                <p className="text-sm text-muted-foreground">Slots to Buy</p>
                <p className="text-2xl font-bold text-purple-400">
                  {slotData.slotsToBuy}
                </p>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="p-4 rounded-lg bg-background/50 border border-border"
              >
                <p className="text-sm text-muted-foreground">Total Cost</p>
                <p className="text-2xl font-bold text-amber-400">
                  {formatNumber(slotData.totalCost)}
                </p>
              </motion.div>
            </div>
          </motion.div>

          {/* Quick Info */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-xl bg-card border border-border"
          >
            <h3 className="font-bold text-foreground mb-3">Quick Info</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Cost to Next Slot</span>
                <span className="font-bold text-amber-400">
                  {formatNumber(slotData.costToNext)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Cost to Target ({targetBees} bees)
                </span>
                <span className="font-bold text-purple-400">
                  {formatNumber(slotData.totalCost)}
                </span>
              </div>
              <AnimatePresence>
                {canAfford && slotData.slotsToBuy > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="pt-3 border-t border-border"
                  >
                    <p className="text-sm text-emerald-400">
                      You can afford all {slotData.slotsToBuy} slots to reach {targetBees} bees!
                    </p>
                  </motion.div>
                )}
                {!canAfford && affordableSlots.slots > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="pt-3 border-t border-border"
                  >
                    <p className="text-sm text-muted-foreground">
                      With your honey, you can afford{" "}
                      <span className="text-purple-400 font-bold">
                        {affordableSlots.slots}
                      </span>{" "}
                      slots to reach{" "}
                      <span className="text-cyan-400 font-bold">
                        {affordableSlots.finalBees}
                      </span>{" "}
                      bees
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
