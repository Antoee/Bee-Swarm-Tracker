"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUploadKey, formatUploadScript, useAccounts } from "@/lib/firebase-hooks";
import { cn } from "@/lib/utils";
import {
  RefreshCw,
  Code,
  Search,
  Bell,
  ChevronDown,
  Check,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  selectedAccountId?: string | null;
  onAccountChange?: (accountId: string | null) => void;
  onMenuClick?: () => void;
}

export function Header({ selectedAccountId, onAccountChange, onMenuClick }: HeaderProps) {
  const { accounts } = useAccounts();
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [scriptText, setScriptText] = useState("");
  const [scriptLoading, setScriptLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshCooldownUntil, setRefreshCooldownUntil] = useState(0);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  const handleRefresh = () => {
    const now = Date.now();
    if (now < refreshCooldownUntil) return;
    setIsRefreshing(true);
    setRefreshCooldownUntil(now + 5000);
    window.setTimeout(() => setRefreshCooldownUntil(0), 5000);
    window.dispatchEvent(new CustomEvent("hivetracker:refresh"));
    router.refresh();
    window.setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleGenerateScript = async () => {
    setScriptLoading(true);
    try {
      const storedKey = typeof window !== "undefined" ? window.localStorage.getItem("hivetracker:api-key") : "";
      if (storedKey) {
        setScriptText(formatUploadScript(storedKey));
      } else {
        const data = await createUploadKey();
        if (typeof window !== "undefined") {
          window.localStorage.setItem("hivetracker:api-key", data.apiKey);
        }
        setScriptText(data.loadstring || formatUploadScript(data.apiKey, data.scriptUrl));
      }
      setShowScriptModal(true);
    } catch {
      setScriptText("Failed to generate script.");
      setShowScriptModal(true);
    } finally {
      setScriptLoading(false);
    }
  };

  const handleSearch = () => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return;
    const routes = [
      { keywords: ["dashboard", "home"], path: "/" },
      { keywords: ["stats", "graph"], path: "/stats" },
      { keywords: ["inventory", "items", "total items"], path: "/inventory" },
      { keywords: ["hive", "layout"], path: "/hive" },
      { keywords: ["builder"], path: "/hive/builder" },
      { keywords: ["quest", "quests"], path: "/quests" },
      { keywords: ["equipment", "amulet", "gear"], path: "/equipment" },
      { keywords: ["sticker", "stickers", "beequip", "beequips"], path: "/stickers" },
      { keywords: ["planter", "planters", "nectar"], path: "/planters" },
      { keywords: ["calculator", "calculators", "recipe", "ticket", "bond"], path: "/calculators" },
      { keywords: ["settings", "preferences"], path: "/settings" },
    ];
    const match = routes.find((entry) => entry.keywords.some((keyword) => query.includes(keyword)));
    router.push(match?.path || "/");
    setShowMobileSearch(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="flex h-full items-center justify-between px-3 md:px-6">
          {/* Left section */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onMenuClick}
              className="md:hidden hover:bg-muted"
            >
              <Menu className="h-5 w-5 text-foreground" />
            </Button>

            {/* Account Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="min-w-32 md:min-w-48 justify-between bg-card border-border hover:bg-muted text-xs md:text-sm h-8 md:h-9"
                >
                  <div className="flex items-center gap-2">
                    {selectedAccount ? (
                      <>
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full shrink-0",
                            selectedAccount.isOnline
                              ? "bg-emerald-500 live-indicator"
                              : "bg-zinc-500"
                          )}
                        />
                        <span className="font-medium truncate max-w-[80px] md:max-w-none">
                          {selectedAccount.name}
                        </span>
                      </>
                    ) : (
                      <span className="text-muted-foreground">
                        All Accounts
                      </span>
                    )}
                  </div>
                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-56 bg-card border-border"
              >
                <DropdownMenuItem
                  onClick={() => onAccountChange?.(null)}
                  className="flex items-center justify-between"
                >
                  <span>All Accounts</span>
                  {!selectedAccountId && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </DropdownMenuItem>
                {accounts.map((account) => (
                  <DropdownMenuItem
                    key={account.id}
                    onClick={() => onAccountChange?.(account.id)}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          account.isOnline
                            ? "bg-emerald-500"
                            : "bg-zinc-500"
                        )}
                      />
                      <span>{account.name}</span>
                    </div>
                    {selectedAccountId === account.id && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Desktop Search */}
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
                className="w-64 h-9 pl-9 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
              />
            </div>
          </div>

          {/* Right section */}
          <div className="flex items-center gap-1 md:gap-3">
            {/* Status Badge - Hide on small mobile */}
            <div className="hidden sm:flex items-center gap-2 px-2 md:px-3 py-1 md:py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="h-2 w-2 rounded-full bg-emerald-500 live-indicator" />
              <span className="text-[10px] md:text-xs font-medium text-emerald-400">
                Live
              </span>
            </div>

            {/* Generate Script Button - Desktop only */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleGenerateScript}
              className="hidden md:flex gap-2 bg-primary/10 border-primary/20 text-primary hover:bg-primary/20"
            >
              <Code className="h-4 w-4" />
              <span className="hidden lg:inline">{scriptLoading ? "Generating..." : "Generate Script"}</span>
            </Button>

            {/* Mobile Search Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowMobileSearch(!showMobileSearch)}
              className="lg:hidden hover:bg-muted h-8 w-8 md:h-9 md:w-9"
            >
              {showMobileSearch ? (
                <X className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Search className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>

            {/* Refresh Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshing || refreshCooldownUntil > Date.now()}
              className="hover:bg-muted h-8 w-8 md:h-9 md:w-9"
            >
              <RefreshCw
                className={cn(
                  "h-4 w-4 text-muted-foreground",
                  isRefreshing && "animate-spin"
                )}
              />
            </Button>

            {/* Notifications */}
            <Button variant="ghost" size="icon" className="hover:bg-muted h-8 w-8 md:h-9 md:w-9" onClick={() => router.push("/settings")}>
              <Bell className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {showMobileSearch && (
          <div className="absolute top-full left-0 right-0 p-3 bg-background border-b border-border lg:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search..."
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
                className="w-full h-10 pl-9 pr-4 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
              />
            </div>
          </div>
        )}
      </header>

      {/* Script Modal */}
      {showScriptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl p-4 md:p-6 rounded-xl bg-card border border-border shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg md:text-xl font-bold text-foreground mb-4">
              Upload Script
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Copy this Lua script and add it to your Natro Macro to upload data
              to HiveTracker.
            </p>
            <div className="relative">
              <pre className="p-3 md:p-4 rounded-lg bg-muted border border-border text-xs md:text-sm text-foreground overflow-x-auto font-mono">
{scriptText || "Click Generate Script to create the live uploader loadstring."}
              </pre>
              <Button
                size="sm"
                className="absolute top-2 right-2"
                onClick={() => {
                  navigator.clipboard.writeText(scriptText || "");
                }}
              >
                Copy
              </Button>
            </div>
            <div className="flex justify-end mt-4">
              <Button
                variant="outline"
                onClick={() => setShowScriptModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
