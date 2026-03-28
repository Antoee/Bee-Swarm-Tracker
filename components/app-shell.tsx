"use client";

import { useState, createContext, useContext, ReactNode, useEffect } from "react";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";
import { MobileNav } from "@/components/mobile-nav";
import { AnimatedBackground } from "@/components/animated-background";
import { cn } from "@/lib/utils";

interface AppContextType {
  selectedAccountId: string | null;
  setSelectedAccountId: (id: string | null) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  isMobile: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppShell");
  }
  return context;
}

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    try {
      const savedAccount = window.localStorage.getItem("hivetracker:selected-account");
      const savedSidebar = window.localStorage.getItem("hivetracker:sidebar-collapsed");
      const savedApiKey = window.localStorage.getItem("hivetracker:api-key");
      if (savedAccount) {
        setSelectedAccountId(savedAccount);
      }
      if (savedSidebar === "true") {
        setSidebarCollapsed(true);
      }
      if (savedApiKey) {
        document.cookie = `viewerKey=${encodeURIComponent(savedApiKey)}; Path=/; Max-Age=31536000; SameSite=Lax`;
      }
    } catch {
      // Ignore storage failures.
    }
  }, []);

  useEffect(() => {
    try {
      if (selectedAccountId) {
        window.localStorage.setItem("hivetracker:selected-account", selectedAccountId);
      } else {
        window.localStorage.removeItem("hivetracker:selected-account");
      }
    } catch {
      // Ignore storage failures.
    }
  }, [selectedAccountId]);

  useEffect(() => {
    try {
      window.localStorage.setItem("hivetracker:sidebar-collapsed", String(sidebarCollapsed));
    } catch {
      // Ignore storage failures.
    }
  }, [sidebarCollapsed]);

  // Detect mobile/desktop
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setSidebarOpen(false);
      }
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    if (sidebarOpen && isMobile) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen, isMobile]);

  useEffect(() => {
    const reloadForChunkError = () => {
      try {
        const key = "hivetracker:chunk-reload-once";
        if (window.sessionStorage.getItem(key) === "1") {
          return;
        }
        window.sessionStorage.setItem(key, "1");
        window.location.reload();
      } catch {
        window.location.reload();
      }
    };

    const clearReloadFlag = () => {
      try {
        window.sessionStorage.removeItem("hivetracker:chunk-reload-once");
      } catch {
        // Ignore storage failures.
      }
    };

    const onError = (event: ErrorEvent) => {
      const message = String(event.message || "");
      if (/ChunkLoadError|Loading chunk|Failed to fetch RSC payload/i.test(message)) {
        reloadForChunkError();
      }
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = String((event.reason && (event.reason.message || event.reason.name || event.reason)) || "");
      if (/ChunkLoadError|Loading chunk|Failed to fetch RSC payload/i.test(reason)) {
        reloadForChunkError();
      }
    };

    clearReloadFlag();
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  return (
    <AppContext.Provider
      value={{
        selectedAccountId,
        setSelectedAccountId,
        sidebarCollapsed,
        setSidebarCollapsed,
        sidebarOpen,
        setSidebarOpen,
        isMobile,
      }}
    >
      <div className="min-h-screen bg-background relative">
        {/* Animated Background */}
        <AnimatedBackground />
        
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && isMobile && (
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Mobile Sidebar Drawer */}
        <div
          className={cn(
            "fixed left-0 top-0 z-50 h-screen w-72 bg-sidebar-background border-r border-sidebar-border transition-transform duration-300 md:hidden",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <Sidebar mobile onClose={() => setSidebarOpen(false)} />
        </div>

        {/* Main Content */}
        <div
          className={cn(
            "transition-all duration-300",
            // Desktop margin based on sidebar state
            "md:ml-64",
            sidebarCollapsed && "md:ml-16",
            // Mobile has no margin
            "ml-0"
          )}
        >
          <Header
            selectedAccountId={selectedAccountId}
            onAccountChange={setSelectedAccountId}
            onMenuClick={() => setSidebarOpen(true)}
          />
          <main className="p-4 md:p-6 pb-24 md:pb-6">{children}</main>
        </div>

        {/* Mobile Bottom Navigation */}
        <MobileNav />
      </div>
    </AppContext.Provider>
  );
}
