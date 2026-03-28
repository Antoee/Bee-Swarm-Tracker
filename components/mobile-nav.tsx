"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Hexagon,
  BarChart3,
  Calculator,
  MoreHorizontal,
} from "lucide-react";
import { useState } from "react";
import {
  Scroll,
  Shield,
  Sticker,
  Flower2,
  Settings,
  Package,
  Hammer,
  X,
} from "lucide-react";

const mainNavItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Stats", href: "/stats", icon: BarChart3 },
  { name: "Hive", href: "/hive", icon: Hexagon },
  { name: "Calc", href: "/calculators", icon: Calculator },
  { name: "More", href: "#more", icon: MoreHorizontal },
];

const moreNavItems = [
  { name: "Total Items", href: "/inventory", icon: Package },
  { name: "Hive Builder", href: "/hive/builder", icon: Hammer },
  { name: "Quests", href: "/quests", icon: Scroll },
  { name: "Equipment", href: "/equipment", icon: Shield },
  { name: "Stickers", href: "/stickers", icon: Sticker },
  { name: "Planters", href: "/planters", icon: Flower2 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function MobileNav() {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);

  return (
    <>
      {/* More Menu Overlay */}
      {showMore && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setShowMore(false)}
        />
      )}

      {/* More Menu Panel */}
      <div
        className={cn(
          "fixed bottom-16 left-0 right-0 z-50 bg-card border-t border-border rounded-t-2xl transition-transform duration-300 md:hidden",
          showMore ? "translate-y-0" : "translate-y-full"
        )}
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">More</h3>
            <button
              onClick={() => setShowMore(false)}
              className="p-1 rounded-lg hover:bg-muted"
            >
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {moreNavItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  prefetch={false}
                  onClick={() => setShowMore(false)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="text-[10px] font-medium">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 h-16 bg-card/95 backdrop-blur-xl border-t border-border md:hidden safe-area-bottom">
        <div className="flex h-full items-center justify-around px-2">
          {mainNavItems.map((item) => {
            const isMore = item.href === "#more";
            const isActive =
              !isMore &&
              (pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href)));

            if (isMore) {
              return (
                <button
                  key={item.name}
                  onClick={() => setShowMore(!showMore)}
                  className={cn(
                    "flex flex-col items-center gap-0.5 p-2 rounded-xl transition-all min-w-[60px]",
                    showMore
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="text-[10px] font-medium">{item.name}</span>
                </button>
              );
            }

            return (
              <Link
                key={item.name}
                href={item.href}
                prefetch={false}
                onClick={() => setShowMore(false)}
                className={cn(
                  "flex flex-col items-center gap-0.5 p-2 rounded-xl transition-all min-w-[60px]",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <div
                  className={cn(
                    "p-1.5 rounded-lg transition-colors",
                    isActive && "bg-primary/10"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-medium">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
