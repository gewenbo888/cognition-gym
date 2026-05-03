"use client";
import { useEffect, useMemo, useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { useCognitive } from "@/state/CognitiveStateProvider";
import { pickTrainingItem, TRAINING, type Track, type TrainingItem } from "@/data/training";

const TRACKS: { key: Track; en: string; zh: string }[] = [
  { key: "deductive", en: "Deductive", zh: "演绎推理" },
  { key: "inductive", en: "Inductive", zh: "归纳推理" },
  { key: "bayesian", en: "Bayesian", zh: "贝叶斯推理" },
  { key: "systems", en: "Systems", zh: "系统思维" },
];

type Phase = "answering" | "checked";

export function Training() {
  const { T, B, lang } = useLang();
  const { applyOutcome, pushSolve } = useCognitive();
  const [track, setTrack] = useState<Track>("deductive");
  const [difficulty, setDifficulty] = useState(2);
  const [seen, setSeen] = useState<string[]>([]);
  const [item, setItem] = useState<TrainingItem | null>(null);
  const [phase, setPhase] = useState<Phase>("answering");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [numericAnswer, setNumericAnswer] = useState<string>("");
  const [hintShown, setHintShown] = useState(false);
  const [start, setStart] = useState(Date.now());

  function loadNext(t: Track = track, d: number = difficulty) {
    const next = pickTrainingItem(t, d, seen) ?? pickTrainingItem(t, d, []);
    if (!next) return;
    setItem(next);
    setPhase("answering");
    setChosen(null);
    setNumericAnswer("");
    setHintShown(false);
    setStart(Date.now());
  }

  useEffect(() => { loadNext("deductive", 2); /* eslint-disable-next-line */ }, []);

  function switchTrack(t: Track) {
    setTrack(t);
    setSeen([]);
    loadNext(t, difficulty);
  }

  if (!item) return null;

  function check() {
    if (!item) return;
    const dur = Date.now() - start;
    let correct = false;
    if (item.options && item.correct !== undefined) {
      correct = chosen === item.correct;
    } else if (item.numeric) {
      const v = parseFloat(numericAnswer.replace(",", "."));
      correct = !isNaN(v) && Math.abs(v - item.numeric.target) <= item.numeric.tolerance;
    }
    setPhase("checked");
    setSeen(s => [...s, item.id]);
    if (correct) {
      setScore(s => s + item.difficulty * 10);
      setStreak(s => s + 1);
      // adapt up
      if (streak + 1 >= 2 && difficulty < 5) setDifficulty(d => d + 1);
    } else {
      setStreak(0);
      if (difficulty > 1) setDifficulty(d => d - 1);
    }

    applyOutcome({
      module: item.module,
      accuracy: correct ? 1 : 0,
      duration_ms: dur,
      reasoning_steps: item.steps.length,
      difficulty: item.difficulty,
    });
    pushSolve({
      id: `train-${item.id}-${Date.now()}`,
      problem_en: item.prompt.en,
      problem_zh: item.prompt.zh,
      module: item.module,
      difficulty: item.difficulty,
      correct,
      duration_ms: dur,
      steps: [
        ...item.steps.map((s, i) => ({
          ts: start + Math.round(dur * (i + 1) / (item.steps.length + 1)),
          module: item.module,
          description_en: s.en,
          description_zh: s.zh,
          delta_ms: Math.round(dur / (item.steps.length + 1)),
          was_misstep: !correct && i === item.steps.length - 1,
        })),
      ],
    });
  }

  const isMC = !!item.options;
  const explain = phase === "checked";
  const correct = explain && (
    isMC
      ? chosen === item.correct
      : !!(item.numeric && !isNaN(parseFloat(numericAnswer)) && Math.abs(parseFloat(numericAnswer) - item.numeric.target) <= item.numeric.tolerance)
  );

  return (
    <div className="grid lg:grid-cols-[200px_minmax(0,1fr)_220px] gap-8">
      <div className="space-y-1">
        <div className="k mb-3">{lang === "zh" ? "训练科目" : "Track"}</div>
        {TRACKS.map(t => (
          <button
            key={t.key}
            onClick={() => switchTrack(t.key)}
            className={`w-full text-left px-3 py-2 border text-[13px] transition-all
              ${track === t.key ? "border-[var(--accent)] bg-[rgba(110,231,255,0.06)] text-[var(--ink)]"
                : "border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)]"}`}
          >
            {lang === "zh" ? t.zh : t.en}
          </button>
        ))}

        <div className="pt-6 k mb-2">{lang === "zh" ? "可用题量" : "Bank"}</div>
        <div className="text-[12px] text-[var(--ink-dim)] font-mono">
          {TRAINING.filter(x => x.track === track).length} {lang === "zh" ? "题" : "items"}
        </div>
      </div>

      <div className="card p-8">
        <div className="flex items-center justify-between mb-5">
          <div className="k">{lang === "zh" ? "题目" : "Item"} · {item.id}</div>
          <div className="font-mono text-[11px] text-[var(--ink-dim)] uppercase tracking-[0.16em]">
            {T("train_difficulty")} · L{item.difficulty}
          </div>
        </div>

        <p className="text-[18px] leading-relaxed mb-6 font-serif">{B(item.prompt)}</p>

        {isMC && item.options && (
          <div className="space-y-2">
            {item.options.map((o, i) => {
              const isChosen = chosen === i;
              const isRight = explain && i === item.correct;
              const isWrongChosen = explain && isChosen && i !== item.correct;
              return (
                <button
                  key={i}
                  disabled={explain}
                  onClick={() => setChosen(i)}
                  className={`w-full text-left p-4 border transition-all flex gap-4 items-start
                    ${isRight ? "border-[var(--good)] bg-[rgba(102,227,161,0.06)]"
                      : isWrongChosen ? "border-[var(--bad)] bg-[rgba(255,122,144,0.06)]"
                      : isChosen ? "border-[var(--accent)] bg-[rgba(110,231,255,0.06)]"
                      : "border-[var(--line)] hover:border-[#2a3140]"}
                    ${explain ? "cursor-default" : ""}`}
                >
                  <span className={`font-mono text-[11px] mt-1 ${isRight ? "text-[var(--good)]" : isChosen ? "text-[var(--accent)]" : "text-[var(--ink-dim)]"}`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-[14px]">{B(o)}</span>
                </button>
              );
            })}
          </div>
        )}

        {!isMC && item.numeric && (
          <div>
            <label className="k block mb-2">
              {lang === "zh" ? "数值答案" : "Numeric answer"}
              {item.numeric.unit ? ` (${item.numeric.unit})` : ""}
            </label>
            <input
              autoFocus
              disabled={explain}
              type="text"
              inputMode="decimal"
              value={numericAnswer}
              onChange={e => setNumericAnswer(e.target.value)}
              className="w-44"
              placeholder="e.g. 0.40"
            />
            {explain && (
              <div className="mt-3 font-mono text-[12px]">
                <span className="text-[var(--ink-dim)]">target </span>
                <span className="text-[var(--ink)]">{item.numeric.target}</span>
                <span className="text-[var(--ink-dim)]"> ± {item.numeric.tolerance}</span>
              </div>
            )}
          </div>
        )}

        {!hintShown && !explain && (
          <button onClick={() => setHintShown(true)} className="mt-5 text-[12px] text-[var(--ink-dim)] hover:text-[var(--accent)] font-mono uppercase tracking-[0.16em]">
            ? {lang === "zh" ? "提示" : "Hint"}
          </button>
        )}
        {hintShown && !explain && (
          <div className="mt-4 p-3 border border-[var(--line)] border-dashed text-[13px] text-[var(--ink-soft)] italic font-serif">
            {B(item.hint)}
          </div>
        )}

        {explain && (
          <div className="mt-6 fadein">
            <div className={`k mb-2 ${correct ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
              {correct ? T("train_correct") : T("train_wrong")}
            </div>
            <p className="text-[14px] text-[var(--ink)] mb-4">{B(item.explain)}</p>
            <div className="border-l-2 border-[var(--accent)] pl-4 space-y-1.5">
              {item.steps.map((s, i) => (
                <div key={i} className="text-[13px] text-[var(--ink-soft)]">
                  <span className="font-mono text-[var(--ink-dim)] mr-2">{i + 1}.</span>{B(s)}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-7 flex justify-end gap-3">
          {!explain ? (
            <button
              className="btn btn-primary"
              disabled={isMC ? chosen === null : numericAnswer.trim() === ""}
              onClick={check}
            >{T("train_check")}</button>
          ) : (
            <button className="btn btn-primary" onClick={() => loadNext()}>
              {T("train_next")} →
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="card p-4">
          <div className="k mb-1">{T("train_score")}</div>
          <div className="text-3xl font-light font-mono">{score}</div>
        </div>
        <div className="card p-4">
          <div className="k mb-1">{T("train_streak")}</div>
          <div className="text-3xl font-light font-mono">
            {streak}
            <span className="text-[var(--ink-dim)] text-base">×</span>
          </div>
        </div>
        <div className="card p-4">
          <div className="k mb-1">{T("train_difficulty")}</div>
          <div className="flex gap-1 mt-1">
            {[1, 2, 3, 4, 5].map(d => (
              <span key={d} className={`h-2 flex-1 ${d <= difficulty ? "bg-[var(--accent)]" : "bg-[var(--bg-elev-2)]"}`} />
            ))}
          </div>
          <div className="font-mono text-[11px] text-[var(--ink-dim)] mt-2">L{difficulty} / 5</div>
        </div>
      </div>
    </div>
  );
}
