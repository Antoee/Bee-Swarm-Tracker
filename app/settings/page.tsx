"use client";

import { useEffect, useState } from "react";

import { createUploadKey, fetchExportAccountData, formatUploadScript, useAccounts } from "@/lib/firebase-hooks";
import { cn } from "@/lib/utils";
import {
  Settings,
  Database,
  Palette,
  Bell,
  ChevronDown,
  Check,
  Download,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";

type SettingsTab = "general" | "appearance" | "notifications" | "data";
const SAVED_API_KEY_STORAGE = "hivetracker:api-key";

const ACCENT_VALUES: Record<string, string> = {
  amber: "45 90% 55%",
  cyan: "190 90% 50%",
  emerald: "145 60% 45%",
  rose: "350 85% 60%",
  purple: "270 80% 65%",
  blue: "220 85% 60%",
};

const tabs = [
  { id: "general" as SettingsTab, label: "General", icon: Settings },
  { id: "appearance" as SettingsTab, label: "Appearance", icon: Palette },
  { id: "notifications" as SettingsTab, label: "Notifications", icon: Bell },
  { id: "data" as SettingsTab, label: "Data", icon: Database },
];

export default function SettingsPage() {
  return <SettingsContent />;
}

function SettingsContent() {
  const { accounts } = useAccounts();
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [theme, setTheme] = useState<"dark" | "light" | "system">("dark");
  const [accentColor, setAccentColor] = useState("amber");
  const [fontSize, setFontSize] = useState<"small" | "medium" | "large">("medium");
  const [showAnimations, setShowAnimations] = useState(true);
  const [notifications, setNotifications] = useState({
    planterAlerts: true,
    accountOffline: true,
  });
  const [exportAccountId, setExportAccountId] = useState<string | null>(null);
  const [scriptText, setScriptText] = useState("");
  const [scriptLoading, setScriptLoading] = useState(false);
  const [scriptError, setScriptError] = useState<string | null>(null);
  const [savedApiKey, setSavedApiKey] = useState("");

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem("hivetracker:theme");
      const savedAccent = window.localStorage.getItem("hivetracker:accent");
      const savedFontSize = window.localStorage.getItem("hivetracker:font-size");
      const savedAnimations = window.localStorage.getItem("hivetracker:animations");
      const savedNotifications = window.localStorage.getItem("hivetracker:notifications");
      const storedApiKey = window.localStorage.getItem(SAVED_API_KEY_STORAGE);

      if (savedTheme === "dark" || savedTheme === "light" || savedTheme === "system") setTheme(savedTheme);
      if (savedAccent && ACCENT_VALUES[savedAccent]) setAccentColor(savedAccent);
      if (savedFontSize === "small" || savedFontSize === "medium" || savedFontSize === "large") setFontSize(savedFontSize);
      if (savedAnimations === "true" || savedAnimations === "false") setShowAnimations(savedAnimations === "true");
      if (savedNotifications) {
        const parsed = JSON.parse(savedNotifications);
        setNotifications((current) => ({ ...current, ...parsed }));
      }
      if (storedApiKey) {
        setSavedApiKey(storedApiKey);
        setScriptText(formatUploadScript(storedApiKey));
      }
    } catch {
      // Ignore storage failures.
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    const resolvedTheme = theme === "system" ? (prefersLight ? "light" : "dark") : theme;

    root.classList.toggle("theme-light", resolvedTheme === "light");
    root.classList.toggle("animations-disabled", !showAnimations);
    root.style.fontSize = fontSize === "small" ? "14px" : fontSize === "large" ? "18px" : "16px";

    const accent = ACCENT_VALUES[accentColor] || ACCENT_VALUES.amber;
    root.style.setProperty("--primary", accent);
    root.style.setProperty("--ring", accent);
    root.style.setProperty("--sidebar-primary", accent);

    try {
      window.localStorage.setItem("hivetracker:theme", theme);
      window.localStorage.setItem("hivetracker:accent", accentColor);
      window.localStorage.setItem("hivetracker:font-size", fontSize);
      window.localStorage.setItem("hivetracker:animations", String(showAnimations));
      window.localStorage.setItem("hivetracker:notifications", JSON.stringify(notifications));
    } catch {
      // Ignore storage failures.
    }
  }, [theme, accentColor, fontSize, showAnimations, notifications]);

  const exportAccount = accounts.find((a) => a.id === exportAccountId);

  const handleExportJSON = () => {
    void (async () => {
      if (!exportAccountId || !exportAccount) return;
      const data = await fetchExportAccountData(exportAccountId);
      if (!data) return;
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${exportAccount.name}-export.json`;
      a.click();
      URL.revokeObjectURL(url);
    })();
  };

  const handleExportCSV = () => {
    void (async () => {
      if (!exportAccountId || !exportAccount) return;
      const data = await fetchExportAccountData(exportAccountId);
      if (!data) return;
      const row = {
        accountId: data.summary?.accountId || exportAccount.id,
        player: data.summary?.player || exportAccount.name,
        version: data.version || exportAccount.version,
        updatedAt: data.account?.updatedAt ? JSON.stringify(data.account.updatedAt) : "",
        payload: JSON.stringify(data.account?.payload || {}),
      };
      const headers = Object.keys(row).join(",");
      const values = Object.values(row)
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",");
      const blob = new Blob([`${headers}\n${values}`], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${exportAccount.name}-export.csv`;
      a.click();
      URL.revokeObjectURL(url);
    })();
  };

  const handleGenerateScript = async () => {
    setScriptLoading(true);
    setScriptError(null);
    try {
      if (!savedApiKey) {
        const data = await createUploadKey();
        setSavedApiKey(data.apiKey);
        window.localStorage.setItem(SAVED_API_KEY_STORAGE, data.apiKey);
        setScriptText(data.loadstring || formatUploadScript(data.apiKey, data.scriptUrl));
      } else {
        setScriptText(formatUploadScript(savedApiKey));
      }
    } catch (error) {
      setScriptError(error instanceof Error ? error.message : "Failed to generate script.");
      setScriptText("");
    } finally {
      setScriptLoading(false);
    }
  };

  const handleGenerateNewKey = async () => {
    setScriptLoading(true);
    setScriptError(null);
    try {
      const data = await createUploadKey();
      setSavedApiKey(data.apiKey);
      window.localStorage.setItem(SAVED_API_KEY_STORAGE, data.apiKey);
      setScriptText(data.loadstring || formatUploadScript(data.apiKey, data.scriptUrl));
    } catch (error) {
      setScriptError(error instanceof Error ? error.message : "Failed to generate script.");
    } finally {
      setScriptLoading(false);
    }
  };

  // Font size affects spacing
  const spacingClass = {
    small: "gap-4",
    medium: "gap-5",
    large: "gap-6",
  }[fontSize];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure your HiveTracker preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <nav className="space-y-1">
            {tabs.map((tab, index) => (
              <motion.button
                key={tab.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-left",
                  activeTab === tab.id
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <tab.icon className="h-5 w-5" />
                <span className="text-sm font-medium">{tab.label}</span>
              </motion.button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className={cn("lg:col-span-3", spacingClass)}>
          <AnimatePresence mode="wait">
            {activeTab === "general" && (
              <motion.div
                key="general"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <SettingsSection
                  title="Upload Script"
                  description="Generate a script to upload your game data"
                >
                  <div className="p-4 rounded-lg bg-muted/50 border border-border">
                    <p className="text-sm text-muted-foreground mb-4">
                      Use the upload script to sync your Bee Swarm Simulator data
                      with HiveTracker. The script runs in Roblox and sends your
                      game data to Firebase.
                    </p>
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <Button
                          className="gap-2 transition-transform hover:scale-105 active:scale-95"
                          onClick={handleGenerateScript}
                          disabled={scriptLoading}
                        >
                          {scriptLoading ? "Generating..." : "Generate Upload Script"}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={handleGenerateNewKey}
                          disabled={scriptLoading}
                        >
                          Generate New Key
                        </Button>
                      </div>
                      <div className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
                        <span className="text-muted-foreground">Current API key: </span>
                        <span className="font-mono text-foreground">{savedApiKey || "Not generated yet"}</span>
                      </div>
                    </div>
                    {(scriptText || scriptError) && (
                      <div className="mt-4 space-y-3">
                        {scriptError ? (
                          <p className="text-sm text-destructive">{scriptError}</p>
                        ) : (
                          <>
                            <pre className="max-h-64 overflow-auto rounded-lg border border-border bg-background p-3 text-xs text-foreground">
{scriptText}
                            </pre>
                            <div className="flex flex-wrap gap-2">
                              <Button
                                variant="outline"
                                className="gap-2"
                                onClick={() => navigator.clipboard.writeText(scriptText)}
                              >
                                <Copy className="h-4 w-4" />
                                Copy Script
                              </Button>
                              {savedApiKey && (
                                <Button
                                  variant="outline"
                                  className="gap-2"
                                  onClick={() => navigator.clipboard.writeText(savedApiKey)}
                                >
                                  <Copy className="h-4 w-4" />
                                  Copy API Key
                                </Button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </SettingsSection>
              </motion.div>
            )}

            {activeTab === "appearance" && (
              <motion.div
                key="appearance"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <SettingsSection
                  title="Theme"
                  description="Choose your preferred color theme"
                >
                  <div className="grid grid-cols-3 gap-3">
                    {(["dark", "light", "system"] as const).map((t) => (
                      <motion.button
                        key={t}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setTheme(t)}
                        className={cn(
                          "p-4 rounded-lg border transition-all capitalize",
                          theme === t
                            ? "bg-primary/10 border-primary text-primary"
                            : "bg-muted/50 border-border text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {t}
                      </motion.button>
                    ))}
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Accent Color"
                  description="Choose your accent color for highlights"
                >
                  <div className="flex gap-3">
                    {[
                      { id: "amber", color: "bg-amber-500" },
                      { id: "cyan", color: "bg-cyan-500" },
                      { id: "emerald", color: "bg-emerald-500" },
                      { id: "rose", color: "bg-rose-500" },
                      { id: "purple", color: "bg-purple-500" },
                      { id: "blue", color: "bg-blue-500" },
                    ].map((c) => (
                      <motion.button
                        key={c.id}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setAccentColor(c.id)}
                        className={cn(
                          "h-10 w-10 rounded-lg transition-all",
                          c.color,
                          accentColor === c.id
                            ? "ring-2 ring-offset-2 ring-offset-background ring-primary scale-110"
                            : ""
                        )}
                      />
                    ))}
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Font Size & Spacing"
                  description="Adjust the text size and spacing throughout the app"
                >
                  <div className="grid grid-cols-3 gap-3">
                    {(["small", "medium", "large"] as const).map((size) => (
                      <motion.button
                        key={size}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setFontSize(size)}
                        className={cn(
                          "p-4 rounded-lg border transition-all capitalize",
                          fontSize === size
                            ? "bg-primary/10 border-primary text-primary"
                            : "bg-muted/50 border-border text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <span className={cn(
                          size === "small" && "text-sm",
                          size === "medium" && "text-base",
                          size === "large" && "text-lg"
                        )}>
                          {size}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </SettingsSection>

                <SettingsSection
                  title="Animations"
                  description="Enable or disable interface animations"
                >
                  <ToggleSetting
                    label="Show Animations"
                    description="Enable smooth animations and transitions"
                    checked={showAnimations}
                    onChange={setShowAnimations}
                  />
                </SettingsSection>
              </motion.div>
            )}

            {activeTab === "notifications" && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <SettingsSection
                  title="Notification Preferences"
                  description="Configure which notifications you receive"
                >
                  <div className="space-y-4">
                    <ToggleSetting
                      label="Planter Alerts"
                      description="Get notified when planters are ready to harvest"
                      checked={notifications.planterAlerts}
                      onChange={async (v) => {
                        if (v && "Notification" in window && Notification.permission === "default") {
                          await Notification.requestPermission().catch(() => undefined);
                        }
                        setNotifications({ ...notifications, planterAlerts: v });
                      }}
                    />
                    <ToggleSetting
                      label="Account Offline Alert"
                      description="Get notified when an account goes offline"
                      checked={notifications.accountOffline}
                      onChange={async (v) => {
                        if (v && "Notification" in window && Notification.permission === "default") {
                          await Notification.requestPermission().catch(() => undefined);
                        }
                        setNotifications({ ...notifications, accountOffline: v });
                      }}
                    />
                  </div>
                </SettingsSection>
              </motion.div>
            )}

            {activeTab === "data" && (
              <motion.div
                key="data"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <SettingsSection
                  title="Export Data"
                  description="Download a backup of your account data"
                >
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground block mb-2">
                        Select Account to Export
                      </label>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" className="w-full justify-between">
                            <span>
                              {exportAccount?.name || "Select an account"}
                            </span>
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-full">
                          {accounts.map((account) => (
                            <DropdownMenuItem
                              key={account.id}
                              onClick={() => setExportAccountId(account.id)}
                              className="flex items-center justify-between"
                            >
                              <span>{account.name}</span>
                              {exportAccountId === account.id && (
                                <Check className="h-4 w-4 text-primary" />
                              )}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <AnimatePresence>
                      {exportAccountId && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex gap-3"
                        >
                          <Button
                            variant="outline"
                            className="gap-2 transition-transform hover:scale-105 active:scale-95"
                            onClick={handleExportJSON}
                          >
                            <Download className="h-4 w-4" />
                            Export as JSON
                          </Button>
                          <Button
                            variant="outline"
                            className="gap-2 transition-transform hover:scale-105 active:scale-95"
                            onClick={handleExportCSV}
                          >
                            <Download className="h-4 w-4" />
                            Export as CSV
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </SettingsSection>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl bg-card border border-border p-6"
    >
      <div className="mb-4">
        <h3 className="text-lg font-bold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </motion.div>
  );
}

function ToggleSetting({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <motion.div 
      whileHover={{ scale: 1.01 }}
      className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border"
    >
      <div>
        <p className="font-medium text-foreground">{label}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors duration-200",
          checked ? "bg-primary" : "bg-muted border border-border"
        )}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className={cn(
            "absolute top-1 h-4 w-4 rounded-full bg-white",
            checked ? "left-6" : "left-1"
          )}
        />
      </button>
    </motion.div>
  );
}
