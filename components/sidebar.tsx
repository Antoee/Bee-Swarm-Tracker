"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Hexagon,
  Scroll,
  Sticker,
  Flower2,
  Calculator,
  Settings,
  ChevronLeft,
  ChevronRight,
  Hammer,
  Package,
  BarChart3,
  LineChart,
  X,
} from "lucide-react";
import { useApp } from "@/components/app-shell";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Stats", href: "/stats", icon: BarChart3 },
  { name: "Graphs", href: "/graphs", icon: LineChart },
  { name: "Total Items", href: "/inventory", icon: Package },
  { name: "Hive Layout", href: "/hive", icon: Hexagon },
  { name: "Hive Builder", href: "/hive/builder", icon: Hammer },
  { name: "Quests", href: "/quests", icon: Scroll },
  { name: "Stickers", href: "/stickers", icon: Sticker },
  { name: "Planters", href: "/planters", icon: Flower2 },
  { name: "Calculators", href: "/calculators", icon: Calculator },
  { name: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  mobile?: boolean;
  onClose?: () => void;
}

export function Sidebar({ mobile, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { sidebarCollapsed, setSidebarCollapsed } = useApp();

  // Mobile sidebar is always expanded
  const isCollapsed = mobile ? false : sidebarCollapsed;

  return (
    <aside
      className={cn(
        "h-screen bg-sidebar-background border-r border-sidebar-border transition-all duration-300",
        mobile ? "w-full" : "fixed left-0 top-0 z-40",
        !mobile && (isCollapsed ? "w-16" : "w-64")
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
        {(!isCollapsed || mobile) && (
          <Link href="/" className="flex items-center gap-2" onClick={onClose}>
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Hexagon className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">HiveTracker</span>
          </Link>
        )}
        {isCollapsed && !mobile && (
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center mx-auto">
            <Hexagon className="h-5 w-5 text-primary-foreground" />
          </div>
        )}
        
        {/* Close button for mobile */}
        {mobile && onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-sidebar-accent transition-colors"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        )}

        {/* Collapse toggle for desktop */}
        {!mobile && (
          <button
            onClick={() => setSidebarCollapsed(!isCollapsed)}
            className={cn(
              "p-1.5 rounded-md hover:bg-sidebar-accent transition-colors",
              isCollapsed && "mx-auto mt-2"
            )}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="p-3 space-y-1 overflow-y-auto" style={{ maxHeight: "calc(100vh - 140px)" }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== "/" && pathname.startsWith(item.href));
          
          return (
          <Link
              key={item.name}
              href={item.href}
              prefetch={false}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
                isActive
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
              )}
            >
              <item.icon
                className={cn(
                  "h-5 w-5 shrink-0 transition-colors",
                  isActive ? "text-primary" : "group-hover:text-foreground"
                )}
              />
              {(!isCollapsed || mobile) && (
                <span className="text-sm font-medium">{item.name}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Version Badge */}
      {(!isCollapsed || mobile) && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border">
            <p className="text-xs text-muted-foreground">Version</p>
            <p className="text-sm font-medium text-foreground">1.0.0</p>
          </div>
        </div>
      )}
    </aside>
  );
}
