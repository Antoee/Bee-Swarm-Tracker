"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/components/app-shell";
import { PlanterCard, NectarTimerCard } from "@/components/planter-card";
import { LoadingState, EmptyState } from "@/components/empty-state";
import { useAccount, useAccounts, usePlanters } from "@/lib/firebase-hooks";
import { cn } from "@/lib/utils";
import {
  Flower2,
  ChevronDown,
  Check,
  Droplet,
  MapPin,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
export default function PlantersPage() {
  return <PlantersView />;
}

function PlantersView() {
  const { selectedAccountId, setSelectedAccountId } = useApp();
  const { accounts } = useAccounts();
  const { planters, loading } = usePlanters(selectedAccountId || "");
  const { account } = useAccount(selectedAccountId || "");
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
  const nectarTimers = account?.nectars || [];

  // Group planters by field
  const plantersByField = planters.reduce((acc, planter) => {
    if (!acc[planter.field]) acc[planter.field] = [];
    acc[planter.field].push(planter);
    return acc;
  }, {} as Record<string, typeof planters>);

  if (!selectedAccountId) {
    return (
      <motion.div 
        className="space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Planters & Nectar</h1>
          <p className="text-muted-foreground mt-1">
            Track your planters and nectar progress
          </p>
        </div>
        
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Flower2 className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">Select an Account</h3>
          <p className="text-muted-foreground text-center mb-6 max-w-md">
            Choose an account to view planter and nectar data
          </p>
          <Dialog open={accountDialogOpen} onOpenChange={setAccountDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <Users className="h-5 w-5" />
                Select Account
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Select Account</DialogTitle>
              </DialogHeader>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {accounts.map((account) => (
                  <button
                    key={account.id}
                    onClick={() => {
                      setSelectedAccountId(account.id);
                      setAccountDialogOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-lg border transition-all",
                      selectedAccountId === account.id
                        ? "bg-primary/10 border-primary"
                        : "bg-card border-border hover:bg-muted"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-3 w-3 rounded-full",
                        account.isOnline ? "bg-emerald-500" : "bg-muted-foreground"
                      )} />
                      <span className="font-medium">{account.name}</span>
                    </div>
                    {selectedAccountId === account.id && (
                      <Check className="h-5 w-5 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>
    );
  }

  if (loading) {
    return <LoadingState message="Loading planter data..." />;
  }

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <motion.div 
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Planters & Nectar
          </h1>
          <p className="text-muted-foreground mt-1">
            Viewing data for{" "}
            <span className="text-foreground font-medium">
              {selectedAccount?.name}
            </span>
          </p>
        </div>

        {/* Account Selector Button */}
        <Dialog open={accountDialogOpen} onOpenChange={setAccountDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Users className="h-4 w-4" />
              {selectedAccount?.name || "Select Account"}
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Select Account</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {accounts.map((account) => (
                <button
                  key={account.id}
                  onClick={() => {
                    setSelectedAccountId(account.id);
                    setAccountDialogOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between p-3 rounded-lg border transition-all",
                    selectedAccountId === account.id
                      ? "bg-primary/10 border-primary"
                      : "bg-card border-border hover:bg-muted"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-3 w-3 rounded-full",
                      account.isOnline ? "bg-emerald-500" : "bg-muted-foreground"
                    )} />
                    <span className="font-medium">{account.name}</span>
                  </div>
                  {selectedAccountId === account.id && (
                    <Check className="h-5 w-5 text-primary" />
                  )}
                </button>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Nectar Timers Section */}
      <motion.div 
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="flex items-center gap-2">
          <Droplet className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold text-foreground">Nectar Timers</h2>
        </div>
        {nectarTimers.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {nectarTimers.map((timer, index) => (
              <motion.div
                key={timer.type}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <NectarTimerCard timer={timer} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
            No active nectar timers were found in the latest upload for this account.
          </div>
        )}
      </motion.div>

      {/* Active Planters Section */}
      <motion.div 
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flower2 className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">
              Active Planters
            </h2>
          </div>
          <span className="text-sm text-muted-foreground">
            {planters.length} planter{planters.length !== 1 ? "s" : ""} active
          </span>
        </div>

        <AnimatePresence mode="wait">
          {planters.length > 0 ? (
            Object.entries(plantersByField).length > 1 ? (
              // Grouped by field
              <motion.div 
                className="space-y-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {Object.entries(plantersByField).map(([field, fieldPlanters], index) => (
                  <motion.div 
                    key={field} 
                    className="space-y-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <h3 className="font-medium text-foreground">{field}</h3>
                      <span className="text-xs text-muted-foreground">
                        ({fieldPlanters.length})
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {fieldPlanters.map((planter, i) => (
                        <motion.div
                          key={planter.id}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3, delay: i * 0.05 }}
                        >
                          <PlanterCard planter={planter} />
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              // Single grid
              <motion.div 
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {planters.map((planter, index) => (
                  <motion.div
                    key={planter.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <PlanterCard planter={planter} />
                  </motion.div>
                ))}
              </motion.div>
            )
          ) : (
            <EmptyState
              icon={Flower2}
              title="No Active Planters"
              description="Planters placed in-game will appear here with their progress and time remaining"
            />
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
