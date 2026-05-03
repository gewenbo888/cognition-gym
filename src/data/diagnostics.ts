import type { Module } from "@/state/CognitiveStateProvider";
import type { Bilingual } from "@/i18n/dict";

export type DiagItem = {
  id: string;
  module: Module;
  difficulty: 1 | 2 | 3 | 4 | 5;
  prompt: Bilingual;
  options: Bilingual[];
  correct: number;
  explain: Bilingual;
};

export const DIAGNOSTICS: DiagItem[] = [
  {
    id: "log-01", module: "logic", difficulty: 2,
    prompt: {
      en: "All A are B. Some B are C. Therefore:",
      zh: "所有 A 都是 B。某些 B 是 C。因此：",
    },
    options: [
      { en: "Some A are C.", zh: "某些 A 是 C。" },
      { en: "All A are C.", zh: "所有 A 都是 C。" },
      { en: "Conclusion does not follow.", zh: "结论不必然成立。" },
      { en: "No A are C.", zh: "没有 A 是 C。" },
    ],
    correct: 2,
    explain: {
      en: "The Bs that are C may be entirely outside the A subset. The premises do not force any A into C.",
      zh: "落入 C 的那部分 B，可能完全不在 A 的子集内。前提并未强制将任何 A 推入 C。",
    },
  },
  {
    id: "log-02", module: "logic", difficulty: 3,
    prompt: {
      en: "If a card has a vowel on one side, it has an even number on the other. Cards show: A, K, 4, 7. Which must you flip to test the rule?",
      zh: "若卡片一面是元音，另一面必为偶数。可见：A、K、4、7。需要翻哪些卡才能检验规则？",
    },
    options: [
      { en: "A and 4", zh: "A 与 4" },
      { en: "A and 7", zh: "A 与 7" },
      { en: "A, 4, and 7", zh: "A、4、7" },
      { en: "All four", zh: "全部四张" },
    ],
    correct: 1,
    explain: {
      en: "Wason selection: turn A (must verify even) and 7 (must verify not-vowel). 4 cannot falsify; K is irrelevant.",
      zh: "Wason 选择题：翻 A（验证为偶）与 7（验证非元音）。4 无法证伪；K 与规则无关。",
    },
  },
  {
    id: "abs-01", module: "abstraction", difficulty: 2,
    prompt: {
      en: "Sequence: 2, 6, 12, 20, 30, ?",
      zh: "数列：2, 6, 12, 20, 30, ?",
    },
    options: [
      { en: "36", zh: "36" }, { en: "40", zh: "40" }, { en: "42", zh: "42" }, { en: "44", zh: "44" },
    ],
    correct: 2,
    explain: {
      en: "Differences are 4, 6, 8, 10 → next +12 = 42. Underlying form: n(n+1).",
      zh: "差为 4、6、8、10 → 下一项 +12 = 42。底层形式：n(n+1)。",
    },
  },
  {
    id: "abs-02", module: "abstraction", difficulty: 4,
    prompt: {
      en: "Which pair shares the same underlying structure? (relation type)",
      zh: "下列哪一对共享相同的底层结构？（关系类型）",
    },
    options: [
      { en: "Key↔Lock and Question↔Answer", zh: "钥匙↔锁 与 问题↔答案" },
      { en: "Map↔Territory and Recipe↔Dish", zh: "地图↔疆域 与 菜谱↔菜肴" },
      { en: "Hand↔Glove and Storm↔Damage", zh: "手↔手套 与 风暴↔损失" },
      { en: "Wheel↔Car and Salt↔Sea", zh: "车轮↔汽车 与 盐↔海" },
    ],
    correct: 1,
    explain: {
      en: "Map and recipe are both representations that under-determine their referent — same abstract relation.",
      zh: "地图与菜谱都是对所指对象不充分决定的表征——同属一种抽象关系。",
    },
  },
  {
    id: "mem-01", module: "memory", difficulty: 1,
    prompt: {
      en: "Quickly: 7, 2, 9, 4, 1, 8, 3 — how many odd digits?",
      zh: "快速：7, 2, 9, 4, 1, 8, 3 ——有几个奇数？",
    },
    options: [{ en: "3", zh: "3" }, { en: "4", zh: "4" }, { en: "5", zh: "5" }, { en: "6", zh: "6" }],
    correct: 1,
    explain: { en: "Odd digits: 7, 9, 1, 3 → four.", zh: "奇数：7, 9, 1, 3 ——共四个。" },
  },
  {
    id: "att-01", module: "attention", difficulty: 2,
    prompt: {
      en: "Find the duplicate: 31, 27, 18, 42, 27, 13, 9.",
      zh: "找出重复项：31, 27, 18, 42, 27, 13, 9。",
    },
    options: [{ en: "18", zh: "18" }, { en: "27", zh: "27" }, { en: "42", zh: "42" }, { en: "31", zh: "31" }],
    correct: 1,
    explain: { en: "27 appears twice. Pure selective-attention check.", zh: "27 出现两次。纯选择性注意测试。" },
  },
  {
    id: "prob-01", module: "probabilistic_reasoning", difficulty: 3,
    prompt: {
      en: "A disease affects 1 in 1000. A test is 99% accurate (both ways). You test positive. P(disease)?",
      zh: "某病发病率 1/1000。检测灵敏度与特异度均 99%。你检测阳性，患病概率约为？",
    },
    options: [
      { en: "≈ 99%", zh: "≈ 99%" },
      { en: "≈ 50%", zh: "≈ 50%" },
      { en: "≈ 9%", zh: "≈ 9%" },
      { en: "≈ 1%", zh: "≈ 1%" },
    ],
    correct: 2,
    explain: {
      en: "Out of 1000: 1 true positive, ~10 false positives → 1/11 ≈ 9%. Base-rate dominates.",
      zh: "1000 人中 1 例真阳、约 10 例假阳 → 1/11 ≈ 9%。基础率主导。",
    },
  },
  {
    id: "prob-02", module: "probabilistic_reasoning", difficulty: 4,
    prompt: {
      en: "Linda is bright, single, deeply concerned with social justice. Which is more probable?",
      zh: "Linda 聪明、单身、关心社会正义。下列哪项更可能？",
    },
    options: [
      { en: "Linda is a bank teller.", zh: "Linda 是银行出纳。" },
      { en: "Linda is a bank teller and active in feminism.", zh: "Linda 是银行出纳且积极投身女权运动。" },
      { en: "Equally probable.", zh: "概率相同。" },
      { en: "Cannot say.", zh: "无法判断。" },
    ],
    correct: 0,
    explain: {
      en: "Conjunction fallacy: P(A) ≥ P(A ∧ B) always. Representativeness pulls intuitions toward (B).",
      zh: "合取谬误：P(A) ≥ P(A ∧ B) 恒成立。代表性启发将直觉推向 (B)。",
    },
  },
  {
    id: "bias-01", module: "bias_awareness", difficulty: 3,
    prompt: {
      en: "Project deadline of 3 weeks. Past similar projects took 5–8 weeks. The PM commits to 3. Which bias is most active?",
      zh: "项目截止 3 周。同类历史项目耗时 5–8 周。PM 仍承诺 3 周。最显著的偏见是？",
    },
    options: [
      { en: "Confirmation bias", zh: "确认偏见" },
      { en: "Planning fallacy", zh: "规划谬误" },
      { en: "Availability heuristic", zh: "可得性启发" },
      { en: "Sunk-cost fallacy", zh: "沉没成本谬误" },
    ],
    correct: 1,
    explain: {
      en: "Planning fallacy: discounting reference-class data in favor of inside-view optimism.",
      zh: "规划谬误：忽视参照类数据，偏好内部视角的乐观估计。",
    },
  },
  {
    id: "sys-01", module: "systems_thinking", difficulty: 4,
    prompt: {
      en: "A city widens its main highway. Five years later, congestion is the same. Most likely?",
      zh: "城市拓宽主干道。五年后拥堵依旧。最可能的解释是？",
    },
    options: [
      { en: "Driver behavior is irrational.", zh: "驾驶员行为非理性。" },
      { en: "Construction was substandard.", zh: "施工质量不达标。" },
      { en: "Induced demand: capacity created its own usage.", zh: "诱发需求：容量自我创造使用。" },
      { en: "Population suddenly grew.", zh: "人口突然增长。" },
    ],
    correct: 2,
    explain: {
      en: "Classic feedback loop: lower travel cost → more driving → re-saturation. A stocks-and-flows phenomenon.",
      zh: "典型反馈回路：出行成本下降 → 出行增加 → 重新饱和。属存量-流量现象。",
    },
  },
  {
    id: "cre-01", module: "creativity", difficulty: 2,
    prompt: {
      en: "Pick the most non-obvious yet plausible use for a brick:",
      zh: "为一块砖选择最非显然但合理的用途：",
    },
    options: [
      { en: "Doorstop", zh: "门挡" },
      { en: "Paperweight", zh: "镇纸" },
      { en: "Slow-release water heat sink in a greenhouse", zh: "温室中的缓释蓄热体" },
      { en: "Step-up to reach a shelf", zh: "踩高拿物" },
    ],
    correct: 2,
    explain: {
      en: "All are uses; only one is non-obvious AND domain-shifted (thermal mass) — that is creative search.",
      zh: "四项都是用途；唯有(C)非显然且跨领域（热惯性）——这才是创造性搜索。",
    },
  },
  {
    id: "log-03", module: "logic", difficulty: 4,
    prompt: {
      en: "If P → Q is true, which is necessarily true?",
      zh: "若 P → Q 为真，下列哪项必然为真？",
    },
    options: [
      { en: "Q → P", zh: "Q → P" },
      { en: "¬P → ¬Q", zh: "¬P → ¬Q" },
      { en: "¬Q → ¬P", zh: "¬Q → ¬P" },
      { en: "P ∧ ¬Q", zh: "P ∧ ¬Q" },
    ],
    correct: 2,
    explain: {
      en: "Contrapositive ¬Q → ¬P is logically equivalent to P → Q. Others are converse / inverse / contradiction.",
      zh: "逆否命题 ¬Q → ¬P 与 P → Q 等价。其余为逆命题/否命题/反例。",
    },
  },
];
