"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/app-shell";
import { HiveGrid, BeeCountList } from "@/components/hive-grid";
import { LoadingState } from "@/components/empty-state";
import { useAccounts, useBees } from "@/lib/firebase-hooks";
import { cn } from "@/lib/utils";
import { Hexagon, Check, Download, Share2, Crown, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageWrapper, PageHeader, containerVariants, itemVariants } from "@/components/page-wrapper";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Link from "next/link";

export default function HivePage() {
  return <HiveView />;
}

function HiveView() {
  const { selectedAccountId, setSelectedAccountId } = useApp();
  const { accounts } = useAccounts();
  const { bees, loading } = useBees(selectedAccountId || "");

  const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  // Calculate hive stats
  const giftedCount = bees.filter((b) => b.gifted).length;
  const avgLevel =
    bees.length > 0
      ? Math.round(bees.reduce((sum, b) => sum + b.level, 0) / bees.length)
      : 0;

  const handleShareHive = async () => {
    try {
      const payload = window.btoa(JSON.stringify({
        name: selectedAccount?.name || "Hive",
        hive: bees,
      }));
      const shareUrl = `${window.location.origin}/hive/builder?hive=${encodeURIComponent(payload)}`;
      await navigator.clipboard.writeText(shareUrl);
      setStatusMessage("Hive share link copied to clipboard.");
    } catch {
      setStatusMessage("Failed to create hive share link.");
    }
  };

  const handleDownloadHive = () => {
    try {
      const blob = new Blob([JSON.stringify({
        accountId: selectedAccountId,
        account: selectedAccount?.name,
        exportedAt: new Date().toISOString(),
        bees,
      }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${selectedAccount?.name || "hive"}-layout.json`;
      link.click();
      URL.revokeObjectURL(url);
      setStatusMessage("Hive layout downloaded.");
    } catch {
      setStatusMessage("Failed to download hive layout.");
    }
  };

  if (!selectedAccountId) {
    return (
      <PageWrapper className="space-y-6">
        <PageHeader 
          title="Hive Layout"
          description="View and analyze your hive composition"
        />
        <div className="flex flex-col items-center justify-center py-16">
          <Hexagon className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            Select an Account
          </h3>
          <p className="text-muted-foreground mb-4 text-center">
            Choose an account to view your hive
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
                    className="w-full p-3 rounded-lg bg-muted hover:bg-muted/80 text-left transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-between"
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
      </PageWrapper>
    );
  }

  if (loading) {
    return <LoadingState message="Loading hive data..." />;
  }

  return (
    <PageWrapper className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader 
          title="Hive Layout"
          description={`Viewing hive for ${selectedAccount?.name}`}
        />

        <div className="flex items-center gap-2 flex-wrap">
          {/* Account Selector Button */}
          <Dialog open={accountSelectorOpen} onOpenChange={setAccountSelectorOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="justify-between gap-2">
                <Users className="h-4 w-4" />
                <span className="text-sm truncate max-w-32">
                  {selectedAccount?.name}
                </span>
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
                      "w-full p-3 rounded-lg text-left transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-between",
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

          <Button variant="outline" size="icon" className="shrink-0" onClick={handleShareHive}>
            <Share2 className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="shrink-0" onClick={handleDownloadHive}>
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          {statusMessage}
        </div>
      )}

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <div className="p-3 md:p-4 rounded-xl bg-card border border-border">
          <p className="text-xs md:text-sm text-muted-foreground">Total Bees</p>
          <p className="text-xl md:text-2xl font-bold text-foreground">{bees.length}</p>
        </div>
        <div className="p-3 md:p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <p className="text-xs md:text-sm text-amber-400/80">Gifted</p>
          <div className="flex items-center gap-1">
            <p className="text-xl md:text-2xl font-bold text-amber-400">{giftedCount}</p>
            <Crown className="h-4 w-4 text-amber-400 hidden sm:block" />
          </div>
        </div>
        <div className="p-3 md:p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <p className="text-xs md:text-sm text-cyan-400/80">Avg Level</p>
          <p className="text-xl md:text-2xl font-bold text-cyan-400">{avgLevel}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hive Grid - centered */}
        <div className="lg:col-span-2 flex flex-col items-center">
          <HiveGrid
            bees={bees}
            showTitle={true}
            title={selectedAccount?.name || "My Hive"}
            onEditClick={() => window.location.href = "/hive/builder"}
          />
        </div>

        {/* Sidebar - Bee Counts */}
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-card border border-border">
            <h3 className="text-lg font-bold text-foreground mb-4">
              Bee Counts
            </h3>
            <BeeCountList bees={bees} />
          </div>
          
          {/* Edit Button for mobile */}
          <Link href="/hive/builder" className="block lg:hidden">
            <Button className="w-full gap-2">
              Edit Hive
            </Button>
          </Link>
        </div>
      </div>
    </PageWrapper>
  );
}
