"use client";
import { useMemo } from "react";
import { useLang } from "@/i18n/LangProvider";
import { ALL_MODULES, useCognitive } from "@/state/CognitiveStateProvider";
import { NODES } from "@/data/abilityMap";

export function CognitiveStateView() {
  const { T, B, lang } = useLang();
  const { state, history, reset } = useCognitive();

  const radius = 130;
  const cx = 180;
  const cy = 180;

  const points = useMemo(() => {
    return ALL_MODULES.map((m, i) => {
      const angle = (i / ALL_MODULES.length) * Math.PI * 2 - Math.PI / 2;
      const r = (state[m] / 100) * radius;
      return {
        m,
        angle,
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        labelX: cx + Math.cos(angle) * (radius + 22),
        labelY: cy + Math.sin(angle) * (radius + 22),
      };
    });
  }, [state]);

  const polygon = points.map(p => `${p.x},${p.y}`).join(" ");

  return (
    <div className="grid lg:grid-cols-[420px_minmax(0,1fr)] gap-8">
      <div className="card p-6">
        <div className="k mb-3">{T("state_title")}</div>
        <svg viewBox="0 0 360 360" className="w-full">
          {[0.25, 0.5, 0.75, 1].map((f, i) => (
            <polygon
              key={i}
              fill="none"
              stroke="var(--line-soft)"
              strokeDasharray="2 4"
              points={ALL_MODULES.map((_, j) => {
                const a = (j / ALL_MODULES.length) * Math.PI * 2 - Math.PI / 2;
                return `${cx + Math.cos(a) * radius * f},${cy + Math.sin(a) * radius * f}`;
              }).join(" ")}
            />
          ))}
          {points.map((p, i) => (
            <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(p.angle) * radius} y2={cy + Math.sin(p.angle) * radius} stroke="var(--line-soft)" />
          ))}
          <polygon points={polygon} fill="rgba(110,231,255,0.16)" stroke="var(--accent)" strokeWidth={1.4} />
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={3} fill="var(--accent)" />
              <text
                x={p.labelX}
                y={p.labelY}
                fontSize={11}
                fill="var(--ink-soft)"
                fontFamily="var(--font-mono)"
                textAnchor={Math.cos(p.angle) > 0.3 ? "start" : Math.cos(p.angle) < -0.3 ? "end" : "middle"}
                dominantBaseline={Math.sin(p.angle) > 0.3 ? "hanging" : Math.sin(p.angle) < -0.3 ? "auto" : "central"}
              >
                {nameOf(p.m, lang).slice(0, 18)}
              </text>
              <text
                x={p.labelX}
                y={p.labelY + (Math.sin(p.angle) > 0 ? 14 : -14)}
                fontSize={10}
                fill="var(--ink-dim)"
                fontFamily="var(--font-mono)"
                textAnchor={Math.cos(p.angle) > 0.3 ? "start" : Math.cos(p.angle) < -0.3 ? "end" : "middle"}
              >
                {state[p.m].toFixed(1)}
              </text>
            </g>
          ))}
        </svg>
        <p className="text-[12px] text-[var(--ink-soft)] mt-1 leading-relaxed">{T("state_subtitle")}</p>
      </div>

      <div>
        <div className="card p-6 mb-5">
          <div className="k mb-3">{lang === "zh" ? "学习公式" : "Update rule"}</div>
          <pre className="font-mono text-[12px] text-[var(--ink-soft)] leading-relaxed overflow-x-auto">
{`State(t+1)[m] = clamp(
    State(t)[m]
  + 2.4 · (accuracy − 0.5) · 2
        · (0.6 + 0.18 · difficulty)
        · 12000 / max(1500, duration_ms),
  5, 98
)`}
          </pre>
          <p className="text-[12px] text-[var(--ink-soft)] mt-3 leading-relaxed">
            {lang === "zh"
              ? "每次解题后按上式更新对应模块；相邻模块按耦合系数获得溢出（如概率推理 → 偏见识别）。"
              : "After each solve, the affected module updates by this rule; coupled modules receive a small spillover (e.g., probabilistic reasoning → bias awareness)."}
          </p>
        </div>

        <div className="card p-6 mb-5">
          <div className="k mb-3">{lang === "zh" ? "模块排序" : "Module ranking"}</div>
          <div className="space-y-2">
            {[...ALL_MODULES].sort((a, b) => state[b] - state[a]).map(m => (
              <div key={m} className="flex items-center gap-3 text-[13px]">
                <span className="w-44 text-[var(--ink-soft)]">{nameOf(m, lang)}</span>
                <div className="flex-1 h-1.5 bg-[var(--bg-elev-2)]">
                  <div
                    className="h-full"
                    style={{
                      width: `${state[m]}%`,
                      background: state[m] > 65 ? "var(--good)" : state[m] > 35 ? "var(--accent)" : "var(--bad)",
                    }}
                  />
                </div>
                <span className="font-mono text-[11px] w-10 text-right text-[var(--ink-dim)]">
                  {state[m].toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-[12px] text-[var(--ink-dim)] font-mono uppercase tracking-[0.16em]">
          <span>{lang === "zh" ? "已记录解题" : "solves recorded"} · {history.length}</span>
          <button onClick={reset} className="text-[var(--bad)] hover:text-[var(--ink)] transition-colors">
            {lang === "zh" ? "重置状态" : "reset state"}
          </button>
        </div>
      </div>
    </div>
  );
}

function nameOf(m: string, lang: "en" | "zh") {
  const n = NODES.find(n => n.id === m);
  return n ? n.label[lang] : m;
}
