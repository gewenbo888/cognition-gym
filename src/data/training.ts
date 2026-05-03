import type { Module } from "@/state/CognitiveStateProvider";
import type { Bilingual } from "@/i18n/dict";

export type Track = "deductive" | "inductive" | "bayesian" | "systems";

export type TrainingItem = {
  id: string;
  track: Track;
  module: Module;
  difficulty: 1 | 2 | 3 | 4 | 5;
  prompt: Bilingual;
  // Either MCQ (options + correct) or numeric (target + tolerance)
  options?: Bilingual[];
  correct?: number;            // index for MCQ
  numeric?: { target: number; tolerance: number; unit?: string };
  hint: Bilingual;
  explain: Bilingual;
  steps: Bilingual[];
};

export const TRAINING: TrainingItem[] = [
  // -------- Deductive --------
  {
    id: "d-01", track: "deductive", module: "logic", difficulty: 1,
    prompt: { en: "If it rains, the street is wet. The street is wet. Therefore it rained — valid?", zh: "若下雨则街湿。街湿。因此下雨——有效吗？" },
    options: [{ en: "Valid", zh: "有效" }, { en: "Invalid (affirming consequent)", zh: "无效（肯定后件）" }],
    correct: 1,
    hint: { en: "Many causes can wet the street.", zh: "街湿可由多种原因造成。" },
    explain: { en: "Affirming the consequent: from P→Q and Q, P does not follow.", zh: "肯定后件：由 P→Q 与 Q，不能得出 P。" },
    steps: [
      { en: "Identify the form: P→Q, Q ⊢ P.", zh: "辨别形式：P→Q, Q ⊢ P。" },
      { en: "Compare to modus ponens (P→Q, P ⊢ Q): structurally different.", zh: "与肯定前件（P→Q, P ⊢ Q）比较：结构不同。" },
      { en: "Therefore the inference is invalid.", zh: "故推理无效。" },
    ],
  },
  {
    id: "d-02", track: "deductive", module: "logic", difficulty: 3,
    prompt: { en: "Three islanders: A says 'B is a liar'. B says 'C is a liar'. C says 'A and B are both liars'. How many liars?", zh: "三岛民：A 说「B 是骗子」。B 说「C 是骗子」。C 说「A 和 B 都是骗子」。骗子有几人？" },
    options: [{ en: "0", zh: "0" }, { en: "1", zh: "1" }, { en: "2", zh: "2" }, { en: "3", zh: "3" }],
    correct: 1,
    hint: { en: "Try assuming C is a liar; check consistency.", zh: "假设 C 是骗子，检查一致性。" },
    explain: { en: "If C is a liar, then A and B are not both liars. If A truthful → B liar. If B liar → C truthful, contradiction. So A truthful, B liar, C truthful is consistent only if 'B is a liar' is true and 'C is a liar' (B's claim) is false. Re-checking: A truthful ⇒ B liar. B liar ⇒ 'C is liar' false ⇒ C truthful. C truthful ⇒ A, B both liars false ⇒ at least one truthful — consistent. One liar (B).", zh: "若 C 为骗子，则「A、B 皆骗子」为假。若 A 诚实 → B 为骗子。B 为骗子 → 「C 为骗子」为假，故 C 诚实。C 诚实 → 「A、B 皆骗子」为假，与 A 诚实一致——一致。仅 B 一人为骗子。" },
    steps: [
      { en: "Enumerate truth assignments and apply each statement.", zh: "枚举真值赋值，并代入各陈述。" },
      { en: "Reject the inconsistent ones; keep what survives.", zh: "排除不一致情形，保留可行解。" },
    ],
  },
  // -------- Inductive --------
  {
    id: "i-01", track: "inductive", module: "abstraction", difficulty: 2,
    prompt: { en: "Given: 1, 4, 9, 16, 25. Most likely next?", zh: "已知：1, 4, 9, 16, 25。下一项最可能为？" },
    options: [{ en: "32", zh: "32" }, { en: "36", zh: "36" }, { en: "49", zh: "49" }, { en: "30", zh: "30" }],
    correct: 1,
    hint: { en: "Look at differences-of-differences.", zh: "考察二阶差。" },
    explain: { en: "Squares: n² → next is 6² = 36.", zh: "完全平方：n² → 下一项 6² = 36。" },
    steps: [
      { en: "Notice 1, 4, 9, 16, 25 = 1², 2², 3², 4², 5².", zh: "观察 1, 4, 9, 16, 25 = 1², 2², 3², 4², 5²。" },
      { en: "Generalise to f(n) = n²; then f(6) = 36.", zh: "归纳为 f(n) = n²，故 f(6) = 36。" },
    ],
  },
  {
    id: "i-02", track: "inductive", module: "abstraction", difficulty: 4,
    prompt: { en: "Series: 1, 11, 21, 1211, 111221, ?", zh: "数列：1, 11, 21, 1211, 111221, ?" },
    options: [
      { en: "312211", zh: "312211" },
      { en: "1112211", zh: "1112211" },
      { en: "211121", zh: "211121" },
      { en: "121221", zh: "121221" },
    ],
    correct: 0,
    hint: { en: "Read each term aloud and count digits.", zh: "把每一项「念」出来并数字符。" },
    explain: { en: "Look-and-say sequence: each term describes the previous. 111221 → 'three 1s, two 2s, one 1' = 312211.", zh: "Look-and-say 序列：每一项描述上一项。111221 → 「三个 1、两个 2、一个 1」= 312211。" },
    steps: [
      { en: "Read 111221 left to right.", zh: "从左到右读 111221。" },
      { en: "Group by run: (1,1,1)(2,2)(1).", zh: "按相同段分组：(1,1,1)(2,2)(1)。" },
      { en: "Encode each run as count+digit.", zh: "每段编码为 「数量+数字」。" },
    ],
  },
  // -------- Bayesian --------
  {
    id: "b-01", track: "bayesian", module: "probabilistic_reasoning", difficulty: 3,
    prompt: { en: "Prior P(H) = 0.10. Likelihood ratio of evidence E given H is 6:1. What is the posterior P(H|E)?", zh: "先验 P(H) = 0.10。证据 E 在 H 下的似然比为 6:1。后验 P(H|E)？" },
    numeric: { target: 0.40, tolerance: 0.04 },
    hint: { en: "Convert prior 0.10 to odds: 1:9. Multiply by 6:1.", zh: "将先验 0.10 转化为赔率 1:9，再乘以 6:1。" },
    explain: { en: "Odds form of Bayes: posterior odds = prior odds × LR. 1/9 × 6 = 6/9 → posterior = 6/15 ≈ 0.40.", zh: "贝叶斯赔率形式：后验赔率 = 先验赔率 × 似然比。1/9 × 6 = 6/9 → 后验 = 6/15 ≈ 0.40。" },
    steps: [
      { en: "Prior odds: 0.10 / 0.90 = 1/9.", zh: "先验赔率：0.10 / 0.90 = 1/9。" },
      { en: "Posterior odds = (1/9) × 6 = 6/9.", zh: "后验赔率 = (1/9) × 6 = 6/9。" },
      { en: "Convert back: P = 6/(6+9) = 0.40.", zh: "转回概率：P = 6/(6+9) = 0.40。" },
    ],
  },
  {
    id: "b-02", track: "bayesian", module: "probabilistic_reasoning", difficulty: 4,
    prompt: { en: "Two coins: fair (50/50) and biased (80% heads). You pick one at random and flip 3 heads in a row. P(biased | data)?", zh: "两枚硬币：公正（50/50）与偏斜（80% 正面）。随机选一枚，连掷 3 次正面。P(偏斜|数据)？" },
    numeric: { target: 0.804, tolerance: 0.03 },
    hint: { en: "Compute P(HHH | each coin); priors are equal.", zh: "分别算 P(HHH|每枚硬币)；先验相等。" },
    explain: { en: "P(HHH|fair) = 0.125; P(HHH|biased) = 0.512. Posterior = 0.512 / (0.125 + 0.512) ≈ 0.804.", zh: "P(HHH|公正) = 0.125；P(HHH|偏斜) = 0.512。后验 = 0.512 / (0.125 + 0.512) ≈ 0.804。" },
    steps: [
      { en: "Likelihood for fair: 0.5³ = 0.125.", zh: "公正币的似然：0.5³ = 0.125。" },
      { en: "Likelihood for biased: 0.8³ = 0.512.", zh: "偏斜币的似然：0.8³ = 0.512。" },
      { en: "Equal priors → posterior is the normalized likelihood ratio.", zh: "等先验 → 后验为归一化似然比。" },
    ],
  },
  // -------- Systems --------
  {
    id: "s-01", track: "systems", module: "systems_thinking", difficulty: 3,
    prompt: { en: "A startup ships a feature → user load spikes → on-call burns out → ship slows → fewer features → growth slows. What loop type?", zh: "团队上线新功能 → 用户负载激增 → 值班人疲倦 → 出货放缓 → 新功能减少 → 增长放缓。何种回路？" },
    options: [
      { en: "Reinforcing (positive feedback)", zh: "增强回路（正反馈）" },
      { en: "Balancing (negative feedback)", zh: "平衡回路（负反馈）" },
      { en: "Open-loop (no feedback)", zh: "开环（无反馈）" },
      { en: "Stochastic", zh: "随机过程" },
    ],
    correct: 1,
    hint: { en: "Does the loop self-amplify or self-correct?", zh: "回路是自我放大还是自我纠正？" },
    explain: { en: "It is a balancing loop: ship-rate is held back by burn-out — the system regulates itself toward a sustainable cadence.", zh: "为平衡回路：出货速率被疲倦制约——系统自我调节至可持续节奏。" },
    steps: [
      { en: "Identify the variable being regulated: ship-rate.", zh: "识别被调节变量：出货速率。" },
      { en: "Trace the chain back to the same variable; observe sign.", zh: "回溯回到同一变量并观察符号。" },
    ],
  },
  {
    id: "s-02", track: "systems", module: "systems_thinking", difficulty: 4,
    prompt: { en: "If a stock has inflow 100/yr and outflow 90/yr, and you cut inflow to 95/yr, what happens to the stock long-term (no other changes)?", zh: "存量入流 100/年，出流 90/年。将入流降至 95/年。长期来看（其他不变）存量如何？" },
    options: [
      { en: "Decreases to a new equilibrium.", zh: "下降至新平衡。" },
      { en: "Continues to grow, just slower.", zh: "继续增长，只是更慢。" },
      { en: "Becomes flat immediately.", zh: "立刻持平。" },
      { en: "Drops to zero.", zh: "降至零。" },
    ],
    correct: 1,
    hint: { en: "Net flow = inflow − outflow. Sign?", zh: "净流量 = 入流 − 出流。符号？" },
    explain: { en: "Net flow is still +5/yr, so the stock keeps rising — at a reduced rate. Cutting inflow below outflow is required to shrink the stock.", zh: "净流量仍为 +5/年，存量继续上升，只是变慢。要使其下降，须将入流降至低于出流。" },
    steps: [
      { en: "Compute new net flow: 95 − 90 = +5.", zh: "新净流量：95 − 90 = +5。" },
      { en: "Sign positive ⇒ stock grows.", zh: "正号 ⇒ 存量增长。" },
      { en: "Equilibrium would require inflow = outflow.", zh: "平衡要求入流 = 出流。" },
    ],
  },
  // extra deductive
  {
    id: "d-03", track: "deductive", module: "logic", difficulty: 2,
    prompt: { en: "Premise: No mathematicians are illiterate. Some philosophers are mathematicians. Conclude:", zh: "前提：没有数学家是文盲。某些哲学家是数学家。可推出：" },
    options: [
      { en: "All philosophers are literate.", zh: "所有哲学家都识字。" },
      { en: "Some philosophers are literate.", zh: "某些哲学家识字。" },
      { en: "No philosophers are illiterate.", zh: "没有哲学家是文盲。" },
      { en: "Nothing follows.", zh: "无可推出。" },
    ],
    correct: 1,
    hint: { en: "Trace the subset relations.", zh: "追踪子集关系。" },
    explain: { en: "The mathematicians among philosophers are literate (no mathematician is illiterate), so some philosophers are literate.", zh: "哲学家中身为数学家者识字（没有数学家是文盲），故某些哲学家识字。" },
    steps: [
      { en: "Some philosophers are mathematicians.", zh: "某些哲学家是数学家。" },
      { en: "All mathematicians are literate.", zh: "所有数学家识字。" },
      { en: "Therefore some philosophers are literate.", zh: "故某些哲学家识字。" },
    ],
  },
];

export function pickTrainingItem(track: Track, difficulty: number, exclude: string[]): TrainingItem | undefined {
  const candidates = TRAINING.filter(t => t.track === track && !exclude.includes(t.id));
  if (!candidates.length) return undefined;
  // closest difficulty match
  candidates.sort((a, b) => Math.abs(a.difficulty - difficulty) - Math.abs(b.difficulty - difficulty));
  return candidates[0];
}
