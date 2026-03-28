"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/app-shell";
import { LoadingState, EmptyState } from "@/components/empty-state";
import { useAccounts, useAmulets, useEquipment } from "@/lib/firebase-hooks";
import { cn } from "@/lib/utils";
import { PageWrapper, PageHeader, containerVariants, itemVariants } from "@/components/page-wrapper";
import {
  Search,
  Shield,
  ChevronDown,
  Check,
  Star,
  Shirt,
  Footprints,
  Backpack,
  Wrench,
  Wind,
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
import type { Amulet, Equipment, EquipmentItem } from "@/lib/types";
import { AMULET_COLORS } from "@/lib/test-data";

export default function EquipmentPage() {
  return <EquipmentView />;
}

function EquipmentView() {
  const { selectedAccountId, setSelectedAccountId } = useApp();
  const { accounts } = useAccounts();
  const { amulets, loading: amuletsLoading } = useAmulets(selectedAccountId || "");
  const { equipment, loading: equipmentLoading } = useEquipment(selectedAccountId || "");

  const [searchQuery, setSearchQuery] = useState("");
  const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
  const loading = amuletsLoading || equipmentLoading;

  // Filter amulets by search
  const filteredAmulets = amulets.filter((amulet) =>
    amulet.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!selectedAccountId) {
    return (
      <PageWrapper className="space-y-6">
        <PageHeader 
          title="Equipment"
          description="View your equipped gear and amulets"
        />
        <div className="flex flex-col items-center justify-center py-16">
          <Shield className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            Select an Account
          </h3>
          <p className="text-muted-foreground mb-4 text-center">
            Choose an account to view equipment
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
      </PageWrapper>
    );
  }

  if (loading) {
    return <LoadingState message="Loading equipment..." />;
  }

  return (
    <PageWrapper className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <PageHeader 
          title="Equipment"
          description={`Viewing equipment for ${selectedAccount?.name}`}
        />

        {/* Account Selector */}
        <Dialog open={accountSelectorOpen} onOpenChange={setAccountSelectorOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="min-w-48 justify-between">
              <span className="text-sm">
                {selectedAccount?.name || "Select Account"}
              </span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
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

      {/* Currently Equipped Gear Section - Updated slots */}
      <div className="animate-in fade-in slide-in-from-bottom duration-500 delay-100">
        <h2 className="text-lg font-bold text-foreground mb-4">Currently Equipped</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <EquipmentSlot
            label="Mask"
            icon={Shield}
            item={equipment?.mask}
          />
          <EquipmentSlot
            label="Belt"
            icon={Shirt}
            item={equipment?.belt}
          />
          <EquipmentSlot
            label="Left Guard"
            icon={Shield}
            item={equipment?.leftGuard}
          />
          <EquipmentSlot
            label="Right Guard"
            icon={Shield}
            item={equipment?.rightGuard}
          />
          <EquipmentSlot
            label="Boots"
            icon={Footprints}
            item={equipment?.boots}
          />
          <EquipmentSlot
            label="Bag"
            icon={Backpack}
            item={equipment?.bag}
          />
          <EquipmentSlot
            label="Tool"
            icon={Wrench}
            item={equipment?.tool}
          />
          <EquipmentSlot
            label="Glider"
            icon={Wind}
            item={equipment?.glider}
          />
        </div>
      </div>

      {/* Amulets Section */}
      <div className="animate-in fade-in slide-in-from-bottom duration-500 delay-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">Amulets</h2>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search amulets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
        </div>
        
        {filteredAmulets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAmulets.map((amulet, index) => (
              <div
                key={amulet.id}
                className="animate-in fade-in slide-in-from-bottom duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <AmuletCard amulet={amulet} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Shield}
            title="No Amulets Found"
            description={searchQuery ? "Try adjusting your search" : "Amulets will appear here"}
          />
        )}
      </div>
    </PageWrapper>
  );
}

function EquipmentSlot({
  label,
  icon: Icon,
  item,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  item?: EquipmentItem;
}) {
  return (
    <div className={cn(
      "p-4 rounded-xl border transition-all duration-200 hover:scale-[1.02]",
      item ? "bg-card border-border" : "bg-muted/30 border-dashed border-border"
    )}>
      <div className="flex flex-col items-center text-center gap-2">
        <div className={cn(
          "h-12 w-12 rounded-lg flex items-center justify-center",
          item ? "bg-muted/70" : "bg-muted"
        )}>
          <Icon className={cn("h-6 w-6", item ? "text-foreground" : "text-muted-foreground")} />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          {item ? (
            <>
              <p className="text-sm font-medium text-foreground truncate max-w-full">{item.name}</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Empty</p>
          )}
        </div>
      </div>
    </div>
  );
}

function AmuletCard({ amulet }: { amulet: Amulet }) {
  const color = AMULET_COLORS[amulet.type] || "#ffd700";
  
  return (
    <div 
      className="group rounded-xl border p-4 transition-all duration-200 hover:scale-[1.02]"
      style={{ 
        background: `linear-gradient(135deg, ${color}10 0%, transparent 100%)`,
        borderColor: `${color}30`
      }}
    >
      <div className="flex items-start gap-3">
        {/* Amulet Icon */}
        <div 
          className="h-14 w-14 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
          style={{ backgroundColor: `${color}20`, border: `1px solid ${color}40` }}
        >
          <Shield className="h-7 w-7" style={{ color }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-foreground truncate">{amulet.name}</h3>
            <Star className="h-4 w-4 shrink-0" style={{ color }} />
          </div>
          <p className="text-xs text-muted-foreground capitalize mb-3">
            {amulet.type.replace("_", " ")} Amulet
          </p>

          {/* Stats */}
          <div className="space-y-1.5">
            {amulet.stats.map((stat, i) => {
              const isPositive = stat.isPositive ?? stat.value >= 0;
              return (
                <div
                  key={i}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-muted-foreground">{stat.name}</span>
                  <span
                    className={cn(
                      "font-medium",
                      isPositive ? "text-emerald-400" : "text-red-400"
                    )}
                  >
                    {isPositive ? "+" : ""}
                    {stat.value}{stat.unit || "%"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
