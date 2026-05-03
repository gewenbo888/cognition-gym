"use client";
import { useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { ALL_MODULES, useCognitive, type Module } from "@/state/CognitiveStateProvider";
import { NODES } from "@/data/abilityMap";

type Diagnosis = {
  module: Module;
  pattern_en: string;
  pattern_zh: string;
  why_en: string;
  why_zh: string;
  drill_en: string;
  drill_zh: string;
};

const RULES: { match: RegExp; out: Diagnosis }[] = [
  {
    match: /(more probable|conjunction|and|both)/i,
    out: {
      module: "probabilistic_reasoning",
      pattern_en: "Conjunction fallacy", pattern_zh: "合取谬误",
      why_en: "P(A and B) ≤ P(A). Adding details makes a story feel more probable but mathematically less probable.",
      why_zh: "P(A 且 B) ≤ P(A)。增加细节让故事「更具体」反而概率更低。",
      drill_en: "When evaluating compound claims, list each conjunct and the probability of the conjunction is the product (or less, if dependent).",
      drill_zh: "评估复合命题时，逐项列出合取项；合取概率为乘积（相关时更低）。",
    },
  },
  {
    match: /(rate|positive|test|disease|99%)/i,
    out: {
      module: "probabilistic_reasoning",
      pattern_en: "Base-rate neglect", pattern_zh: "基础率忽视",
      why_en: "You weighted the conditional (test reliability) and ignored the prior (disease rate). Restate in absolute counts.",
      why_zh: "你加重了条件项（检测可靠性）而忽略了先验（患病率）。请用绝对计数重述。",
      drill_en: "Convert percentages to a population of 1000 and count true vs. false positives explicitly.",
      drill_zh: "将百分比转化为 1000 人样本，显式数出真阳与假阳。",
    },
  },
  {
    match: /(deadline|estimate|by friday|on time)/i,
    out: {
      module: "bias_awareness",
      pattern_en: "Planning fallacy", pattern_zh: "规划谬误",
      why_en: "Inside-view estimates ignore the reference class. The class average for similar projects is more predictive than your plan.",
      why_zh: "内部视角忽视参照类。同类项目的均值比你的计划更具预测力。",
      drill_en: "Take 5 similar past projects, average their actual durations, and use that as your prior.",
      drill_zh: "取 5 个同类项目的实际工期取均值，将其作为先验。",
    },
  },
  {
    match: /(if|then|implies|→)/i,
    out: {
      module: "logic",
      pattern_en: "Affirming the consequent", pattern_zh: "肯定后件",
      why_en: "P → Q and Q does not give you P. Many causes produce Q. Look for converse / contrapositive confusion.",
      why_zh: "P → Q 与 Q 不能得 P。Q 的成因不止一个。检查逆命题/逆否命题的混淆。",
      drill_en: "For every conditional you accept, write the contrapositive (¬Q → ¬P) and check it independently.",
      drill_zh: "对每条接受的条件句，写出其逆否（¬Q → ¬P）并独立检验。",
    },
  },
  {
    match: /(traffic|widen|highway|congest|loop|feedback)/i,
    out: {
      module: "systems_thinking",
      pattern_en: "Single-cause / closed-loop confusion", pattern_zh: "单因 / 反馈混淆",
      why_en: "You modelled a chain (A → B) where reality is a loop. Add the return arrow before predicting steady state.",
      why_zh: "你将其建模为链式 (A → B)，但现实是回路。预测稳态前先补回路箭头。",
      drill_en: "Sketch a causal-loop diagram with at least one feedback arrow before estimating outcomes.",
      drill_zh: "在估计结果前，画出至少含一条反馈箭头的因果回路图。",
    },
  },
];

export function Coach() {
  const { T, B, lang } = useLang();
  const { state } = useCognitive();
  const [input, setInput] = useState("");
  const [analyses, setAnalyses] = useState<Diagnosis[]>([]);

  function analyze() {
    if (!input.trim()) return;
    const matched = RULES.filter(r => r.match.test(input)).map(r => r.out);
    const result = matched.length ? matched : [{
      module: weakestModule(state),
      pattern_en: "Generic miscalibration", pattern_zh: "一般性失校准",
      why_en: "No specific bias was detected from the surface text. The most likely site of trouble — given your current state vector — is the module shown below.",
      why_zh: "从字面未识别到具体偏见。结合你当前状态向量，最可能出错的模块如下。",
      drill_en: "Run the matching training track and re-check this step in 24 hours.",
      drill_zh: "在对应训练科目中练习，并在 24 小时后复查此步骤。",
    }];
    setAnalyses(result);
    setInput("");
  }

  return (
    <div className="card p-7">
      <div className="k mb-2">{T("coach_title")}</div>
      <h2 className="text-2xl font-medium mb-2">{T("coach_title")}</h2>
      <p className="text-[14px] text-[var(--ink-soft)] mb-5 measure">{T("coach_intro")}</p>

      <div className="space-y-3 mb-5">
        <textarea
          rows={4}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={T("coach_input_placeholder")}
          className="w-full"
        />
        <div className="flex justify-end">
          <button className="btn btn-primary" onClick={analyze} disabled={!input.trim()}>
            {T("coach_analyze")} →
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {analyses.map((d, i) => (
          <div key={i} className="border border-[var(--line)] p-5 fadein">
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.16em]">
                {nameOf(d.module, lang)}
              </span>
              <span className="ml-auto font-mono text-[10px] text-[var(--accent)] uppercase tracking-[0.16em]">
                {lang === "zh" ? d.pattern_zh : d.pattern_en}
              </span>
            </div>
            <p className="text-[14px] text-[var(--ink)] leading-relaxed mb-3">
              {lang === "zh" ? d.why_zh : d.why_en}
            </p>
            <div className="border-l-2 border-[var(--accent)] pl-4 text-[13px] text-[var(--ink-soft)] italic font-serif">
              <span className="not-italic font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)] mr-2">
                {lang === "zh" ? "下一步训练" : "Next drill"}
              </span>
              {lang === "zh" ? d.drill_zh : d.drill_en}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function weakestModule(state: Record<Module, number>): Module {
  return [...ALL_MODULES].sort((a, b) => state[a] - state[b])[0];
}

function nameOf(m: string, lang: "en" | "zh") {
  const n = NODES.find(n => n.id === m);
  return n ? n.label[lang] : m;
}
