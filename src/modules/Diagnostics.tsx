"use client";
import { useMemo, useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { useCognitive, type Module } from "@/state/CognitiveStateProvider";
import { DIAGNOSTICS, type DiagItem } from "@/data/diagnostics";
import { NODES } from "@/data/abilityMap";

type Phase = "intro" | "running" | "done";

type Answer = { item: DiagItem; choice: number; durationMs: number };

function pickAdaptiveBattery(): DiagItem[] {
  // pick at most 2 per module, cycle by module ordering, length ~10
  const byMod: Record<string, DiagItem[]> = {};
  for (const d of DIAGNOSTICS) (byMod[d.module] ||= []).push(d);
  const order: Module[] = ["logic", "abstraction", "memory", "attention", "probabilistic_reasoning", "bias_awareness", "systems_thinking", "creativity"];
  const out: DiagItem[] = [];
  for (let i = 0; i < 2; i++) for (const m of order) {
    const arr = byMod[m];
    if (arr && arr[i]) out.push(arr[i]);
  }
  return out.slice(0, 10);
}

export function Diagnostics() {
  const { T, B, lang } = useLang();
  const { applyOutcome, pushSolve } = useCognitive();
  const [phase, setPhase] = useState<Phase>("intro");
  const [battery] = useState(pickAdaptiveBattery);
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [questionStart, setQuestionStart] = useState(Date.now());

  const item = battery[idx];

  function start() {
    setPhase("running");
    setIdx(0);
    setAnswers([]);
    setChosen(null);
    setQuestionStart(Date.now());
  }

  function commit() {
    if (chosen === null) return;
    const dur = Date.now() - questionStart;
    const next: Answer[] = [...answers, { item, choice: chosen, durationMs: dur }];
    setAnswers(next);
    const correct = chosen === item.correct;
    applyOutcome({
      module: item.module,
      accuracy: correct ? 1 : 0,
      duration_ms: dur,
      reasoning_steps: 1,
      difficulty: item.difficulty,
    });
    pushSolve({
      id: `diag-${item.id}-${Date.now()}`,
      problem_en: item.prompt.en,
      problem_zh: item.prompt.zh,
      module: item.module,
      difficulty: item.difficulty,
      correct,
      duration_ms: dur,
      steps: [
        {
          ts: questionStart,
          module: item.module,
          description_en: `Read the prompt and considered ${item.options.length} options.`,
          description_zh: `读题并比较 ${item.options.length} 个选项。`,
          delta_ms: Math.round(dur * 0.6),
        },
        {
          ts: questionStart + Math.round(dur * 0.6),
          module: item.module,
          description_en: `Selected option ${chosen + 1}: "${item.options[chosen].en}".`,
          description_zh: `选择第 ${chosen + 1} 项：「${item.options[chosen].zh}」。`,
          delta_ms: Math.round(dur * 0.4),
          was_misstep: !correct,
        },
      ],
    });

    if (idx + 1 >= battery.length) {
      setPhase("done");
    } else {
      setIdx(idx + 1);
      setChosen(null);
      setQuestionStart(Date.now());
    }
  }

  const profile = useMemo(() => {
    const acc: Record<Module, { n: number; correct: number; ms: number }> = {} as any;
    for (const a of answers) {
      const k = a.item.module;
      acc[k] ||= { n: 0, correct: 0, ms: 0 };
      acc[k].n += 1;
      acc[k].correct += a.choice === a.item.correct ? 1 : 0;
      acc[k].ms += a.durationMs;
    }
    return Object.entries(acc).map(([m, v]) => ({
      module: m as Module,
      accuracy: v.correct / v.n,
      avg_ms: v.ms / v.n,
    })).sort((a, b) => b.accuracy - a.accuracy);
  }, [answers]);

  if (phase === "intro") {
    return (
      <div className="card p-8 max-w-2xl">
        <div className="k mb-3">{T("diag_title")}</div>
        <h2 className="text-3xl font-medium mb-3">{T("diag_title")}</h2>
        <p className="text-[var(--ink-soft)] leading-relaxed mb-6">{T("diag_intro")}</p>
        <div className="text-[12px] font-mono text-[var(--ink-dim)] uppercase tracking-[0.16em] mb-6">
          {battery.length} {lang === "zh" ? "题 · ~6 分钟" : "items · ~6 minutes"}
        </div>
        <button className="btn btn-primary" onClick={start}>{T("diag_start")} →</button>
      </div>
    );
  }

  if (phase === "running") {
    return (
      <div className="grid lg:grid-cols-[minmax(0,1fr)_240px] gap-8">
        <div className="card p-8">
          <div className="flex items-center justify-between mb-5">
            <div className="k">{T("diag_question")} {idx + 1} {T("diag_of")} {battery.length}</div>
            <div className="font-mono text-[11px] text-[var(--ink-dim)] uppercase tracking-[0.16em]">
              {nameOf(item.module, lang)} · L{item.difficulty}
            </div>
          </div>
          <div className="h-px bg-[var(--line)] mb-6" />
          <p className="text-[18px] leading-relaxed mb-6 font-serif">{B(item.prompt)}</p>
          <div className="space-y-2">
            {item.options.map((o, i) => (
              <button
                key={i}
                onClick={() => setChosen(i)}
                className={`w-full text-left p-4 border transition-all flex gap-4 items-start
                  ${chosen === i ? "border-[var(--accent)] bg-[rgba(110,231,255,0.06)]" : "border-[var(--line)] hover:border-[#2a3140]"}`}
              >
                <span className={`font-mono text-[11px] mt-1 ${chosen === i ? "text-[var(--accent)]" : "text-[var(--ink-dim)]"}`}>
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="text-[14px]">{B(o)}</span>
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-end">
            <button className="btn btn-primary" disabled={chosen === null} onClick={commit}>
              {idx + 1 === battery.length ? T("diag_finish") : T("diag_next")} →
            </button>
          </div>
        </div>

        <div className="card p-5 h-fit">
          <div className="k mb-3">{T("diag_profile")}</div>
          <div className="space-y-2 font-mono text-[11px]">
            {battery.map((b, i) => (
              <div key={b.id} className="flex items-center gap-3">
                <span className={`w-5 ${i < idx ? "text-[var(--good)]" : i === idx ? "text-[var(--accent)]" : "text-[var(--ink-dim)]"}`}>
                  {i < idx ? "✓" : i === idx ? "›" : "·"}
                </span>
                <span className="text-[var(--ink-soft)] truncate">{nameOf(b.module, lang)}</span>
                <span className="ml-auto text-[var(--ink-dim)]">L{b.difficulty}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // done
  return (
    <div className="card p-8 fadein">
      <div className="k mb-3">{T("diag_profile")}</div>
      <h2 className="text-3xl font-medium mb-2">{lang === "zh" ? "你的认知剖面" : "Your Cognitive Profile"}</h2>
      <p className="text-[var(--ink-soft)] mb-8 max-w-2xl">
        {lang === "zh" ? "下列分布按本次答题准确率排序。它已并入下方的认知状态向量。"
                      : "Distribution sorted by accuracy on this battery. It has been merged into your cognitive-state vector below."}
      </p>

      <div className="grid md:grid-cols-2 gap-x-12 gap-y-3 mb-10">
        {profile.map(p => (
          <div key={p.module} className="flex items-center gap-4">
            <span className="text-[13px] w-44 text-[var(--ink-soft)]">{nameOf(p.module, lang)}</span>
            <div className="flex-1 h-1.5 bg-[var(--bg-elev-2)] relative">
              <div
                className="h-full"
                style={{
                  width: `${Math.round(p.accuracy * 100)}%`,
                  background: p.accuracy > 0.66 ? "var(--good)" : p.accuracy > 0.33 ? "var(--accent)" : "var(--bad)",
                }}
              />
            </div>
            <span className="font-mono text-[11px] w-10 text-right text-[var(--ink-dim)]">
              {Math.round(p.accuracy * 100)}
            </span>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div>
          <div className="k mb-2">{T("diag_strength")}</div>
          <ul className="space-y-1 text-[13px]">
            {profile.slice(0, 3).map(p => (
              <li key={p.module} className="text-[var(--ink)]">
                <span className="text-[var(--good)] mr-2">▲</span>{nameOf(p.module, lang)}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="k mb-2">{T("diag_weakness")}</div>
          <ul className="space-y-1 text-[13px]">
            {profile.slice(-3).reverse().map(p => (
              <li key={p.module} className="text-[var(--ink)]">
                <span className="text-[var(--bad)] mr-2">▼</span>{nameOf(p.module, lang)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="divider mb-6" />

      <div className="k mb-3">{lang === "zh" ? "答题回顾" : "Item review"}</div>
      <div className="space-y-3">
        {answers.map((a, i) => {
          const correct = a.choice === a.item.correct;
          return (
            <details key={i} className="border border-[var(--line)] p-3">
              <summary className="cursor-pointer flex items-center gap-3 text-[13px]">
                <span className={`w-5 ${correct ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
                  {correct ? "✓" : "✕"}
                </span>
                <span className="text-[var(--ink-soft)] truncate">{B(a.item.prompt).slice(0, 80)}…</span>
                <span className="ml-auto font-mono text-[11px] text-[var(--ink-dim)]">
                  {nameOf(a.item.module, lang)} · L{a.item.difficulty} · {(a.durationMs/1000).toFixed(1)}s
                </span>
              </summary>
              <div className="pt-3 pl-8 text-[13px] text-[var(--ink-soft)] space-y-2">
                <div>
                  <span className="text-[var(--ink-dim)] font-mono text-[11px] mr-2">YOUR</span>
                  {B(a.item.options[a.choice])}
                </div>
                <div>
                  <span className="text-[var(--ink-dim)] font-mono text-[11px] mr-2">CORRECT</span>
                  <span className="text-[var(--good)]">{B(a.item.options[a.item.correct])}</span>
                </div>
                <div className="text-[var(--ink)] italic font-serif pt-1 border-t border-[var(--line-soft)]">
                  {B(a.item.explain)}
                </div>
              </div>
            </details>
          );
        })}
      </div>

      <div className="mt-8">
        <button className="btn" onClick={start}>{T("diag_again")} ↻</button>
      </div>
    </div>
  );
}

function nameOf(m: Module, lang: "en" | "zh") {
  const n = NODES.find(n => n.id === m);
  return n ? n.label[lang] : m;
}
