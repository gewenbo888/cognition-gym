"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { useCognitive, type SolveRecord } from "@/state/CognitiveStateProvider";
import { NODES } from "@/data/abilityMap";

export function ReplaySystem() {
  const { T, B, lang } = useLang();
  const { history } = useCognitive();
  const [openId, setOpenId] = useState<string | null>(null);

  const opened = history.find(h => h.id === openId) || history[history.length - 1] || null;

  if (!history.length) {
    return (
      <div className="card p-8 max-w-2xl">
        <div className="k mb-3">{T("replay_title")}</div>
        <h2 className="text-3xl font-medium mb-3">{T("replay_title")}</h2>
        <p className="text-[var(--ink-soft)] leading-relaxed mb-3">{T("replay_intro")}</p>
        <p className="text-[var(--ink-dim)] italic font-serif">{T("replay_empty")}</p>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-8">
      <div>
        <div className="k mb-3">{lang === "zh" ? "解题历史" : "Solve history"} · {history.length}</div>
        <div className="space-y-2 max-h-[60vh] overflow-auto pr-2">
          {[...history].reverse().map(rec => {
            const isOpen = (opened && rec.id === opened.id);
            return (
              <button
                key={rec.id}
                onClick={() => setOpenId(rec.id)}
                className={`w-full text-left p-3 border text-[12px] transition-all
                  ${isOpen ? "border-[var(--accent)] bg-[rgba(110,231,255,0.06)]"
                    : "border-[var(--line)] hover:border-[#2a3140]"}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`font-mono text-[10px] uppercase tracking-[0.16em] ${rec.correct ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
                    {rec.correct ? "✓ correct" : "✕ wrong"}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--ink-dim)]">
                    {(rec.duration_ms/1000).toFixed(1)}s · L{rec.difficulty}
                  </span>
                </div>
                <div className="text-[var(--ink-soft)] line-clamp-2">{B({en: rec.problem_en, zh: rec.problem_zh})}</div>
                <div className="font-mono text-[10px] text-[var(--ink-dim)] mt-1">
                  {moduleName(rec.module, lang)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {opened && <ReplayPlayer key={opened.id} rec={opened} lang={lang} T={T} B={B} />}
    </div>
  );
}

function ReplayPlayer({
  rec, lang, T, B,
}: {
  rec: SolveRecord;
  lang: "en" | "zh";
  T: ReturnType<typeof useLang>["T"];
  B: ReturnType<typeof useLang>["B"];
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    ref.current = window.setTimeout(() => {
      setStep(s => {
        if (s + 1 >= rec.steps.length) { setPlaying(false); return s; }
        return s + 1;
      });
    }, 1100);
    return () => { if (ref.current) clearTimeout(ref.current); };
  }, [playing, step, rec.steps.length]);

  const totalMs = rec.steps.reduce((a, s) => a + (s.delta_ms || 0), 0) || rec.duration_ms;
  const cumMs = rec.steps.slice(0, step + 1).reduce((a, s) => a + (s.delta_ms || 0), 0);
  const cur = rec.steps[step];
  const misstepCount = rec.steps.filter(s => s.was_misstep).length;
  const totalReasoningTime = totalMs;

  return (
    <div className="card p-7">
      <div className="k mb-2">{T("replay_title")}</div>
      <h2 className="text-xl font-medium mb-1">
        {B({ en: rec.problem_en, zh: rec.problem_zh })}
      </h2>
      <div className="font-mono text-[11px] text-[var(--ink-dim)] uppercase tracking-[0.16em] mb-6">
        {moduleName(rec.module, lang)} · L{rec.difficulty} · {(rec.duration_ms/1000).toFixed(1)}s · {rec.correct ? "correct" : "wrong"}
      </div>

      <div className="mb-3 h-1 bg-[var(--bg-elev-2)] relative overflow-hidden">
        <div className="absolute inset-y-0 left-0 bg-[var(--accent)] transition-all duration-500" style={{ width: `${(cumMs/totalMs)*100}%` }} />
        {rec.steps.map((s, i) => {
          if (!s.was_misstep) return null;
          const at = rec.steps.slice(0, i + 1).reduce((a, x) => a + (x.delta_ms || 0), 0) / totalMs;
          return <span key={i} className="absolute top-[-3px] h-2 w-[2px] bg-[var(--bad)]" style={{ left: `${at*100}%` }} />;
        })}
      </div>

      <div className="flex items-center gap-3 mb-6">
        <button className="btn" onClick={() => { setStep(0); setPlaying(false); }}>↺</button>
        <button className="btn btn-primary" onClick={() => setPlaying(p => !p)}>
          {playing ? T("replay_pause") : T("replay_play")}
        </button>
        <button className="btn" onClick={() => setStep(s => Math.max(0, s - 1))}>‹</button>
        <button className="btn" onClick={() => setStep(s => Math.min(rec.steps.length - 1, s + 1))}>›</button>
        <span className="font-mono text-[11px] text-[var(--ink-dim)] ml-auto">
          {T("replay_step")} {step + 1} / {rec.steps.length}
        </span>
      </div>

      <div className="space-y-3">
        {rec.steps.map((s, i) => (
          <div
            key={i}
            className={`p-4 border transition-all
              ${i === step ? "border-[var(--accent)] bg-[rgba(110,231,255,0.05)]"
                : i < step ? "border-[var(--line)] opacity-70"
                : "border-[var(--line-soft)] opacity-30"}
              ${s.was_misstep ? "border-l-2 border-l-[var(--bad)]" : ""}`}
          >
            <div className="flex items-center gap-3 mb-1">
              <span className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.16em]">
                step {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-mono text-[10px] text-[var(--ink-dim)]">
                +{((s.delta_ms || 0)/1000).toFixed(1)}s
              </span>
              {s.was_misstep && (
                <span className="font-mono text-[10px] text-[var(--bad)] uppercase tracking-[0.16em] ml-auto">
                  {lang === "zh" ? "盲点 / 失误" : "blind spot"}
                </span>
              )}
            </div>
            <div className="text-[14px] text-[var(--ink)]">
              {B({ en: s.description_en, zh: s.description_zh })}
            </div>
          </div>
        ))}
      </div>

      <div className="divider my-6" />

      <div className="grid grid-cols-3 gap-6">
        <Stat k={lang==="zh"?"总耗时":"Total time"} v={`${(totalReasoningTime/1000).toFixed(1)}s`} />
        <Stat k={lang==="zh"?"盲点数":"Blind spots"} v={String(misstepCount)} bad={misstepCount>0} />
        <Stat k={lang==="zh"?"步数":"Steps"} v={String(rec.steps.length)} />
      </div>

      {misstepCount === 0 && rec.correct && (
        <p className="mt-5 text-[13px] italic font-serif text-[var(--good)]">
          {lang === "zh"
            ? "推理路径干净。无明显盲点。"
            : "Clean reasoning path. No detected blind spots."}
        </p>
      )}
    </div>
  );
}

function Stat({ k, v, bad }: { k: string; v: string; bad?: boolean }) {
  return (
    <div>
      <div className="k mb-1">{k}</div>
      <div className={`text-2xl font-light font-mono ${bad ? "text-[var(--bad)]" : ""}`}>{v}</div>
    </div>
  );
}

function moduleName(m: string, lang: "en" | "zh") {
  const n = NODES.find(n => n.id === m);
  return n ? n.label[lang] : m;
}
