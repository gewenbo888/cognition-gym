"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useLang } from "@/i18n/LangProvider";
import { useCognitive } from "@/state/CognitiveStateProvider";

// ── Sparkline ────────────────────────────────────────────────────────────────
function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  const w = 120, h = 32, pad = 2;
  const min = 0, max = 1;
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / (max - min + 0.001)) * (h - pad * 2);
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={w} height={h} className="block">
      <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth={1.5} strokeLinejoin="round" />
      {data.map((v, i) => {
        const x = pad + (i / (data.length - 1)) * (w - pad * 2);
        const y = h - pad - ((v - min) / (max - min + 0.001)) * (h - pad * 2);
        return <circle key={i} cx={x} cy={y} r={2} fill={v >= 0.8 ? "var(--good)" : v >= 0.5 ? "var(--accent)" : "var(--bad)"} />;
      })}
    </svg>
  );
}

// ── Stat pill ─────────────────────────────────────────────────────────────────
function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-[var(--line)] px-3 py-1.5 text-center">
      <div className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.16em]">{label}</div>
      <div className="text-[15px] font-medium mt-0.5">{value}</div>
    </div>
  );
}

// ── Exercise A: Digit Span ────────────────────────────────────────────────────
function DigitSpan() {
  const { lang } = useLang();
  const { applyOutcome } = useCognitive();

  type Phase = "idle" | "showing" | "input" | "feedback";
  const [phase, setPhase] = useState<Phase>("idle");
  const [span, setSpan] = useState(4);
  const [best, setBest] = useState(4);
  const [seq, setSeq] = useState<number[]>([]);
  const [showIdx, setShowIdx] = useState(-1);
  const [userInput, setUserInput] = useState("");
  const [consecutive, setConsecutive] = useState(0);
  const [trials, setTrials] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const startTime = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimer() {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
  }

  function start() {
    const newSeq = Array.from({ length: span }, () => Math.floor(Math.random() * 10));
    setSeq(newSeq);
    setShowIdx(0);
    setPhase("showing");
    setUserInput("");
    setLastCorrect(null);
  }

  useEffect(() => {
    if (phase !== "showing") return;
    if (showIdx < 0) return;
    clearTimer();
    if (showIdx < seq.length) {
      timerRef.current = setTimeout(() => setShowIdx(i => i + 1), 1100);
    } else {
      timerRef.current = setTimeout(() => {
        setPhase("input");
        startTime.current = Date.now();
      }, 300);
    }
    return clearTimer;
  }, [phase, showIdx, seq.length]);

  function submit() {
    const typed = userInput.replace(/\s+/g, "");
    const expected = seq.join("");
    const isCorrect = typed === expected;
    const duration = Date.now() - startTime.current;
    setLastCorrect(isCorrect);
    setPhase("feedback");
    const newTrials = trials + 1;
    const newCorrect = isCorrect ? correct + 1 : correct;
    setTrials(newTrials);
    setCorrect(newCorrect);
    const score = isCorrect ? 1 : 0;
    setHistory(h => [...h.slice(-9), score]);
    applyOutcome({ module: "memory", accuracy: score, duration_ms: duration, reasoning_steps: span, difficulty: Math.min(5, Math.ceil(span / 2)) });
    if (isCorrect) {
      const newConsec = consecutive + 1;
      setConsecutive(newConsec);
      if (newConsec >= 2) { setSpan(s => s + 1); setConsecutive(0); }
    } else {
      setConsecutive(0);
      if (span > 3) setSpan(s => s - 1);
    }
    setBest(b => isCorrect ? Math.max(b, span) : b);
  }

  function reset() {
    setPhase("idle"); setSpan(4); setConsecutive(0); setTrials(0);
    setCorrect(0); setHistory([]); setLastCorrect(null); setUserInput("");
  }

  const accuracy = trials > 0 ? Math.round((correct / trials) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <Stat label={lang === "zh" ? "当前跨度" : "Span"} value={span} />
        <Stat label={lang === "zh" ? "最佳记录" : "Best"} value={best} />
        <Stat label={lang === "zh" ? "试次" : "Trials"} value={trials} />
        <Stat label={lang === "zh" ? "正确率" : "Accuracy"} value={`${accuracy}%`} />
      </div>

      <div className="card p-6 min-h-[180px] flex flex-col items-center justify-center gap-4">
        {phase === "idle" && (
          <div className="text-center space-y-3">
            <p className="text-[14px] text-[var(--ink-soft)]">
              {lang === "zh"
                ? `记住 ${span} 个数字，按顺序输入。`
                : `Memorise ${span} digits and type them back in order.`}
            </p>
            <button className="btn btn-primary" onClick={start}>{lang === "zh" ? "开始" : "Start"} →</button>
          </div>
        )}
        {phase === "showing" && showIdx >= 0 && (
          <div className="text-center">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-dim)] mb-4">
              {lang === "zh" ? `第 ${showIdx + 1} / ${seq.length}` : `${showIdx + 1} of ${seq.length}`}
            </div>
            {showIdx < seq.length ? (
              <div className="text-[72px] font-light tracking-widest text-[var(--accent)]">{seq[showIdx]}</div>
            ) : (
              <div className="text-[14px] text-[var(--ink-dim)]">{lang === "zh" ? "…" : "…"}</div>
            )}
          </div>
        )}
        {phase === "input" && (
          <div className="text-center space-y-3">
            <p className="text-[13px] text-[var(--ink-soft)]">{lang === "zh" ? "依次输入所有数字：" : "Type the digits in order:"}</p>
            <input
              autoFocus
              type="text"
              value={userInput}
              onChange={e => setUserInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") submit(); }}
              className="border border-[var(--line)] bg-transparent px-4 py-2 font-mono text-[22px] text-center w-48 focus:outline-none focus:border-[var(--accent)]"
              placeholder="_ _ _ _"
            />
            <div>
              <button className="btn btn-primary" onClick={submit}>{lang === "zh" ? "提交" : "Submit"}</button>
            </div>
          </div>
        )}
        {phase === "feedback" && (
          <div className="text-center space-y-3 fadein">
            <div className={`text-[28px] font-medium ${lastCorrect ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
              {lastCorrect ? (lang === "zh" ? "正确！" : "Correct!") : (lang === "zh" ? "错误" : "Incorrect")}
            </div>
            {!lastCorrect && (
              <div className="text-[13px] text-[var(--ink-soft)]">
                {lang === "zh" ? `正确答案：${seq.join(" ")}` : `Answer: ${seq.join(" ")}`}
              </div>
            )}
            <button className="btn btn-primary" onClick={start}>{lang === "zh" ? "继续" : "Continue"} →</button>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.14em]">
            {lang === "zh" ? "最近10次" : "Last 10"}
          </span>
          <Sparkline data={history} />
        </div>
      )}

      <button className="btn text-[12px]" onClick={reset}>{lang === "zh" ? "重置" : "Reset"} ↻</button>
    </div>
  );
}

// ── Exercise B: Spatial Grid ──────────────────────────────────────────────────
function SpatialGrid() {
  const { lang } = useLang();
  const { applyOutcome } = useCognitive();

  type Phase = "idle" | "showing" | "input" | "feedback";
  const [phase, setPhase] = useState<Phase>("idle");
  const [span, setSpan] = useState(3);
  const [best, setBest] = useState(3);
  const [seq, setSeq] = useState<number[]>([]);
  const [flashIdx, setFlashIdx] = useState(-1);
  const [clicked, setClicked] = useState<number[]>([]);
  const [consecutive, setConsecutive] = useState(0);
  const [trials, setTrials] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const startTime = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimer() {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
  }

  function start() {
    const cells = Array.from({ length: span }, () => Math.floor(Math.random() * 9));
    setSeq(cells);
    setFlashIdx(0);
    setClicked([]);
    setPhase("showing");
    setLastCorrect(null);
  }

  useEffect(() => {
    if (phase !== "showing") return;
    if (flashIdx < 0) return;
    clearTimer();
    if (flashIdx < seq.length) {
      timerRef.current = setTimeout(() => setFlashIdx(i => i + 1), 900);
    } else {
      timerRef.current = setTimeout(() => {
        setPhase("input");
        startTime.current = Date.now();
      }, 300);
    }
    return clearTimer;
  }, [phase, flashIdx, seq.length]);

  function handleCell(i: number) {
    if (phase !== "input") return;
    const next = [...clicked, i];
    setClicked(next);
    if (next.length === seq.length) {
      const isCorrect = next.every((v, idx) => v === seq[idx]);
      const duration = Date.now() - startTime.current;
      setLastCorrect(isCorrect);
      setPhase("feedback");
      const newTrials = trials + 1;
      const newCorrect = isCorrect ? correct + 1 : correct;
      setTrials(newTrials);
      setCorrect(newCorrect);
      const score = isCorrect ? 1 : 0;
      setHistory(h => [...h.slice(-9), score]);
      applyOutcome({ module: "memory", accuracy: score, duration_ms: duration, reasoning_steps: span, difficulty: Math.min(5, Math.ceil(span / 2)) });
      if (isCorrect) {
        const nc = consecutive + 1;
        setConsecutive(nc);
        if (nc >= 2) { setSpan(s => s + 1); setConsecutive(0); }
      } else {
        setConsecutive(0);
        if (span > 3) setSpan(s => s - 1);
      }
      setBest(b => isCorrect ? Math.max(b, span) : b);
    }
  }

  function reset() {
    setPhase("idle"); setSpan(3); setConsecutive(0); setTrials(0);
    setCorrect(0); setHistory([]); setLastCorrect(null); setClicked([]);
  }

  const accuracy = trials > 0 ? Math.round((correct / trials) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <Stat label={lang === "zh" ? "当前跨度" : "Span"} value={span} />
        <Stat label={lang === "zh" ? "最佳记录" : "Best"} value={best} />
        <Stat label={lang === "zh" ? "试次" : "Trials"} value={trials} />
        <Stat label={lang === "zh" ? "正确率" : "Accuracy"} value={`${accuracy}%`} />
      </div>

      <div className="card p-6 flex flex-col items-center gap-5">
        {phase === "idle" && (
          <div className="text-center space-y-3">
            <p className="text-[14px] text-[var(--ink-soft)]">
              {lang === "zh"
                ? `观察 ${span} 个格子依次闪亮，按顺序点击。`
                : `Watch ${span} cells flash in sequence, then click them in order.`}
            </p>
            <button className="btn btn-primary" onClick={start}>{lang === "zh" ? "开始" : "Start"} →</button>
          </div>
        )}

        {(phase === "showing" || phase === "input" || phase === "feedback") && (
          <div className="space-y-3">
            {phase === "showing" && (
              <div className="font-mono text-[11px] text-center text-[var(--ink-dim)] uppercase tracking-[0.16em]">
                {lang === "zh" ? "观察序列" : "Watch the sequence"}
              </div>
            )}
            {phase === "input" && (
              <div className="font-mono text-[11px] text-center text-[var(--accent)] uppercase tracking-[0.16em]">
                {lang === "zh" ? `点击 ${seq.length - clicked.length} 个格子` : `Click ${seq.length - clicked.length} more`}
              </div>
            )}
            {phase === "feedback" && (
              <div className={`font-mono text-[13px] text-center uppercase tracking-[0.14em] ${lastCorrect ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
                {lastCorrect ? (lang === "zh" ? "正确！" : "Correct!") : (lang === "zh" ? "错误" : "Incorrect")}
              </div>
            )}
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 9 }, (_, i) => {
                const isFlashing = phase === "showing" && flashIdx < seq.length && seq[flashIdx] === i;
                const isInSeq = phase === "feedback" && seq.includes(i);
                const wasClicked = clicked.includes(i);
                return (
                  <button
                    key={i}
                    onClick={() => handleCell(i)}
                    disabled={phase !== "input"}
                    className={`w-16 h-16 border transition-all
                      ${isFlashing ? "bg-[var(--accent)] border-[var(--accent)]"
                        : phase === "feedback" && isInSeq ? (lastCorrect ? "border-[var(--good)] bg-[rgba(102,227,161,0.1)]" : "border-[var(--bad)] bg-[rgba(255,90,90,0.1)]")
                        : wasClicked && phase === "input" ? "border-[var(--accent)] bg-[rgba(110,231,255,0.1)]"
                        : "border-[var(--line)] hover:border-[var(--ink-soft)]"}`}
                  />
                );
              })}
            </div>
            {phase === "feedback" && (
              <div className="flex justify-center">
                <button className="btn btn-primary" onClick={start}>{lang === "zh" ? "继续" : "Continue"} →</button>
              </div>
            )}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.14em]">
            {lang === "zh" ? "最近10次" : "Last 10"}
          </span>
          <Sparkline data={history} />
        </div>
      )}

      <button className="btn text-[12px]" onClick={reset}>{lang === "zh" ? "重置" : "Reset"} ↻</button>
    </div>
  );
}

// ── Exercise C: Letter-Number Sorting ─────────────────────────────────────────
function LetterNumberSort() {
  const { lang } = useLang();
  const { applyOutcome } = useCognitive();

  type Phase = "idle" | "showing" | "input" | "feedback";
  const [phase, setPhase] = useState<Phase>("idle");
  const [items, setItems] = useState<string[]>([]);
  const [userInput, setUserInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(8);
  const [trials, setTrials] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [expectedAnswer, setExpectedAnswer] = useState("");
  const startTime = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function clearTimer() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }

  function buildSet(size: number) {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ".split("");
    const shuffled = [...letters].sort(() => Math.random() - 0.5).slice(0, Math.ceil(size / 2));
    const nums = Array.from({ length: Math.floor(size / 2) }, () => Math.floor(Math.random() * 9) + 1);
    const mixed = [...shuffled.map(String), ...nums.map(String)].sort(() => Math.random() - 0.5);
    const sortedNums = nums.map(String).sort((a, b) => Number(a) - Number(b)).join(" ");
    const sortedLetters = shuffled.sort().join(" ");
    const answer = `${sortedNums} ${sortedLetters}`.trim();
    return { mixed, answer };
  }

  function start() {
    const size = 4 + Math.floor(trials / 3) * 2;
    const cap = Math.min(size, 8);
    const { mixed, answer } = buildSet(cap);
    setItems(mixed);
    setExpectedAnswer(answer);
    setUserInput("");
    setTimeLeft(8);
    setPhase("showing");
    startTime.current = Date.now();
  }

  useEffect(() => {
    if (phase !== "showing") return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearTimer();
          setPhase("input");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return clearTimer;
  }, [phase]);

  function submit() {
    clearTimer();
    const expected = expectedAnswer.toLowerCase().replace(/\s+/g, " ").trim();
    const given = userInput.toLowerCase().replace(/\s+/g, " ").trim();
    const expTokens = expected.split(" ");
    const givTokens = given.split(" ");
    const matched = expTokens.filter((t, i) => givTokens[i] === t).length;
    const score = matched / expTokens.length;
    const duration = Date.now() - startTime.current;
    setLastScore(score);
    setPhase("feedback");
    setTrials(t => t + 1);
    setCorrect(c => c + score);
    setHistory(h => [...h.slice(-9), score]);
    applyOutcome({ module: "memory", accuracy: score, duration_ms: duration, reasoning_steps: expTokens.length, difficulty: Math.min(5, Math.ceil(expTokens.length / 2)) });
  }

  const accuracy = trials > 0 ? Math.round((correct / trials) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <Stat label={lang === "zh" ? "试次" : "Trials"} value={trials} />
        <Stat label={lang === "zh" ? "平均分" : "Avg Score"} value={`${accuracy}%`} />
      </div>

      <div className="card p-6 min-h-[200px] flex flex-col items-center justify-center gap-4">
        {phase === "idle" && (
          <div className="text-center space-y-3">
            <p className="text-[14px] text-[var(--ink-soft)]">
              {lang === "zh"
                ? "记住混合列表：先输入升序数字，再输入字母顺序。"
                : "Memorise the mixed list. Type: numbers ascending first, then letters alphabetically."}
            </p>
            <button className="btn btn-primary" onClick={start}>{lang === "zh" ? "开始" : "Start"} →</button>
          </div>
        )}
        {phase === "showing" && (
          <div className="text-center space-y-4">
            <div className="font-mono text-[11px] text-[var(--accent)] uppercase tracking-[0.16em]">
              {lang === "zh" ? `记忆中… ${timeLeft}s` : `Memorise… ${timeLeft}s`}
            </div>
            <div className="text-[32px] font-light tracking-widest">{items.join("  ")}</div>
          </div>
        )}
        {phase === "input" && (
          <div className="text-center space-y-3">
            <p className="text-[13px] text-[var(--ink-soft)]">
              {lang === "zh" ? "输入：数字升序 + 字母序（空格分隔）" : "Type: numbers ascending + letters alphabetically (space-separated)"}
            </p>
            <input
              autoFocus
              type="text"
              value={userInput}
              onChange={e => setUserInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") submit(); }}
              className="border border-[var(--line)] bg-transparent px-4 py-2 font-mono text-[18px] w-64 focus:outline-none focus:border-[var(--accent)]"
              placeholder="1 3 A B M"
            />
            <div>
              <button className="btn btn-primary" onClick={submit}>{lang === "zh" ? "提交" : "Submit"}</button>
            </div>
          </div>
        )}
        {phase === "feedback" && (
          <div className="text-center space-y-2 fadein">
            <div className={`text-[24px] font-medium ${(lastScore ?? 0) >= 0.8 ? "text-[var(--good)]" : (lastScore ?? 0) >= 0.5 ? "text-[var(--accent)]" : "text-[var(--bad)]"}`}>
              {lang === "zh" ? `得分：${Math.round((lastScore ?? 0) * 100)}%` : `Score: ${Math.round((lastScore ?? 0) * 100)}%`}
            </div>
            <div className="text-[12px] text-[var(--ink-dim)]">
              {lang === "zh" ? `正确答案：${expectedAnswer}` : `Answer: ${expectedAnswer}`}
            </div>
            <button className="btn btn-primary" onClick={start}>{lang === "zh" ? "继续" : "Continue"} →</button>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.14em]">
            {lang === "zh" ? "最近10次" : "Last 10"}
          </span>
          <Sparkline data={history} />
        </div>
      )}

      <button className="btn text-[12px]" onClick={() => { setPhase("idle"); setTrials(0); setCorrect(0); setHistory([]); }}>
        {lang === "zh" ? "重置" : "Reset"} ↻
      </button>
    </div>
  );
}

// ── Exercise D: Operation Span ────────────────────────────────────────────────
type OpItem = { equation: string; isCorrect: boolean; word: string };

function OperationSpan() {
  const { lang } = useLang();
  const { applyOutcome } = useCognitive();

  type Phase = "idle" | "equation" | "word" | "recall" | "feedback";
  const [phase, setPhase] = useState<Phase>("idle");
  const [items, setItems] = useState<OpItem[]>([]);
  const [step, setStep] = useState(0);
  const [equationAnswer, setEquationAnswer] = useState<boolean | null>(null);
  const [wordList, setWordList] = useState<string[]>([]);
  const [recallInput, setRecallInput] = useState("");
  const [trials, setTrials] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const startTime = useRef(0);

  const WORDS_EN = ["CAT", "DOG", "SUN", "MAP", "JAR", "PEN", "BUS", "KEY", "BOX", "FAN", "CUP", "RAT", "HAT", "NET", "LOG"];
  const WORDS_ZH = ["猫", "狗", "树", "山", "书", "鸟", "云", "花", "月", "星", "风", "水", "火", "光", "路"];

  function buildItems(count: number): OpItem[] {
    const words = lang === "zh" ? WORDS_ZH : WORDS_EN;
    const shuffledWords = [...words].sort(() => Math.random() - 0.5).slice(0, count);
    return shuffledWords.map((word, i) => {
      const a = Math.floor(Math.random() * 5) + 1;
      const b = Math.floor(Math.random() * 5) + 1;
      const ops = ["+", "×", "-"] as const;
      const op = ops[Math.floor(Math.random() * ops.length)];
      let real: number;
      if (op === "+") real = a + b;
      else if (op === "×") real = a * b;
      else real = a - b;
      const isWrong = Math.random() > 0.5;
      const displayed = isWrong ? real + (Math.random() > 0.5 ? 1 : -1) : real;
      return { equation: `${a} ${op} ${b} = ${displayed}`, isCorrect: !isWrong || displayed === real, word };
    });
  }

  function start() {
    const count = 3 + Math.floor(trials / 4);
    const capped = Math.min(count, 6);
    const built = buildItems(capped);
    setItems(built);
    setStep(0);
    setEquationAnswer(null);
    setWordList([]);
    setRecallInput("");
    setPhase("equation");
    startTime.current = Date.now();
  }

  function answerEquation(ans: boolean) {
    setEquationAnswer(ans);
    setTimeout(() => {
      setEquationAnswer(null);
      setPhase("word");
    }, 400);
  }

  function advanceWord() {
    setWordList(w => [...w]);
    const nextStep = step + 1;
    setStep(nextStep);
    if (nextStep >= items.length) {
      setPhase("recall");
    } else {
      setPhase("equation");
    }
  }

  function submitRecall() {
    const expected = items.map(it => it.word.toLowerCase().trim());
    const given = recallInput.split(/[\s,]+/).map(s => s.toLowerCase().trim()).filter(Boolean);
    const matched = expected.filter(w => given.includes(w)).length;
    const score = matched / expected.length;
    const duration = Date.now() - startTime.current;
    setLastScore(score);
    setPhase("feedback");
    setTrials(t => t + 1);
    setCorrect(c => c + score);
    setHistory(h => [...h.slice(-9), score]);
    applyOutcome({ module: "memory", accuracy: score, duration_ms: duration, reasoning_steps: items.length, difficulty: Math.min(5, Math.ceil(items.length / 1.5)) });
  }

  const accuracy = trials > 0 ? Math.round((correct / trials) * 100) : 0;
  const currentItem = items[step] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <Stat label={lang === "zh" ? "试次" : "Trials"} value={trials} />
        <Stat label={lang === "zh" ? "平均分" : "Avg Score"} value={`${accuracy}%`} />
      </div>

      <div className="card p-6 min-h-[220px] flex flex-col items-center justify-center gap-4">
        {phase === "idle" && (
          <div className="text-center space-y-3">
            <p className="text-[14px] text-[var(--ink-soft)] max-w-[50ch]">
              {lang === "zh"
                ? "验证每道算式是否正确，同时记住随机单词，最后按任意顺序回忆所有单词。"
                : "Judge each equation while memorising the word shown. Recall all words at the end in any order."}
            </p>
            <button className="btn btn-primary" onClick={start}>{lang === "zh" ? "开始" : "Start"} →</button>
          </div>
        )}
        {phase === "equation" && currentItem && (
          <div className="text-center space-y-4">
            <div className="font-mono text-[11px] text-[var(--ink-dim)] uppercase tracking-[0.16em]">
              {lang === "zh" ? `第 ${step + 1} / ${items.length} 题` : `Item ${step + 1} of ${items.length}`}
            </div>
            <div className="text-[26px] font-light tracking-wide">
              {lang === "zh" ? "这道算式正确吗？" : "Is this correct?"}&nbsp;&nbsp;
              <span className="font-mono text-[var(--accent)]">{currentItem.equation}</span>
            </div>
            <div className="flex gap-4 justify-center">
              <button className="btn btn-primary" onClick={() => answerEquation(true)}>{lang === "zh" ? "正确" : "True"}</button>
              <button className="btn" onClick={() => answerEquation(false)}>{lang === "zh" ? "错误" : "False"}</button>
            </div>
          </div>
        )}
        {phase === "word" && currentItem && (
          <div className="text-center space-y-4 fadein">
            <div className="font-mono text-[11px] text-[var(--ink-dim)] uppercase tracking-[0.16em]">
              {lang === "zh" ? "记住这个词：" : "Remember this word:"}
            </div>
            <div className="text-[52px] font-light tracking-widest text-[var(--accent)]">{currentItem.word}</div>
            <button className="btn btn-primary" onClick={advanceWord}>{lang === "zh" ? "继续" : "Next"} →</button>
          </div>
        )}
        {phase === "recall" && (
          <div className="text-center space-y-3">
            <p className="text-[14px] text-[var(--ink-soft)]">
              {lang === "zh" ? "回忆所有单词（空格或逗号分隔）：" : "Recall all the words (space or comma separated):"}
            </p>
            <input
              autoFocus
              type="text"
              value={recallInput}
              onChange={e => setRecallInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") submitRecall(); }}
              className="border border-[var(--line)] bg-transparent px-4 py-2 font-mono text-[16px] w-72 focus:outline-none focus:border-[var(--accent)]"
              placeholder={lang === "zh" ? "猫 狗 树" : "CAT DOG SUN"}
            />
            <div>
              <button className="btn btn-primary" onClick={submitRecall}>{lang === "zh" ? "提交" : "Submit"}</button>
            </div>
          </div>
        )}
        {phase === "feedback" && (
          <div className="text-center space-y-2 fadein">
            <div className={`text-[24px] font-medium ${(lastScore ?? 0) >= 0.8 ? "text-[var(--good)]" : (lastScore ?? 0) >= 0.5 ? "text-[var(--accent)]" : "text-[var(--bad)]"}`}>
              {lang === "zh" ? `得分：${Math.round((lastScore ?? 0) * 100)}%` : `Score: ${Math.round((lastScore ?? 0) * 100)}%`}
            </div>
            <div className="text-[12px] text-[var(--ink-dim)]">
              {lang === "zh" ? `单词列表：${items.map(it => it.word).join("、")}` : `Words: ${items.map(it => it.word).join(", ")}`}
            </div>
            <button className="btn btn-primary" onClick={start}>{lang === "zh" ? "继续" : "Continue"} →</button>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.14em]">
            {lang === "zh" ? "最近10次" : "Last 10"}
          </span>
          <Sparkline data={history} />
        </div>
      )}

      <button className="btn text-[12px]" onClick={() => { setPhase("idle"); setTrials(0); setCorrect(0); setHistory([]); }}>
        {lang === "zh" ? "重置" : "Reset"} ↻
      </button>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
type WMTab = "digit" | "spatial" | "lnsort" | "opspan";

const WM_TABS: { id: WMTab; en: string; zh: string }[] = [
  { id: "digit",   en: "A · Digit Span",          zh: "A · 数字广度" },
  { id: "spatial", en: "B · Spatial Grid",         zh: "B · 空间格点" },
  { id: "lnsort",  en: "C · Letter-Number Sort",   zh: "C · 字母数字排序" },
  { id: "opspan",  en: "D · Operation Span",       zh: "D · 运算广度" },
];

export function WorkingMemory() {
  const { T, lang } = useLang();
  const [activeTab, setActiveTab] = useState<WMTab>("digit");

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-1 border-b border-[var(--line)] pb-2">
        {WM_TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 text-[12.5px] transition-colors border-b-2 -mb-[2px]
              ${activeTab === t.id
                ? "border-[var(--accent)] text-[var(--ink)]"
                : "border-transparent text-[var(--ink-dim)] hover:text-[var(--ink-soft)]"}`}
          >
            {lang === "zh" ? t.zh : t.en}
          </button>
        ))}
      </div>

      <div key={activeTab} className="fadein">
        {activeTab === "digit"   && <DigitSpan />}
        {activeTab === "spatial" && <SpatialGrid />}
        {activeTab === "lnsort"  && <LetterNumberSort />}
        {activeTab === "opspan"  && <OperationSpan />}
      </div>
    </div>
  );
}
