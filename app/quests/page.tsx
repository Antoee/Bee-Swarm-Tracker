"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/components/app-shell";
import { QuestCard } from "@/components/quest-card";
import { LoadingState, EmptyState } from "@/components/empty-state";
import { useAccounts, useQuests } from "@/lib/firebase-hooks";
import { cn } from "@/lib/utils";
import {
  Search,
  Filter,
  Scroll,
  Eye,
  EyeOff,
  ChevronDown,
  Check,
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

export default function QuestsPage() {
  return <QuestsView />;
}

function QuestsView() {
  const { selectedAccountId, setSelectedAccountId } = useApp();
  const { accounts } = useAccounts();
  const { quests, loading } = useQuests(selectedAccountId || "");

  const [searchQuery, setSearchQuery] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);
  const [filterType, setFilterType] = useState<"all" | "normal" | "beesmas" | "event">("all");
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);

  // Filter quests
  let filteredQuests = quests.filter((quest) => {
    const matchesSearch =
      quest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quest.giver.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCompleted = showCompleted || !quest.isCompleted;
    const matchesType = filterType === "all" || quest.type === filterType;
    return matchesSearch && matchesCompleted && matchesType;
  });

  // Sort: incomplete first, then by giver
  filteredQuests = [...filteredQuests].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) {
      return a.isCompleted ? 1 : -1;
    }
    return a.giver.localeCompare(b.giver);
  });

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  if (!selectedAccountId) {
    return (
      <motion.div 
        className="space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Quests</h1>
          <p className="text-muted-foreground mt-1">
            Track your quest progress across all accounts
          </p>
        </div>
        
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Scroll className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">Select an Account</h3>
          <p className="text-muted-foreground text-center mb-6 max-w-md">
            Choose an account to view and track quest progress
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
    return <LoadingState message="Loading quests..." />;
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
          <h1 className="text-2xl font-bold text-foreground">Quests</h1>
          <p className="text-muted-foreground mt-1">
            Viewing quests for{" "}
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

      {/* Toolbar */}
      <motion.div 
        className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-card border border-border"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search quests or givers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Type Filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as typeof filterType)}
            className="h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="all">All Types</option>
            <option value="normal">Normal</option>
            <option value="beesmas">Beesmas</option>
            <option value="event">Event</option>
          </select>

          {/* Show Completed Toggle */}
          <Button
            variant={showCompleted ? "default" : "outline"}
            onClick={() => setShowCompleted(!showCompleted)}
            className="gap-2"
          >
            {showCompleted ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {showCompleted ? "Showing All" : "Hide Completed"}
            </span>
          </Button>
        </div>
      </motion.div>

      {/* Stats Bar */}
      <motion.div 
        className="flex items-center gap-4 px-4 py-3 rounded-lg bg-muted/50 border border-border"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="text-sm text-muted-foreground">
            {quests.filter((q) => !q.isCompleted).length} Active
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-sm text-muted-foreground">
            {quests.filter((q) => q.isCompleted).length} Completed
          </span>
        </div>
        <div className="ml-auto text-sm text-muted-foreground">
          Showing {filteredQuests.length} of {quests.length}
        </div>
      </motion.div>

      {/* Quest Grid */}
      <AnimatePresence mode="wait">
        {filteredQuests.length > 0 ? (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {filteredQuests.map((quest, index) => (
              <motion.div
                key={quest.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.5) }}
              >
                <QuestCard quest={quest} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <EmptyState
            icon={Scroll}
            title="No Quests Found"
            description={
              searchQuery
                ? "Try adjusting your search or filters"
                : "Complete some quests in-game and they will appear here"
            }
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
