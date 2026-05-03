"use client";
import { useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { useCognitive } from "@/state/CognitiveStateProvider";
import { BIASES, type BiasExperiment } from "@/data/biases";

export function BiasLab() {
  const { T, B, lang } = useLang();
  const { applyOutcome } = useCognitive();
  const [activeId, setActiveId] = useState(BIASES[0].id);
  const exp = BIASES.find(b => b.id === activeId)!;
  return (
    <div className="grid lg:grid-cols-[260px_minmax(0,1fr)] gap-8">
      <div className="space-y-1">
        <div className="k mb-3">{T("bias_title")}</div>
        {BIASES.map(b => (
          <button
            key={b.id}
            onClick={() => setActiveId(b.id)}
            className={`w-full text-left px-3 py-2.5 border text-[13px] transition-all
              ${activeId === b.id ? "border-[var(--accent)] bg-[rgba(110,231,255,0.06)]"
                : "border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)]"}`}
          >
            <div className="font-medium">{B(b.name)}</div>
            <div className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.16em] mt-0.5">
              {B(b.family)}
            </div>
          </button>
        ))}
      </div>
      <BiasExperimentRunner key={exp.id} exp={exp} onResult={(correct) => {
        applyOutcome({ module: "bias_awareness", accuracy: correct ? 1 : 0, duration_ms: 8000, reasoning_steps: 1, difficulty: 3 });
      }} lang={lang} T={T} B={B} />
    </div>
  );
}

function BiasExperimentRunner({
  exp, onResult, lang, T, B,
}: {
  exp: BiasExperiment;
  onResult: (correct: boolean) => void;
  lang: "en" | "zh";
  T: ReturnType<typeof useLang>["T"];
  B: ReturnType<typeof useLang>["B"];
}) {
  const [chosen, setChosen] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  function reveal() {
    if (chosen === null) return;
    setRevealed(true);
    onResult(chosen === exp.rational);
  }
  function reset() {
    setChosen(null);
    setRevealed(false);
  }

  return (
    <div className="card p-8">
      <div className="k mb-2">{B(exp.family)}</div>
      <h2 className="text-2xl font-medium mb-4">{B(exp.name)}</h2>

      <div className="border border-dashed border-[var(--line)] p-4 mb-5 text-[14px] text-[var(--ink-soft)] italic font-serif">
        {B(exp.pre)}
      </div>

      <p className="text-[16px] leading-relaxed mb-5">{B(exp.setup)}</p>

      <div className="space-y-2 mb-5">
        {exp.options.map((o, i) => {
          const isChosen = chosen === i;
          const isTrap = revealed && i === exp.trap && exp.trap !== exp.rational;
          const isRational = revealed && i === exp.rational;
          return (
            <button
              key={i}
              disabled={revealed}
              onClick={() => setChosen(i)}
              className={`w-full text-left p-4 border transition-all flex gap-4 items-start
                ${isRational ? "border-[var(--good)] bg-[rgba(102,227,161,0.06)]"
                  : isTrap ? "border-[var(--warn)] bg-[rgba(255,180,84,0.06)]"
                  : isChosen ? "border-[var(--accent)] bg-[rgba(110,231,255,0.06)]"
                  : "border-[var(--line)] hover:border-[#2a3140]"}
                ${revealed ? "cursor-default" : ""}`}
            >
              <span className={`font-mono text-[11px] mt-1 ${isRational ? "text-[var(--good)]" : isTrap ? "text-[var(--warn)]" : isChosen ? "text-[var(--accent)]" : "text-[var(--ink-dim)]"}`}>
                {String.fromCharCode(65 + i)}
              </span>
              <div className="text-[14px]">
                <div>{B(o)}</div>
                {revealed && isTrap && (
                  <div className="font-mono text-[10px] text-[var(--warn)] uppercase tracking-[0.16em] mt-1">
                    {lang === "zh" ? "← 偏见陷阱" : "← bias trap"}
                  </div>
                )}
                {revealed && isRational && (
                  <div className="font-mono text-[10px] text-[var(--good)] uppercase tracking-[0.16em] mt-1">
                    {lang === "zh" ? "← 理性答案" : "← rational answer"}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {!revealed ? (
        <div className="flex gap-3">
          <button className="btn btn-primary" disabled={chosen === null} onClick={reveal}>
            {T("bias_reveal")} →
          </button>
        </div>
      ) : (
        <div className="fadein">
          <div className="divider mb-5" />
          <div className="k mb-2">{B(exp.reveal_title)}</div>
          <h3 className="text-xl font-medium mb-3">{B(exp.reveal_title)}</h3>
          <p className="text-[14px] text-[var(--ink)] leading-relaxed mb-4">{B(exp.mechanism)}</p>
          <div className="border-l-2 border-[var(--accent)] pl-4 text-[13px] text-[var(--ink-soft)] italic font-serif mb-5">
            <span className="not-italic font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)] mr-2">
              {lang === "zh" ? "防御策略" : "Defense"}
            </span>
            {B(exp.defense)}
          </div>
          <button className="btn" onClick={reset}>{T("bias_reset")} ↻</button>
        </div>
      )}
    </div>
  );
}
