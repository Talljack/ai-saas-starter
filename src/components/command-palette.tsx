"use client";

import { ArrowRight, Globe, Moon, Search, Sparkles, Sun, X } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { siteConfig } from "@/config/site";
import { OPEN_COMMAND_EVENT } from "@/lib/auth/events";
import { useI18n } from "@/lib/i18n/provider";
import { useTheme } from "@/lib/theme/provider";

export default function CommandPalette() {
  const router = useRouter();
  const { dict, toggleLocale } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onOpen = () => {
      setQuery("");
      setOpen(true);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener(OPEN_COMMAND_EVENT, onOpen);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener(OPEN_COMMAND_EVENT, onOpen);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const items = useMemo(
    () => [
      {
        id: "studio",
        group: dict.command.groupPages,
        label: dict.command.openStudio,
        icon: Sparkles,
        run: () => router.push("/app"),
      },
      ...(siteConfig.features.agentSearch
        ? [
            {
              id: "agent-search",
              group: dict.command.groupPages,
              label:
                query.trim().length > 1
                  ? `Agent Search: "${query.trim()}"`
                  : "Agent Search (/search)",
              icon: Search,
              run: () =>
                router.push(
                  query.trim().length > 1
                    ? `/search?q=${encodeURIComponent(query.trim())}`
                    : "/search"
                ),
            },
          ]
        : []),
      {
        id: "dashboard",
        group: dict.command.groupPages,
        label: dict.command.openDashboard,
        icon: ArrowRight,
        run: () => router.push("/dashboard"),
      },
      {
        id: "pricing",
        group: dict.command.groupPages,
        label: dict.command.openPricing,
        icon: ArrowRight,
        run: () => router.push("/pricing"),
      },
      {
        id: "theme",
        group: dict.command.groupActions,
        label: dict.command.switchTheme,
        icon: theme === "dark" ? Sun : Moon,
        run: () => toggleTheme(),
      },
      {
        id: "lang",
        group: dict.command.groupActions,
        label: dict.command.switchLang,
        icon: Globe,
        run: () => toggleLocale(),
      },
    ],
    [dict, query, router, theme, toggleTheme, toggleLocale]
  );

  const filtered = items.filter((item) => {
    if (item.id === "agent-search" && query.trim().length > 1) return true;
    return item.label.toLowerCase().includes(query.trim().toLowerCase());
  });

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-3 pt-20 sm:px-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-lg max-h-[80vh] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-secondary)] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.command.placeholder}
            className="h-8 w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={dict.auth.close}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-[var(--text-secondary)]">
              {dict.command.noResults}
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        item.run();
                        setOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-[var(--accent)]" />
                        <span>{item.label}</span>
                      </span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {item.group}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
