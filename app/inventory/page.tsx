"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import { LoadingState } from "@/components/empty-state";
import { useAccounts, useInventory } from "@/lib/firebase-hooks";
import { cn, formatNumber } from "@/lib/utils";
import {
  Package,
  ChevronDown,
  Check,
  Search,
} from "lucide-react";
import { getItemIconAsset } from "@/lib/asset-paths";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageWrapper, PageHeader, containerVariants, itemVariants } from "@/components/page-wrapper";

export default function InventoryPage() {
  return <InventoryContent />;
}

function InventoryContent() {
  const { accounts, loading: accountsLoading } = useAccounts();
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const { inventory, loading: inventoryLoading } = useInventory(selectedAccountId || "");
  const [searchQuery, setSearchQuery] = useState("");

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  useEffect(() => {
    if (!selectedAccountId && accounts.length > 0 && !accountsLoading) {
      setSelectedAccountId(accounts[0].id);
    }
  }, [selectedAccountId, accounts, accountsLoading]);

  // Filter items by search only - no categories
  const filteredItems = inventory
    .filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => b.count - a.count); // Sort by count descending

  if (accountsLoading) {
    return <LoadingState message="Loading accounts..." />;
  }

  // Must select an account first
  if (!selectedAccountId) {
    return (
      <PageWrapper className="space-y-6">
        <PageHeader 
          title="Total Items"
          description="View all items in your inventory"
        />
        <motion.div 
          className="flex items-center justify-center h-64"
          variants={itemVariants}
          initial="initial"
          animate="animate"
        >
          <div className="text-center">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              Select an Account
            </h3>
            <p className="text-muted-foreground mb-4">
              Choose an account to view its inventory
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button>Select Account</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {accounts.map((account) => (
                  <DropdownMenuItem
                    key={account.id}
                    onClick={() => setSelectedAccountId(account.id)}
                  >
                    {account.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </motion.div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <PageHeader 
          title="Total Items"
          description={`Viewing inventory for ${selectedAccount?.name}`}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              <span>{selectedAccount?.name || "Select Account"}</span>
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {accounts.map((account) => (
              <DropdownMenuItem
                key={account.id}
                onClick={() => setSelectedAccountId(account.id)}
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

      {/* Search */}
      <div className="relative animate-in slide-in-from-top duration-500 delay-100">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search items..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-10 pl-10 pr-4 rounded-lg bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
      </div>

      {/* Inventory Grid - Flat list, no categories */}
      {inventoryLoading ? (
        <LoadingState message="Loading inventory..." />
      ) : filteredItems.length === 0 ? (
        <div className="flex items-center justify-center h-32 text-muted-foreground">
          No items found
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 animate-in fade-in duration-500 delay-200">
          {filteredItems.map((item, index) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-all duration-200 hover:scale-[1.02] animate-in fade-in slide-in-from-bottom"
              style={{ animationDelay: `${Math.min(index * 20, 500)}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                  {getItemIconAsset(item.name) ? (
                    <img
                      src={getItemIconAsset(item.name)!}
                      alt={item.name}
                      className="h-8 w-8 object-contain"
                    />
                  ) : (
                    <Package className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {item.name}
                  </p>
                  <p className="text-lg font-bold text-amber-400">
                    {formatNumber(item.count)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageWrapper>
  );
}
