"use client";
import { useLang } from "@/i18n/LangProvider";
import { LangToggle } from "./LangToggle";

const TABS = [
  { id: "overview", k: "nav_overview" },
  { id: "map", k: "nav_map" },
  { id: "diag", k: "nav_diag" },
  { id: "train", k: "nav_train" },
  { id: "bias", k: "nav_bias" },
  { id: "replay", k: "nav_replay" },
  { id: "library", k: "nav_library" },
  { id: "state", k: "nav_state" },
  { id: "memory", k: "nav_memory" },
  { id: "debias", k: "nav_debias" },
] as const;

export type TabId = typeof TABS[number]["id"];

export function Header({ tab, onTab }: { tab: TabId; onTab: (t: TabId) => void }) {
  const { T } = useLang();
  return (
    <header className="border-b border-[var(--line)] sticky top-0 bg-[rgba(7,8,11,0.92)] backdrop-blur-sm z-30">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 flex items-center h-14 gap-6">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="text-[15px] tracking-tight font-medium">{T("brand")}</span>
          <span className="hidden md:inline text-[11px] font-mono text-[var(--ink-dim)] uppercase tracking-[0.18em] pl-3 ml-3 border-l border-[var(--line)]">
            {T("brand_sub")}
          </span>
        </div>
        <nav className="ml-auto hidden md:flex items-center gap-1 overflow-x-auto">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => onTab(t.id)}
              className={`px-3 py-1.5 text-[12.5px] transition-colors whitespace-nowrap
                ${tab === t.id ? "text-[var(--ink)]" : "text-[var(--ink-dim)] hover:text-[var(--ink-soft)]"}`}
            >
              {T(t.k as any)}
              {tab === t.id && <span className="block h-px bg-[var(--accent)] mt-1" />}
            </button>
          ))}
        </nav>
        <div className="ml-auto md:ml-0">
          <LangToggle />
        </div>
      </div>

      <div className="md:hidden border-t border-[var(--line)] overflow-x-auto">
        <div className="flex gap-1 px-3 py-2">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => onTab(t.id)}
              className={`px-3 py-1.5 text-[12px] whitespace-nowrap border
                ${tab === t.id ? "border-[var(--accent)] text-[var(--ink)]" : "border-[var(--line)] text-[var(--ink-soft)]"}`}
            >
              {T(t.k as any)}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="9" fill="none" stroke="#6ee7ff" strokeWidth="1.4" />
      <path d="M7 16 H25 M16 7 V25" stroke="#6ee7ff" strokeWidth="1.4" />
      <circle cx="16" cy="16" r="3.2" fill="#6ee7ff" />
    </svg>
  );
}
