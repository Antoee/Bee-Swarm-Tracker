"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

import { useAccounts, useInventory } from "@/lib/firebase-hooks";
import { LoadingState } from "@/components/empty-state";
import { cn, formatNumber } from "@/lib/utils";
import { PageWrapper, PageHeader, containerVariants, itemVariants } from "@/components/page-wrapper";
import {
  ArrowLeft,
  ChefHat,
  ChevronDown,
  Check,
  CheckCircle2,
  Package,
  Users,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// One-time craft recipes (tools, bags, etc.)
const RECIPES = [
  {
    id: "gummy_boots",
    name: "Gummy Boots",
    category: "Boots",
    ingredients: [
      { name: "Gumdrops", count: 50000 },
      { name: "Glue", count: 100 },
      { name: "Glitter", count: 100 },
      { name: "Red Extract", count: 250 },
      { name: "Blue Extract", count: 250 },
    ],
  },
  {
    id: "coconut_canister",
    name: "Coconut Canister",
    category: "Bag",
    ingredients: [
      { name: "Coconut", count: 150 },
      { name: "Tropical Drink", count: 50 },
      { name: "Oil", count: 100 },
      { name: "Hard Wax", count: 50 },
      { name: "Honey", count: 25000000000 },
    ],
  },
  {
    id: "petal_planter",
    name: "Petal Planter",
    category: "Planter",
    ingredients: [
      { name: "Magic Bean", count: 75 },
      { name: "Red Extract", count: 1500 },
      { name: "Blue Extract", count: 1500 },
      { name: "Glitter", count: 100 },
      { name: "Soft Wax", count: 100 },
    ],
  },
  {
    id: "tide_popper",
    name: "Tide Popper",
    category: "Tool",
    ingredients: [
      { name: "Blue Extract", count: 1500 },
      { name: "Hard Wax", count: 75 },
      { name: "Swirled Wax", count: 25 },
      { name: "Super Smoothie", count: 10 },
      { name: "Honey", count: 7500000000 },
    ],
  },
  {
    id: "dark_scythe",
    name: "Dark Scythe",
    category: "Tool",
    ingredients: [
      { name: "Glue", count: 250 },
      { name: "Enzymes", count: 150 },
      { name: "Hard Wax", count: 100 },
      { name: "Caustic Wax", count: 50 },
      { name: "Honey", count: 15000000000 },
    ],
  },
  {
    id: "gummyballer",
    name: "Gummyballer",
    category: "Tool",
    ingredients: [
      { name: "Gumdrops", count: 25000 },
      { name: "Glue", count: 500 },
      { name: "Enzymes", count: 250 },
      { name: "Super Smoothie", count: 50 },
      { name: "Honey", count: 10000000000 },
    ],
  },
];

export default function RecipeCalculatorPage() {
  return <RecipeCalculator />;
}

function RecipeCalculator() {
  const { accounts, loading: accountsLoading } = useAccounts();
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const { inventory, loading: inventoryLoading } = useInventory(selectedAccountId || "");
  const [selectedRecipe, setSelectedRecipe] = useState(RECIPES[0]);
  const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  // Get owned count from inventory
  const getOwnedCount = (itemName: string): number => {
    const item = inventory.find(
      (i) => i.name.toLowerCase() === itemName.toLowerCase()
    );
    return item?.count || 0;
  };

  // Calculate needed ingredients
  const ingredientsNeeded = selectedRecipe.ingredients.map((ing) => {
    const owned = getOwnedCount(ing.name);
    const hasEnough = owned >= ing.count;
    const progress = Math.min(100, (owned / ing.count) * 100);
    const needed = Math.max(0, ing.count - owned);
    return {
      ...ing,
      owned,
      hasEnough,
      progress,
      needed,
    };
  });

  const canCraft = ingredientsNeeded.every((ing) => ing.hasEnough);

  // Group recipes by category
  const recipesByCategory = RECIPES.reduce((acc, recipe) => {
    if (!acc[recipe.category]) acc[recipe.category] = [];
    acc[recipe.category].push(recipe);
    return acc;
  }, {} as Record<string, typeof RECIPES>);

  if (accountsLoading) {
    return <LoadingState message="Loading accounts..." />;
  }

  // Must select an account first
  if (!selectedAccountId) {
    return (
      <PageWrapper className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/calculators">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <PageHeader 
            title="Recipe Calculator"
            description="Calculate ingredients for one-time crafts"
          />
        </div>

        <div className="flex items-center justify-center h-64 animate-in zoom-in duration-300">
          <div className="text-center">
            <ChefHat className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              Select an Account
            </h3>
            <p className="text-muted-foreground mb-4">
              Choose an account to load inventory data
            </p>
            <Dialog open={accountSelectorOpen} onOpenChange={setAccountSelectorOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Users className="h-4 w-4" />
                  Select Account
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Select Account</DialogTitle>
                </DialogHeader>
                <div className="space-y-2 mt-4">
                  {accounts.map((account) => (
                    <button
                      key={account.id}
                      onClick={() => {
                        setSelectedAccountId(account.id);
                        setAccountSelectorOpen(false);
                      }}
                      className="w-full p-3 rounded-lg bg-muted hover:bg-muted/80 text-left transition-all hover:scale-[1.02] flex items-center justify-between"
                    >
                      <span className="font-medium">{account.name}</span>
                      <span className={cn(
                        "h-2 w-2 rounded-full",
                        account.isOnline ? "bg-emerald-500" : "bg-zinc-500"
                      )} />
                    </button>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/calculators">
          <Button variant="ghost" size="icon" className="hover:bg-muted transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <PageHeader 
            title="Recipe Calculator"
            description="Calculate ingredients for one-time crafts (tools, bags, planters)"
          />
        </div>
        <Dialog open={accountSelectorOpen} onOpenChange={setAccountSelectorOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <span>{selectedAccount?.name}</span>
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Select Account</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 mt-4">
              {accounts.map((account) => (
                <button
                  key={account.id}
                  onClick={() => {
                    setSelectedAccountId(account.id);
                    setAccountSelectorOpen(false);
                  }}
                  className={cn(
                    "w-full p-3 rounded-lg text-left transition-all hover:scale-[1.02] flex items-center justify-between",
                    selectedAccountId === account.id 
                      ? "bg-primary/10 border border-primary/30" 
                      : "bg-muted hover:bg-muted/80"
                  )}
                >
                  <span className="font-medium">{account.name}</span>
                  <div className="flex items-center gap-2">
                    {selectedAccountId === account.id && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                    <span className={cn(
                      "h-2 w-2 rounded-full",
                      account.isOnline ? "bg-emerald-500" : "bg-zinc-500"
                    )} />
                  </div>
                </button>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {inventoryLoading ? (
        <LoadingState message="Loading inventory..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Recipe Selector */}
          <div className="space-y-4 animate-in fade-in slide-in-from-left duration-500 delay-100">
            {/* Recipe Selector */}
            <div className="p-4 rounded-xl bg-card border border-border">
              <label className="text-sm font-medium text-muted-foreground block mb-2">
                Recipe
              </label>
              <select
                value={selectedRecipe.id}
                onChange={(e) => {
                  const recipe = RECIPES.find((r) => r.id === e.target.value);
                  if (recipe) setSelectedRecipe(recipe);
                }}
                className="w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              >
                {Object.entries(recipesByCategory).map(([category, recipes]) => (
                  <optgroup key={category} label={category}>
                    {recipes.map((recipe) => (
                      <option key={recipe.id} value={recipe.id}>
                        {recipe.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Status Card */}
            <div
              className={cn(
                "p-4 rounded-xl border transition-all",
                canCraft
                  ? "bg-emerald-500/10 border-emerald-500/30"
                  : "bg-rose-500/10 border-rose-500/30"
              )}
            >
              <div className="flex items-center gap-3">
                {canCraft ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                ) : (
                  <AlertCircle className="h-6 w-6 text-rose-500" />
                )}
                <div>
                  <p
                    className={cn(
                      "font-medium",
                      canCraft ? "text-emerald-400" : "text-rose-400"
                    )}
                  >
                    {canCraft ? "Ready to Craft!" : "Not Enough Materials"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {canCraft
                      ? `You can craft ${selectedRecipe.name}`
                      : "Collect more materials to craft"}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Recipe Select */}
            <div className="p-4 rounded-xl bg-card border border-border">
              <label className="text-sm font-medium text-muted-foreground block mb-3">
                Quick Select
              </label>
              <div className="space-y-2">
                {RECIPES.map((recipe, index) => (
                  <button
                    key={recipe.id}
                    onClick={() => setSelectedRecipe(recipe)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 animate-in fade-in",
                      selectedRecipe.id === recipe.id
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted hover:scale-[1.02]"
                    )}
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    {recipe.name}
                    <span className="text-xs ml-2 opacity-60">
                      ({recipe.category})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel - Recipe Details */}
          <div className="lg:col-span-2 space-y-4 animate-in fade-in slide-in-from-right duration-500 delay-200">
            {/* Recipe Card */}
            <div className="p-6 rounded-xl bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/20">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0 transition-transform hover:scale-110">
                  <ChefHat className="h-8 w-8 text-amber-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-foreground">
                      {selectedRecipe.name}
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {selectedRecipe.category}
                    </span>
                  </div>
                  <p className="text-muted-foreground mt-1">
                    One-time craft - check your ingredients below
                  </p>
                </div>
              </div>
            </div>

            {/* Ingredients List */}
            <div className="rounded-xl bg-card border border-border overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="font-bold text-foreground">
                  Required Ingredients
                </h3>
              </div>
              <div className="divide-y divide-border">
                {ingredientsNeeded.map((ing, index) => (
                  <div 
                    key={index} 
                    className="p-4 animate-in fade-in slide-in-from-bottom duration-300"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-center gap-4">
                      {/* Icon */}
                      <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <Package className="h-6 w-6 text-muted-foreground" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-foreground">
                          {ing.name}
                        </h4>
                        <div className="flex items-center gap-4 mt-1 text-sm">
                          <span className="text-muted-foreground">
                            Need:{" "}
                            <span className="text-foreground font-medium">
                              {formatNumber(ing.count)}
                            </span>
                          </span>
                          <span className="text-muted-foreground">
                            Have:{" "}
                            <span
                              className={cn(
                                "font-medium",
                                ing.hasEnough
                                  ? "text-emerald-400"
                                  : "text-foreground"
                              )}
                            >
                              {formatNumber(ing.owned)}
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Status */}
                      <div className="shrink-0 text-right">
                        {ing.hasEnough ? (
                          <div className="flex items-center gap-2 text-emerald-400">
                            <CheckCircle2 className="h-5 w-5" />
                            <span className="font-medium">Ready</span>
                          </div>
                        ) : (
                          <div className="text-rose-400">
                            <span className="text-sm font-medium">Not Enough</span>
                            <p className="text-xs text-rose-400/80">
                              Need {formatNumber(ing.needed)} more
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-3">
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-500 progress-animated",
                            ing.hasEnough ? "bg-emerald-500" : "bg-rose-500"
                          )}
                          style={{ width: `${ing.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 text-right">
                        {ing.progress.toFixed(0)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
