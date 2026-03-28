"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";

import { useAccounts, useInventory } from "@/lib/firebase-hooks";
import { LoadingState } from "@/components/empty-state";
import { cn, formatNumber } from "@/lib/utils";
import { PageWrapper, PageHeader } from "@/components/page-wrapper";
import {
  CRAFTING_RECIPES,
  getRecipeByName,
  getMaxCraftable,
} from "@/lib/data/crafting";
import type { CraftingRecipe, CraftingIngredient } from "@/lib/data/crafting";
import { getItemIconAsset } from "@/lib/asset-paths";
import {
  ArrowLeft,
  ChefHat,
  ChevronDown,
  ChevronRight,
  Check,
  CheckCircle2,
  AlertCircle,
  Users,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// ─── Category helpers ────────────────────────────────────────────────────────

const CATEGORY_LABELS: Record<string, string> = {
  gear: "Gear",
  planter: "Planters",
  crafting: "Crafting Materials",
};

const CATEGORY_ORDER = ["gear", "planter", "crafting"] as const;

function groupRecipesByCategory(recipes: CraftingRecipe[]) {
  const groups: Record<string, CraftingRecipe[]> = {};
  for (const r of recipes) {
    const key = r.category;
    if (!groups[key]) groups[key] = [];
    groups[key].push(r);
  }
  return groups;
}

// ─── Item icon component ─────────────────────────────────────────────────────

function ItemIcon({ name, size = 32 }: { name: string; size?: number }) {
  const src = getItemIconAsset(name);
  if (!src) {
    return (
      <div
        className="rounded-lg bg-muted flex items-center justify-center text-xs text-muted-foreground font-medium"
        style={{ width: size, height: size }}
      >
        {name.charAt(0)}
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={name}
      width={size}
      height={size}
      className="object-contain"
      unoptimized
    />
  );
}

// ─── Sub-ingredient row (collapsible) ────────────────────────────────────────

function SubIngredientRow({
  ingredient,
  quantity,
  getOwned,
}: {
  ingredient: CraftingIngredient;
  quantity: number;
  getOwned: (name: string) => number;
}) {
  const needed = ingredient.count * quantity;
  const owned = getOwned(ingredient.name);
  const hasEnough = owned >= needed;
  const missing = Math.max(0, needed - owned);
  const progress = needed > 0 ? Math.min(100, (owned / needed) * 100) : 100;

  return (
    <div className="flex items-center gap-3 py-1.5 pl-10 pr-4 text-sm">
      <ItemIcon name={ingredient.name} size={24} />
      <span className="text-muted-foreground flex-1 min-w-0 truncate">
        {ingredient.name}
      </span>
      <span className={cn("tabular-nums", hasEnough ? "text-emerald-400" : "text-foreground")}>
        {formatNumber(owned)}
      </span>
      <span className="text-muted-foreground">/</span>
      <span className="tabular-nums text-foreground">{formatNumber(needed)}</span>
      {!hasEnough && (
        <span className="text-rose-400 text-xs whitespace-nowrap">
          (Missing: {formatNumber(missing)})
        </span>
      )}
      {hasEnough && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
    </div>
  );
}

// ─── Ingredient row with collapsible sub-ingredients ─────────────────────────

function IngredientRow({
  ingredient,
  quantity,
  getOwned,
  excluded,
  onToggleExclude,
}: {
  ingredient: CraftingIngredient;
  quantity: number;
  getOwned: (name: string) => number;
  excluded: boolean;
  onToggleExclude: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const subRecipe = getRecipeByName(ingredient.name);

  const needed = ingredient.count * quantity;
  const owned = getOwned(ingredient.name);
  const hasEnough = owned >= needed || excluded;
  const missing = Math.max(0, needed - owned);
  const progress = needed > 0 ? Math.min(100, (owned / needed) * 100) : 100;

  return (
    <div className={cn("border-b border-border last:border-b-0", excluded && "opacity-50")}>
      <div className="flex items-center gap-3 p-4">
        {/* Expand chevron for sub-recipes */}
        {subRecipe ? (
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-0.5 rounded hover:bg-muted transition-colors shrink-0"
          >
            <ChevronRight
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform duration-200",
                expanded && "rotate-90"
              )}
            />
          </button>
        ) : (
          <div className="w-5" />
        )}

        {/* Icon */}
        <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
          <ItemIcon name={ingredient.name} size={28} />
        </div>

        {/* Name + counts */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-foreground truncate">{ingredient.name}</h4>
            {subRecipe && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary shrink-0">
                Craftable
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-sm">
            <span className={cn("tabular-nums", hasEnough ? "text-emerald-400" : "text-foreground")}>
              {formatNumber(owned)}
            </span>
            <span className="text-muted-foreground">/</span>
            <span className="tabular-nums text-foreground">{formatNumber(needed)}</span>
            {!excluded && !hasEnough && (
              <span className="text-rose-400 text-xs">
                (Missing: {formatNumber(missing)})
              </span>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-2">
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  excluded ? "bg-zinc-500" : hasEnough ? "bg-emerald-500" : "bg-rose-500"
                )}
                style={{ width: `${excluded ? 100 : progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Status icon */}
        <div className="shrink-0">
          {hasEnough ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          ) : (
            <AlertCircle className="h-5 w-5 text-rose-500" />
          )}
        </div>

        {/* Exclude button */}
        <button
          onClick={onToggleExclude}
          className={cn(
            "text-xs px-2 py-1 rounded border transition-colors shrink-0",
            excluded
              ? "bg-zinc-500/20 border-zinc-500/40 text-zinc-400 hover:bg-zinc-500/30"
              : "bg-muted border-border text-muted-foreground hover:bg-muted/80 hover:text-foreground"
          )}
        >
          {excluded ? "Excluded" : "Exclude"}
        </button>
      </div>

      {/* Sub-ingredients (collapsed) */}
      {expanded && subRecipe && (
        <div className="bg-muted/30 border-t border-border pb-2 pt-1">
          {subRecipe.materials.map((sub, i) => (
            <SubIngredientRow
              key={i}
              ingredient={sub}
              quantity={quantity * ingredient.count}
              getOwned={getOwned}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function RecipeCalculatorPage() {
  return <RecipeCalculator />;
}

function RecipeCalculator() {
  const { accounts, loading: accountsLoading } = useAccounts();
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const { inventory, loading: inventoryLoading } = useInventory(selectedAccountId || "");
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(CRAFTING_RECIPES[0].id);
  const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [excludedIngredients, setExcludedIngredients] = useState<Set<string>>(new Set());

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
  const selectedRecipe = CRAFTING_RECIPES.find((r) => r.id === selectedRecipeId) || CRAFTING_RECIPES[0];

  const grouped = useMemo(() => groupRecipesByCategory(CRAFTING_RECIPES), []);

  // Build inventory lookup map
  const inventoryMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of inventory) {
      map[item.name] = (map[item.name] || 0) + item.count;
    }
    return map;
  }, [inventory]);

  const getOwned = useCallback(
    (name: string): number => {
      // Try exact match first, then case-insensitive
      if (inventoryMap[name] !== undefined) return inventoryMap[name];
      const lower = name.toLowerCase();
      for (const [k, v] of Object.entries(inventoryMap)) {
        if (k.toLowerCase() === lower) return v;
      }
      return 0;
    },
    [inventoryMap]
  );

  // Select a recipe and reset quantity/exclusions
  const selectRecipe = useCallback((id: string) => {
    setSelectedRecipeId(id);
    setQuantity(1);
    setExcludedIngredients(new Set());
  }, []);

  // Toggle ingredient exclusion
  const toggleExclude = useCallback((ingredientName: string) => {
    setExcludedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(ingredientName)) {
        next.delete(ingredientName);
      } else {
        next.add(ingredientName);
      }
      return next;
    });
  }, []);

  // Calculate max craftable
  const maxCraftable = useMemo(() => {
    if (selectedRecipe.oneTimeCraft) return 1;
    return getMaxCraftable(selectedRecipe, inventoryMap);
  }, [selectedRecipe, inventoryMap]);

  // Check if all non-excluded ingredients are satisfied
  const canCraft = useMemo(() => {
    return selectedRecipe.materials.every((ing) => {
      if (excludedIngredients.has(ing.name)) return true;
      return getOwned(ing.name) >= ing.count * quantity;
    });
  }, [selectedRecipe, quantity, excludedIngredients, getOwned]);

  // Base materials multiplied by quantity
  const baseMaterialsNeeded = useMemo(() => {
    return selectedRecipe.baseMaterials.map((mat) => {
      const needed = mat.count * quantity;
      const owned = getOwned(mat.name);
      const hasEnough = owned >= needed;
      const missing = Math.max(0, needed - owned);
      return { ...mat, needed, owned, hasEnough, missing };
    });
  }, [selectedRecipe, quantity, getOwned]);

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
            description="Calculate ingredients needed for crafting recipes"
          />
        </div>

        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <ChefHat className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">Select an Account</h3>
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
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          account.isOnline ? "bg-emerald-500" : "bg-zinc-500"
                        )}
                      />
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
            description="Calculate ingredients needed for crafting recipes"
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
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        account.isOnline ? "bg-emerald-500" : "bg-zinc-500"
                      )}
                    />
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
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* ── Left Panel: Recipe List ────────────────────────────────────── */}
          <div className="space-y-4">
            {CATEGORY_ORDER.map((cat) => {
              const recipes = grouped[cat];
              if (!recipes || recipes.length === 0) return null;
              return (
                <div key={cat} className="rounded-xl bg-card border border-border overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-border bg-muted/30">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {CATEGORY_LABELS[cat] || cat}
                    </h3>
                  </div>
                  <div className="p-1.5 space-y-0.5 max-h-[280px] overflow-y-auto">
                    {recipes.map((recipe) => (
                      <button
                        key={recipe.id}
                        onClick={() => selectRecipe(recipe.id)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-150",
                          selectedRecipeId === recipe.id
                            ? "bg-primary/10 text-primary border border-primary/20"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        )}
                      >
                        {recipe.name}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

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
                  <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0" />
                ) : (
                  <AlertCircle className="h-6 w-6 text-rose-500 shrink-0" />
                )}
                <div>
                  <p className={cn("font-medium", canCraft ? "text-emerald-400" : "text-rose-400")}>
                    {canCraft ? "Ready to Craft!" : "Not Enough Materials"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {canCraft
                      ? `You can craft ${selectedRecipe.name}${quantity > 1 ? ` x${quantity}` : ""}`
                      : "Collect more materials to craft"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right Panel: Recipe Detail ─────────────────────────────────── */}
          <div className="lg:col-span-3 space-y-4">
            {/* Recipe Header Card */}
            <div className="p-6 rounded-xl bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/20">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <ChefHat className="h-8 w-8 text-amber-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-foreground">{selectedRecipe.name}</h2>
                    <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground capitalize">
                      {CATEGORY_LABELS[selectedRecipe.category] || selectedRecipe.category}
                    </span>
                    {selectedRecipe.oneTimeCraft && (
                      <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                        One-Time Craft
                      </span>
                    )}
                  </div>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {selectedRecipe.oneTimeCraft
                      ? "This item can only be crafted once"
                      : "Repeatable craft - adjust quantity below"}
                  </p>

                  {/* Quantity selector for repeatable recipes */}
                  {!selectedRecipe.oneTimeCraft && (
                    <div className="flex items-center gap-3 mt-4">
                      <span className="text-sm font-medium text-muted-foreground">Quantity:</span>
                      <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
                        <button
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          disabled={quantity <= 1}
                          className="h-8 w-8 rounded-md flex items-center justify-center hover:bg-background transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          value={quantity}
                          onChange={(e) => {
                            const v = parseInt(e.target.value, 10);
                            if (v > 0) setQuantity(v);
                          }}
                          className="w-16 h-8 text-center bg-background rounded-md border border-border text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button
                          onClick={() => setQuantity((q) => q + 1)}
                          className="h-8 w-8 rounded-md flex items-center justify-center hover:bg-background transition-colors"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => setQuantity(Math.max(1, maxCraftable))}
                        className="h-8 px-3 rounded-md bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors"
                      >
                        Max{maxCraftable > 0 ? ` (${formatNumber(maxCraftable)})` : ""}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Direct Ingredients List */}
            <div className="rounded-xl bg-card border border-border overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-bold text-foreground">Direct Ingredients</h3>
                <span className="text-sm text-muted-foreground">
                  {selectedRecipe.materials.length} items
                </span>
              </div>
              <div>
                {selectedRecipe.materials.map((ing) => (
                  <IngredientRow
                    key={ing.name}
                    ingredient={ing}
                    quantity={quantity}
                    getOwned={getOwned}
                    excluded={excludedIngredients.has(ing.name)}
                    onToggleExclude={() => toggleExclude(ing.name)}
                  />
                ))}
              </div>
            </div>

            {/* Base Materials Required */}
            <div className="rounded-xl bg-card border border-border overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="font-bold text-foreground">Base Materials Required</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  All materials fully resolved to their base components
                  {quantity > 1 ? ` (x${quantity})` : ""}
                </p>
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {baseMaterialsNeeded.map((mat) => (
                  <div
                    key={mat.name}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg border transition-colors",
                      mat.hasEnough
                        ? "bg-emerald-500/5 border-emerald-500/20"
                        : "bg-rose-500/5 border-rose-500/20"
                    )}
                  >
                    <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <ItemIcon name={mat.name} size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{mat.name}</p>
                      <div className="flex items-center gap-1 text-xs">
                        <span
                          className={cn(
                            "tabular-nums",
                            mat.hasEnough ? "text-emerald-400" : "text-foreground"
                          )}
                        >
                          {formatNumber(mat.owned)}
                        </span>
                        <span className="text-muted-foreground">/</span>
                        <span className="tabular-nums text-foreground">
                          {formatNumber(mat.needed)}
                        </span>
                      </div>
                      {!mat.hasEnough && (
                        <p className="text-xs text-rose-400 mt-0.5">
                          Missing {formatNumber(mat.missing)}
                        </p>
                      )}
                    </div>
                    {mat.hasEnough ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                    )}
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
