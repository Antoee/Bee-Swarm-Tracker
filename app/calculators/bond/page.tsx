"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

import { useAccounts, useBees } from "@/lib/firebase-hooks";
import { cn, formatNumber } from "@/lib/utils";
import { ArrowLeft, ChevronDown, Check, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BOND_PER_LEVEL } from "@/lib/test-data";
import { PageWrapper, PageHeader, containerVariants, itemVariants } from "@/components/page-wrapper";

export default function BondCalculatorPage() {
  return <BondCalculator />;
}

function BondCalculator() {
  const { accounts } = useAccounts();
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const { bees } = useBees(selectedAccountId || "");

  const [customBondBonus, setCustomBondBonus] = useState(0);
  const [targetLevel, setTargetLevel] = useState(15);
  const [numberOfBees, setNumberOfBees] = useState(50);
  const [currentLevel, setCurrentLevel] = useState(10);
  const [treatsInInventory, setTreatsInInventory] = useState(197976);

  // Bond bonus items
  const [hasGiftedPuppy, setHasGiftedPuppy] = useState(false);
  const [hasReindeerAntlers, setHasReindeerAntlers] = useState(false);
  const [hasMoonAmulet, setHasMoonAmulet] = useState(false);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  // Load account data when selected
  const loadAccountData = (accountId: string) => {
    const account = accounts.find((a) => a.id === accountId);
    if (account) {
      setTreatsInInventory(account.treatsInInventory || 0);
      setHasGiftedPuppy(account.hasGiftedPuppy || false);
      setHasReindeerAntlers(account.hasReindeerAntlers || false);
      setHasMoonAmulet(account.hasMoonAmulet || false);
    }
    setSelectedAccountId(accountId);
  };

  // Calculate bond per treat (base is 10)
  const bondFromTreats = useMemo(() => {
    let base = 10;
    // Add bond bonuses from items - these are multiplicative
    if (hasGiftedPuppy) base *= 1.2; // +20%
    if (hasReindeerAntlers) base *= 1.25; // Not specified but assumed
    if (hasMoonAmulet) base *= 1.1; // +10%
    // Add custom bonus
    base *= 1 + customBondBonus / 100;
    return base;
  }, [customBondBonus, hasGiftedPuppy, hasReindeerAntlers, hasMoonAmulet]);

  // Calculate leveling plan using CORRECT bond values from the chart
  const levelingPlan = useMemo(() => {
    const plan: {
      fromLevel: number;
      toLevel: number;
      beesAtLevel: number;
      treatsNeeded: number;
      treatsPerBee: number;
      honeyCost: number;
      cumulativeHoney: number;
    }[] = [];

    // Group bees by their current level if we have account data
    const beesPerLevel: Record<number, number> = {};
    if (bees.length > 0 && selectedAccountId) {
      bees.forEach((bee) => {
        beesPerLevel[bee.level] = (beesPerLevel[bee.level] || 0) + 1;
      });
    } else {
      // Default: assume all bees at current level
      beesPerLevel[currentLevel] = numberOfBees;
    }

    let cumulativeHoney = 0;
    let totalTreatsNeeded = 0;

    // Calculate treats needed for each level transition
    for (let level = currentLevel; level < targetLevel; level++) {
      const beesAtThisLevel = beesPerLevel[level] || 0;
      
      // Get bond required for next level from the chart
      const bondForNextLevel = BOND_PER_LEVEL[level] || 0;

      // Calculate treats needed for this level (treats = bond / bondFromTreats)
      const treatsPerBee = Math.ceil(bondForNextLevel / bondFromTreats);
      const treatsForLevel = treatsPerBee * beesAtThisLevel;

      // Honey cost (10,000 honey per treat)
      const honeyCost = treatsForLevel * 10000;
      cumulativeHoney += honeyCost;
      totalTreatsNeeded += treatsForLevel;

      if (beesAtThisLevel > 0 || level === currentLevel) {
        plan.push({
          fromLevel: level,
          toLevel: level + 1,
          beesAtLevel: beesAtThisLevel || numberOfBees,
          treatsNeeded: treatsForLevel || treatsPerBee * numberOfBees,
          treatsPerBee,
          honeyCost: honeyCost || treatsPerBee * numberOfBees * 10000,
          cumulativeHoney,
        });
      }

      // Move bees to next level
      beesPerLevel[level + 1] = (beesPerLevel[level + 1] || 0) + beesAtThisLevel;
      beesPerLevel[level] = 0;
    }

    // If no bees data, recalculate with numberOfBees
    if (plan.length === 0 || (plan.every(p => p.beesAtLevel === 0))) {
      plan.length = 0;
      cumulativeHoney = 0;
      totalTreatsNeeded = 0;
      
      for (let level = currentLevel; level < targetLevel; level++) {
        const bondForNextLevel = BOND_PER_LEVEL[level] || 0;
        const treatsPerBee = Math.ceil(bondForNextLevel / bondFromTreats);
        const treatsForLevel = treatsPerBee * numberOfBees;
        const honeyCost = treatsForLevel * 10000;
        cumulativeHoney += honeyCost;
        totalTreatsNeeded += treatsForLevel;

        plan.push({
          fromLevel: level,
          toLevel: level + 1,
          beesAtLevel: numberOfBees,
          treatsNeeded: treatsForLevel,
          treatsPerBee,
          honeyCost,
          cumulativeHoney,
        });
      }
    }

    return { plan, totalTreatsNeeded, totalHoneyCost: cumulativeHoney };
  }, [
    currentLevel,
    targetLevel,
    numberOfBees,
    bondFromTreats,
    bees,
    selectedAccountId,
  ]);

  // Calculate treats to buy
  const treatsToBuy = Math.max(
    0,
    levelingPlan.totalTreatsNeeded - treatsInInventory
  );
  const honeyCostForMissingTreats = treatsToBuy * 10000;

  return (
    <PageWrapper className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/calculators">
          <Button variant="ghost" size="icon" className="hover:bg-muted transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <PageHeader 
          title="Bond Calculator"
          description="Plan your hive leveling with treats and bond bonuses"
        />
      </div>

      {/* Top Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-bottom duration-500 delay-100">
        {/* Account Selector */}
        <div className="p-4 rounded-xl bg-card border border-border">
          <label className="text-sm font-medium text-muted-foreground block mb-2">
            Load Hive From (Optional)
          </label>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full justify-between">
                <span className="text-sm">
                  {selectedAccount?.name || "Manual Entry Only"}
                </span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-full">
              <DropdownMenuItem
                onClick={() => setSelectedAccountId(null)}
                className="flex items-center justify-between"
              >
                <span>Manual Entry Only</span>
                {!selectedAccountId && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </DropdownMenuItem>
              {accounts.map((account) => (
                <DropdownMenuItem
                  key={account.id}
                  onClick={() => loadAccountData(account.id)}
                  className="flex items-center justify-between"
                >
                  <span>{account.name}</span>
                  {selectedAccountId === account.id && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Custom Bond Bonus - increments by 1% */}
        <div className="p-4 rounded-xl bg-card border border-border">
          <label className="text-sm font-medium text-muted-foreground block mb-2">
            Custom Bond Bonus (%)
          </label>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 transition-transform hover:scale-105"
              onClick={() => setCustomBondBonus(Math.max(0, customBondBonus - 1))}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="flex-1 text-center font-mono text-lg">
              {customBondBonus}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 transition-transform hover:scale-105"
              onClick={() => setCustomBondBonus(customBondBonus + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Bond Items */}
        <div className="p-4 rounded-xl bg-card border border-border">
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Treat Value:</span>
              <span className="font-bold text-amber-400">
                {bondFromTreats.toFixed(1)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Gifted Puppy:</span>
              <button
                onClick={() => setHasGiftedPuppy(!hasGiftedPuppy)}
                className={cn(
                  "text-xs px-2 py-1 rounded transition-all",
                  hasGiftedPuppy ? "text-emerald-400 bg-emerald-500/10" : "text-zinc-500 hover:text-zinc-400"
                )}
              >
                {hasGiftedPuppy ? "Active" : "Inactive"}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Reindeer Antlers:</span>
              <button
                onClick={() => setHasReindeerAntlers(!hasReindeerAntlers)}
                className={cn(
                  "text-xs px-2 py-1 rounded transition-all",
                  hasReindeerAntlers ? "text-emerald-400 bg-emerald-500/10" : "text-zinc-500 hover:text-zinc-400"
                )}
              >
                {hasReindeerAntlers ? "Active" : "Inactive"}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Moon Amulet:</span>
              <button
                onClick={() => setHasMoonAmulet(!hasMoonAmulet)}
                className={cn(
                  "text-xs px-2 py-1 rounded transition-all",
                  hasMoonAmulet ? "text-emerald-400 bg-emerald-500/10" : "text-zinc-500 hover:text-zinc-400"
                )}
              >
                {hasMoonAmulet ? "Active" : "Inactive"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hive Leveling Plan */}
      <div className="rounded-xl bg-card border border-border overflow-hidden animate-in fade-in slide-in-from-bottom duration-500 delay-200">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">
            Hive Leveling Plan
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                Target Level:
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 transition-transform hover:scale-105"
                  onClick={() =>
                    setTargetLevel(Math.max(currentLevel + 1, targetLevel - 1))
                  }
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="w-8 text-center font-mono font-bold">
                  {targetLevel}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 transition-transform hover:scale-105"
                  onClick={() => setTargetLevel(Math.min(25, targetLevel + 1))}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 border-b border-border">
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 transition-transform hover:scale-[1.02]">
            <p className="text-xs text-rose-400 mb-1">TOTAL NEEDED</p>
            <p className="text-xl font-bold text-foreground">
              {formatNumber(levelingPlan.totalTreatsNeeded)}
            </p>
            <p className="text-xs text-muted-foreground">Treats required</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50 border border-border transition-transform hover:scale-[1.02]">
            <p className="text-xs text-muted-foreground mb-1">YOU HAVE</p>
            <p className="text-xl font-bold text-foreground">
              {formatNumber(treatsInInventory)}
            </p>
            <p className="text-xs text-muted-foreground">In inventory</p>
          </div>
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 transition-transform hover:scale-[1.02]">
            <p className="text-xs text-emerald-400 mb-1">TO BUY</p>
            <p className="text-xl font-bold text-emerald-400">
              {formatNumber(treatsToBuy)}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatNumber(treatsToBuy)} treats
            </p>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 transition-transform hover:scale-[1.02]">
            <p className="text-xs text-amber-400 mb-1">HONEY COST</p>
            <p className="text-xl font-bold text-amber-400">
              {formatNumber(honeyCostForMissingTreats)}
            </p>
            <p className="text-xs text-muted-foreground">For missing treats</p>
          </div>
        </div>

        {/* Simple Leveling Projector */}
        {!selectedAccountId && (
          <div className="p-4 border-b border-border">
            <h3 className="font-bold text-foreground mb-3">
              Simple Leveling Projector
            </h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm text-muted-foreground block mb-2">
                  Number of Bees
                </label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 transition-transform hover:scale-105"
                    onClick={() =>
                      setNumberOfBees(Math.max(1, numberOfBees - 1))
                    }
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="flex-1 text-center font-mono text-lg">
                    {numberOfBees}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 transition-transform hover:scale-105"
                    onClick={() =>
                      setNumberOfBees(Math.min(50, numberOfBees + 1))
                    }
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div>
                <label className="text-sm text-muted-foreground block mb-2">
                  Current Level
                </label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 transition-transform hover:scale-105"
                    onClick={() =>
                      setCurrentLevel(Math.max(1, currentLevel - 1))
                    }
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="flex-1 text-center font-mono text-lg">
                    {currentLevel}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 transition-transform hover:scale-105"
                    onClick={() =>
                      setCurrentLevel(
                        Math.min(targetLevel - 1, currentLevel + 1)
                      )
                    }
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            <div>
              <label className="text-sm text-muted-foreground block mb-2">
                Treats in Inventory
              </label>
              <input
                type="number"
                value={treatsInInventory}
                onChange={(e) =>
                  setTreatsInInventory(
                    Math.max(0, parseInt(e.target.value) || 0)
                  )
                }
                className="w-full h-10 px-3 rounded-lg bg-muted border border-border font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
            </div>
          </div>
        )}

        {/* Level Breakdown Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left text-xs font-medium text-muted-foreground p-3">
                  Level Up
                </th>
                <th className="text-center text-xs font-medium text-muted-foreground p-3">
                  Bees
                </th>
                <th className="text-right text-xs font-medium text-muted-foreground p-3">
                  Treats Needed
                </th>
                <th className="text-right text-xs font-medium text-amber-400 p-3">
                  Honey Cost
                </th>
                <th className="text-right text-xs font-medium text-muted-foreground p-3">
                  Cumulative Honey
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {levelingPlan.plan.map((row, index) => (
                <tr 
                  key={row.fromLevel} 
                  className="hover:bg-muted/20 transition-colors animate-in fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <td className="p-3 text-foreground">
                    Level {row.fromLevel} → {row.toLevel}
                  </td>
                  <td className="p-3 text-center text-muted-foreground">
                    {row.beesAtLevel}
                  </td>
                  <td className="p-3 text-right text-rose-400 font-mono">
                    {formatNumber(row.treatsNeeded)}
                  </td>
                  <td className="p-3 text-right text-amber-400 font-mono">
                    {formatNumber(row.honeyCost)}
                  </td>
                  <td className="p-3 text-right text-muted-foreground font-mono">
                    {formatNumber(row.cumulativeHoney)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageWrapper>
  );
}
