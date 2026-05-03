"use client";
import { useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { EXPERTS } from "@/data/experts";

export function ExpertLibrary() {
  const { T, B, lang } = useLang();
  const [activeId, setActiveId] = useState(EXPERTS[0].id);
  const e = EXPERTS.find(x => x.id === activeId)!;
  return (
    <div className="grid lg:grid-cols-[280px_minmax(0,1fr)] gap-8">
      <div>
        <div className="k mb-3">{T("library_title")}</div>
        <div className="space-y-2">
          {EXPERTS.map(x => (
            <button
              key={x.id}
              onClick={() => setActiveId(x.id)}
              className={`w-full text-left p-3 border transition-all
                ${activeId === x.id ? "border-[var(--accent)] bg-[rgba(110,231,255,0.06)]"
                  : "border-[var(--line)] hover:border-[#2a3140]"}`}
            >
              <div className="text-[14px] font-medium">{B(x.name)}</div>
              <div className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.16em] mt-0.5">
                {x.era} · {B(x.domain)}
              </div>
            </button>
          ))}
        </div>
      </div>

      <article key={e.id} className="card p-8 fadein">
        <div className="k mb-2">{B(e.domain)} · {e.era}</div>
        <h2 className="text-3xl font-medium mb-1">{B(e.name)}</h2>
        <p className="text-[15px] text-[var(--ink-soft)] italic font-serif border-l-2 border-[var(--accent)] pl-4 my-5 measure">
          {B(e.signature)}
        </p>

        <div className="k mb-3">{lang === "zh" ? "推理模式" : "Reasoning patterns"}</div>
        <div className="space-y-4 mb-8">
          {e.patterns.map((p, i) => (
            <div key={i} className="flex gap-4">
              <span className="font-mono text-[11px] text-[var(--ink-dim)] mt-1 w-6">{String(i + 1).padStart(2, "0")}</span>
              <div className="flex-1">
                <div className="text-[14px] font-medium mb-1">{B(p.name)}</div>
                <div className="text-[13px] text-[var(--ink-soft)] leading-relaxed">{B(p.body)}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="k mb-3">{lang === "zh" ? "示例：" : "Example:"} {B(e.example.prompt)}</div>
        <ol className="border border-[var(--line)] divide-y divide-[var(--line-soft)]">
          {e.example.chain.map((s, i) => (
            <li key={i} className="p-4 flex gap-4 text-[13px]">
              <span className="font-mono text-[11px] text-[var(--ink-dim)]">{i + 1}.</span>
              <span>{B(s)}</span>
            </li>
          ))}
        </ol>

        <div className="mt-6 border-l-2 border-[var(--warn)] pl-4 text-[13px] italic font-serif text-[var(--ink-soft)]">
          <span className="not-italic font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)] mr-2">
            {lang === "zh" ? "防御启发" : "Defensive heuristic"}
          </span>
          {B(e.defense)}
        </div>
      </article>
    </div>
  );
}
