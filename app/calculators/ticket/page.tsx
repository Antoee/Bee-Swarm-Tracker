"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

import { useAccounts } from "@/lib/firebase-hooks";
import { cn, formatNumber } from "@/lib/utils";
import { ArrowLeft, Ticket, Plus, Minus, Zap, X, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  calculateTotalHoneyForTickets,
  calculateTicketsAffordable,
} from "@/lib/test-data";
import { PageWrapper, PageHeader, containerVariants, itemVariants } from "@/components/page-wrapper";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function TicketCalculatorPage() {
  return <TicketCalculator />;
}

function TicketCalculator() {
  const { accounts } = useAccounts();
  const [currentTickets, setCurrentTickets] = useState(0);
  const [targetTickets, setTargetTickets] = useState(1); // Default to 1
  const [honeyAvailable, setHoneyAvailable] = useState(1000000000);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  const selectedAccount = accounts.find((account) => account.id === selectedAccountId);

  // Total honey needed
  const totalHoneyNeeded = useMemo(() => {
    return calculateTotalHoneyForTickets(currentTickets + 1, targetTickets);
  }, [currentTickets, targetTickets]);

  // How many tickets can be afforded with available honey
  const ticketsAffordable = useMemo(() => {
    return calculateTicketsAffordable(currentTickets + 1, honeyAvailable);
  }, [currentTickets, honeyAvailable]);

  const canAfford = honeyAvailable >= totalHoneyNeeded;

  // Set to max affordable
  const setToMaxAffordable = () => {
    if (ticketsAffordable.count > 0) {
      setTargetTickets(ticketsAffordable.count);
    }
  };

  // Clear target tickets
  const clearTarget = () => {
    setTargetTickets(1);
  };

  const loadAccountData = (accountId: string) => {
    const account = accounts.find((entry) => entry.id === accountId);
    if (!account) return;
    setSelectedAccountId(accountId);
    setHoneyAvailable(account.honey || 0);
    setCurrentTickets(account.inventory?.find((item) => item.name.toLowerCase() === "ticket")?.count || 0);
  };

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
            title="Ticket Shop Calculator"
            description="Calculate honey cost for purchasing tickets"
          />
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
        <div className="space-y-4 animate-in fade-in slide-in-from-left duration-500 delay-100">
          {/* Tickets Already Bought */}
          <div className="p-4 rounded-xl bg-card border border-border">
            <label className="text-sm font-medium text-muted-foreground block mb-2">
              Tickets Already Bought
            </label>
            <input
              type="number"
              value={currentTickets || ""}
              onChange={(e) =>
                setCurrentTickets(Math.max(0, parseInt(e.target.value) || 0))
              }
              className="w-full h-12 px-4 rounded-lg bg-muted border border-border font-mono text-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              placeholder="0"
            />
            <p className="text-xs text-muted-foreground mt-2">
              How many tickets have you bought from this shop so far?
            </p>
          </div>

          {/* Target Tickets */}
          <div className="p-4 rounded-xl bg-card border border-border">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-muted-foreground">
                Tickets to Buy
              </label>
              {targetTickets > 1 && (
                <button
                  onClick={clearTarget}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                >
                  <X className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="transition-transform hover:scale-105"
                onClick={() => setTargetTickets(Math.max(1, targetTickets - 1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <input
                type="number"
                value={targetTickets || ""}
                onChange={(e) =>
                  setTargetTickets(Math.max(1, parseInt(e.target.value) || 1))
                }
                className="flex-1 h-12 px-4 rounded-lg bg-muted border border-border text-center font-mono text-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
              <Button
                variant="outline"
                size="icon"
                className="transition-transform hover:scale-105"
                onClick={() => setTargetTickets(targetTickets + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex gap-2 mt-3 flex-wrap">
              {[10, 50, 100, 500, 1000].map((n) => (
                <button
                  key={n}
                  onClick={() => setTargetTickets(n)}
                  className={cn(
                    "px-3 py-1.5 rounded text-sm font-medium transition-all hover:scale-105",
                    targetTickets === n
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {n}
                </button>
              ))}
              {ticketsAffordable.count > 0 && (
                <button
                  onClick={setToMaxAffordable}
                  className="px-3 py-1.5 rounded text-sm font-medium transition-all hover:scale-105 bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 flex items-center gap-1"
                >
                  <Zap className="h-3 w-3" />
                  Max ({ticketsAffordable.count})
                </button>
              )}
            </div>
          </div>

          {/* Honey Available */}
          <div className="p-4 rounded-xl bg-card border border-border">
            <label className="text-sm font-medium text-muted-foreground block mb-2">
              Honey Available
            </label>
            <input
              type="number"
              value={honeyAvailable || ""}
              onChange={(e) =>
                setHoneyAvailable(Math.max(0, parseInt(e.target.value) || 0))
              }
              className="w-full h-12 px-4 rounded-lg bg-muted border border-border font-mono text-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
            <div className="flex gap-2 mt-3 flex-wrap">
              {[1000000, 10000000, 100000000, 1000000000].map((n) => (
                <button
                  key={n}
                  onClick={() => setHoneyAvailable(n)}
                  className="px-3 py-1.5 rounded text-sm font-medium bg-muted text-muted-foreground hover:text-foreground transition-all hover:scale-105"
                >
                  {formatNumber(n)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="space-y-4 animate-in fade-in slide-in-from-right duration-500 delay-200">
          {/* Summary Card */}
          <div
            className={cn(
              "p-6 rounded-xl border transition-all",
              canAfford
                ? "bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/20"
                : "bg-gradient-to-br from-cyan-500/10 to-transparent border-cyan-500/20"
            )}
          >
            <div className="flex items-start gap-4 mb-6">
              <div
                className={cn(
                  "h-14 w-14 rounded-xl flex items-center justify-center shrink-0 transition-transform hover:scale-110",
                  canAfford
                    ? "bg-emerald-500/20 border border-emerald-500/30"
                    : "bg-cyan-500/20 border border-cyan-500/30"
                )}
              >
                <Ticket
                  className={cn(
                    "h-7 w-7",
                    canAfford ? "text-emerald-500" : "text-cyan-500"
                  )}
                />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Buy {formatNumber(targetTickets)} Ticket{targetTickets !== 1 ? "s" : ""}
                </h2>
                <p className="text-muted-foreground">
                  {canAfford
                    ? "You have enough honey!"
                    : `Need ${formatNumber(Math.max(0, totalHoneyNeeded - honeyAvailable))} more honey`}
                </p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-background/50 border border-border transition-transform hover:scale-[1.02]">
                <p className="text-sm text-muted-foreground">Total Cost</p>
                <p className="text-2xl font-bold text-amber-400">
                  {formatNumber(totalHoneyNeeded)}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-background/50 border border-border transition-transform hover:scale-[1.02]">
                <p className="text-sm text-muted-foreground">You Have</p>
                <p
                  className={cn(
                    "text-2xl font-bold",
                    canAfford ? "text-emerald-400" : "text-foreground"
                  )}
                >
                  {formatNumber(honeyAvailable)}
                </p>
              </div>
            </div>
          </div>

          {/* What You Can Afford - only show if can afford at least 1 */}
          {ticketsAffordable.count > 0 && (
            <div className="p-4 rounded-xl bg-card border border-border animate-in fade-in slide-in-from-bottom duration-300">
              <h3 className="font-bold text-foreground mb-2">With Your Honey</h3>
              <p className="text-muted-foreground">
                You can afford{" "}
                <span className="text-cyan-400 font-bold">
                  {ticketsAffordable.count}
                </span>{" "}
                ticket{ticketsAffordable.count !== 1 ? "s" : ""} for{" "}
                <span className="text-amber-400 font-bold">
                  {formatNumber(ticketsAffordable.spent)}
                </span>{" "}
                honey
              </p>
            </div>
          )}

          {/* Quick Stats */}
          <div className="p-4 rounded-xl bg-card border border-border">
            <h3 className="font-bold text-foreground mb-3">Quick Info</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Next ticket number:</span>
                <span className="font-mono text-foreground">#{currentTickets + 1}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Last ticket number:</span>
                <span className="font-mono text-foreground">#{currentTickets + targetTickets}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
