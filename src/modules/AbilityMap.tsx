"use client";
import { useMemo, useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { useCognitive } from "@/state/CognitiveStateProvider";
import { EDGES, NODES } from "@/data/abilityMap";

const SIZE = 720;
const PAD = 90;

function project(x: number, y: number) {
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const r = (SIZE - PAD * 2) / 2;
  return { cx: cx + x * r, cy: cy + y * r };
}

const KIND_STYLE: Record<string, string> = {
  supports: "rgba(110, 231, 255, 0.45)",
  amplifies: "rgba(182, 147, 255, 0.55)",
  constrains: "rgba(255, 122, 144, 0.45)",
};

export function AbilityMap() {
  const { T, B, lang } = useLang();
  const { state } = useCognitive();
  const [active, setActive] = useState<string | null>("logic");

  const node = useMemo(() => NODES.find(n => n.id === active) ?? NODES[0], [active]);

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_440px] gap-8">
      <div className="card p-4 dot-bg">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full h-auto">
          <defs>
            <radialGradient id="halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(110,231,255,0.12)" />
              <stop offset="100%" stopColor="rgba(110,231,255,0)" />
            </radialGradient>
          </defs>
          <circle cx={SIZE/2} cy={SIZE/2} r={(SIZE-PAD*2)/2 + 24} fill="url(#halo)" />
          <circle cx={SIZE/2} cy={SIZE/2} r={(SIZE-PAD*2)/2} fill="none" stroke="var(--line)" strokeDasharray="2 4" />
          <circle cx={SIZE/2} cy={SIZE/2} r={(SIZE-PAD*2)/3} fill="none" stroke="var(--line-soft)" strokeDasharray="2 6" />
          <circle cx={SIZE/2} cy={SIZE/2} r={(SIZE-PAD*2)/6} fill="none" stroke="var(--line-soft)" strokeDasharray="2 6" />

          {EDGES.map((e, i) => {
            const A = NODES.find(n => n.id === e.a)!;
            const Bn = NODES.find(n => n.id === e.b)!;
            const pA = project(A.x, A.y);
            const pB = project(Bn.x, Bn.y);
            const isActive = active === e.a || active === e.b;
            return (
              <line key={i}
                x1={pA.cx} y1={pA.cy} x2={pB.cx} y2={pB.cy}
                stroke={KIND_STYLE[e.kind]}
                strokeWidth={isActive ? 1.6 : 0.8}
                opacity={isActive ? 1 : 0.5}
              />
            );
          })}

          {NODES.map(n => {
            const p = project(n.x, n.y);
            const v = state[n.id];
            const r = 22 + (v / 98) * 16;
            const isActive = active === n.id;
            return (
              <g key={n.id} style={{ cursor: "pointer" }} onClick={() => setActive(n.id)}>
                <circle cx={p.cx} cy={p.cy} r={r + 6} fill="none" stroke={isActive ? "var(--accent)" : "transparent"} strokeWidth={1} />
                <circle cx={p.cx} cy={p.cy} r={r}
                  fill={isActive ? "rgba(110,231,255,0.18)" : "rgba(20,25,35,0.9)"}
                  stroke={isActive ? "var(--accent)" : "var(--line)"}
                  strokeWidth={1.2}
                  className={isActive ? "" : "pulse-soft"}
                />
                <text x={p.cx} y={p.cy - 2} textAnchor="middle"
                  fontSize={lang === "zh" ? 13 : 12}
                  fill="var(--ink)"
                  fontFamily="var(--font-display)"
                  fontWeight={500}
                >
                  {B(n.label)}
                </text>
                <text x={p.cx} y={p.cy + 13} textAnchor="middle"
                  fontSize={10}
                  fill="var(--ink-dim)"
                  fontFamily="var(--font-mono)"
                >
                  {v.toFixed(1)}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px] mt-3 px-2">
          {(["supports", "amplifies", "constrains"] as const).map(k => (
            <div key={k} className="flex items-center gap-2 text-[var(--ink-dim)] font-mono uppercase tracking-[0.16em]">
              <span className="inline-block w-4 h-px" style={{ background: KIND_STYLE[k] }} />
              {k}
            </div>
          ))}
        </div>
      </div>

      <div className="card p-7 fadein" key={node.id}>
        <div className="k mb-2">{node.id.replace(/_/g, " ")}</div>
        <h3 className="text-2xl font-medium mb-1">{B(node.label)}</h3>
        <div className="font-mono text-[11px] text-[var(--ink-dim)] mb-4">
          score · {state[node.id].toFixed(1)} / 98
        </div>
        <p className="text-[var(--ink-soft)] leading-relaxed mb-4 italic font-serif">
          {B(node.short)}
        </p>
        <p className="text-[var(--ink)] leading-relaxed text-[14px] mb-5">
          {B(node.long)}
        </p>

        <Section title={lang === "zh" ? "子能力" : "Sub-skills"} items={node.sub} B={B} />
        <Section title={lang === "zh" ? "可观测信号" : "Observable signals"} items={node.signals} B={B} />
        <Section title={lang === "zh" ? "训练方法" : "Training methods"} items={node.training} B={B} />
      </div>
    </div>
  );
}

function Section({ title, items, B }: { title: string; items: { en: string; zh: string }[]; B: (b: { en: string; zh: string }) => string }) {
  return (
    <div className="mb-5">
      <div className="k mb-2">{title}</div>
      <ul className="space-y-1.5">
        {items.map((it, i) => (
          <li key={i} className="text-[13px] text-[var(--ink-soft)] flex gap-3">
            <span className="font-mono text-[var(--ink-dim)] mt-0.5">{String(i + 1).padStart(2, "0")}</span>
            <span>{B(it)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
