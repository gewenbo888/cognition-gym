"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Module =
  | "logic"
  | "abstraction"
  | "memory"
  | "attention"
  | "creativity"
  | "probabilistic_reasoning"
  | "bias_awareness"
  | "systems_thinking";

export type CognitiveState = Record<Module, number>;

export const ALL_MODULES: Module[] = [
  "logic", "abstraction", "memory", "attention",
  "creativity", "probabilistic_reasoning", "bias_awareness", "systems_thinking",
];

const DEFAULT_STATE: CognitiveState = {
  logic: 50,
  abstraction: 50,
  memory: 50,
  attention: 50,
  creativity: 50,
  probabilistic_reasoning: 50,
  bias_awareness: 50,
  systems_thinking: 50,
};

export type SolveStep = {
  ts: number;
  module: Module;
  description_en: string;
  description_zh: string;
  delta_ms?: number;
  was_misstep?: boolean;
};

export type SolveRecord = {
  id: string;
  problem_en: string;
  problem_zh: string;
  module: Module;
  difficulty: number;
  correct: boolean;
  duration_ms: number;
  steps: SolveStep[];
};

export type TaskOutcome = {
  module: Module;
  accuracy: number;          // 0..1
  duration_ms: number;       // total
  reasoning_steps: number;   // number of steps
  difficulty: number;        // 1..5
};

const STORE_KEY = "cg.state.v1";
const HISTORY_KEY = "cg.history.v1";

type Ctx = {
  state: CognitiveState;
  history: SolveRecord[];
  applyOutcome: (o: TaskOutcome) => void;
  pushSolve: (r: SolveRecord) => void;
  reset: () => void;
};

const StateCtx = createContext<Ctx | null>(null);

export function CognitiveStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CognitiveState>(DEFAULT_STATE);
  const [history, setHistory] = useState<SolveRecord[]>([]);

  useEffect(() => {
    try {
      const s = localStorage.getItem(STORE_KEY);
      if (s) setState({ ...DEFAULT_STATE, ...JSON.parse(s) });
      const h = localStorage.getItem(HISTORY_KEY);
      if (h) setHistory(JSON.parse(h));
    } catch {}
  }, []);

  useEffect(() => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {} }, [state]);
  useEffect(() => { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-30))); } catch {} }, [history]);

  // Learning function: bounded update, weighted by difficulty + speed.
  const applyOutcome = useCallback((o: TaskOutcome) => {
    setState(prev => {
      const next = { ...prev };
      const speedFactor = Math.max(0.5, Math.min(1.5, 12000 / Math.max(1500, o.duration_ms)));
      const difficultyWeight = 0.6 + 0.18 * Math.max(1, Math.min(5, o.difficulty));
      // signed gradient: +acc - 0.5
      const grad = (o.accuracy - 0.5) * 2;             // -1..+1
      const delta = grad * difficultyWeight * speedFactor * 2.4;
      const cur = next[o.module];
      const after = cur + delta;
      // soft clamp 5..98
      next[o.module] = Math.round(Math.max(5, Math.min(98, after)) * 10) / 10;
      // small spillover
      if (o.module === "probabilistic_reasoning") next.bias_awareness += delta * 0.18;
      if (o.module === "systems_thinking") next.abstraction += delta * 0.18;
      if (o.module === "logic") next.abstraction += delta * 0.12;
      if (o.module === "attention") next.memory += delta * 0.12;
      for (const k of ALL_MODULES) next[k] = Math.round(Math.max(5, Math.min(98, next[k])) * 10) / 10;
      return next;
    });
  }, []);

  const pushSolve = useCallback((r: SolveRecord) => {
    setHistory(h => [...h, r].slice(-30));
  }, []);

  const reset = useCallback(() => {
    setState(DEFAULT_STATE);
    setHistory([]);
    try { localStorage.removeItem(STORE_KEY); localStorage.removeItem(HISTORY_KEY); } catch {}
  }, []);

  const value = useMemo<Ctx>(() => ({ state, history, applyOutcome, pushSolve, reset }), [state, history, applyOutcome, pushSolve, reset]);
  return <StateCtx.Provider value={value}>{children}</StateCtx.Provider>;
}

export function useCognitive() {
  const ctx = useContext(StateCtx);
  if (!ctx) throw new Error("useCognitive must be used inside CognitiveStateProvider");
  return ctx;
}
