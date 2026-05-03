import type { Module } from "@/state/CognitiveStateProvider";
import type { Bilingual } from "@/i18n/dict";

export type Node = {
  id: Module;
  label: Bilingual;
  short: Bilingual;
  long: Bilingual;
  // unit-circle coordinates in [-1, 1]
  x: number;
  y: number;
  // related processes / sub-skills
  sub: Bilingual[];
  // measurable signals
  signals: Bilingual[];
  // training methods
  training: Bilingual[];
};

export type Edge = { a: Module; b: Module; kind: "supports" | "amplifies" | "constrains" };

export const NODES: Node[] = [
  {
    id: "logic",
    label: { en: "Logic", zh: "逻辑" },
    short: { en: "Form-preserving inference under fixed rules.", zh: "固定规则下保持形式正确的推断。" },
    long: {
      en: "The capacity to apply formal rules of inference (modus ponens, contraposition, quantifier scope) without being misled by content. Logic is the spine of all explicit reasoning; weak logic shows up as conflated quantifiers, affirming the consequent, and brittle proofs.",
      zh: "在不被内容干扰的前提下，依形式规则进行推断的能力（如蕴含消去、否后律、量词作用域）。逻辑是显式推理的脊柱；逻辑薄弱常表现为量词混淆、肯定后件、证明易碎。",
    },
    x: 0.0, y: -0.95,
    sub: [
      { en: "Propositional inference", zh: "命题推理" },
      { en: "Quantifier reasoning", zh: "量词推理" },
      { en: "Counter-example construction", zh: "反例构造" },
    ],
    signals: [
      { en: "Validity vs. soundness separation", zh: "区分有效性与可靠性" },
      { en: "Detection of fallacies", zh: "谬误检出" },
    ],
    training: [
      { en: "Symbolic puzzles (knights & knaves)", zh: "符号谜题（骑士与无赖）" },
      { en: "Translation: natural ↔ formal", zh: "自然语言 ↔ 形式语言互译" },
    ],
  },
  {
    id: "abstraction",
    label: { en: "Abstraction", zh: "抽象" },
    short: { en: "Compressing instances into structure.", zh: "将实例压缩为结构。" },
    long: {
      en: "The act of dropping irrelevant detail to expose the underlying form. Strong abstraction lets you transfer a solution from one domain to another; weak abstraction keeps you trapped in surface features.",
      zh: "舍弃无关细节，暴露底层形式的能力。良好抽象能让方案在不同领域间迁移；薄弱抽象会困于表面特征。",
    },
    x: -0.85, y: -0.45,
    sub: [
      { en: "Schema extraction", zh: "图式抽取" },
      { en: "Analogy mapping", zh: "类比映射" },
      { en: "Variable identification", zh: "变量识别" },
    ],
    signals: [
      { en: "Cross-domain transfer", zh: "跨领域迁移" },
      { en: "Naming the right invariants", zh: "命名正确的不变量" },
    ],
    training: [
      { en: "Two-domain analogy drills", zh: "双领域类比练习" },
      { en: "Strip-the-noise problem rewriting", zh: "剥离噪声重写题目" },
    ],
  },
  {
    id: "memory",
    label: { en: "Memory", zh: "记忆" },
    short: { en: "Encoding, holding, retrieving structured information.", zh: "对结构化信息的编码、保持与提取。" },
    long: {
      en: "Working memory bounds how many things you can hold simultaneously; long-term memory shapes what you can recognise. Most reasoning failures at the limit are memory-load failures, not logic failures.",
      zh: "工作记忆决定同时能持有的对象数；长期记忆决定你能识别的内容。极限处的多数推理失误源于记忆负荷而非逻辑。",
    },
    x: -0.55, y: 0.6,
    sub: [
      { en: "Working-memory span", zh: "工作记忆广度" },
      { en: "Chunking", zh: "组块化" },
      { en: "Spaced retrieval", zh: "间隔提取" },
    ],
    signals: [
      { en: "Items-in-mind capacity", zh: "在线持有项数" },
      { en: "Retrieval latency", zh: "提取延迟" },
    ],
    training: [
      { en: "Dual-N-back style tasks", zh: "双 N-Back 类任务" },
      { en: "Method of loci", zh: "记忆宫殿法" },
    ],
  },
  {
    id: "attention",
    label: { en: "Attention", zh: "注意力" },
    short: { en: "Selecting and sustaining cognitive focus.", zh: "选择并维持认知聚焦。" },
    long: {
      en: "Attention is the budget you spend on a problem; it filters what enters working memory. Distraction and premature closure are attention failures, not motivation failures.",
      zh: "注意力是花在问题上的预算，决定哪些信息进入工作记忆。分心与过早收敛属于注意力失败，而非动机问题。",
    },
    x: 0.55, y: 0.6,
    sub: [
      { en: "Selective filtering", zh: "选择性过滤" },
      { en: "Sustained focus", zh: "持续专注" },
      { en: "Switching cost", zh: "切换成本" },
    ],
    signals: [
      { en: "Stroop-type interference", zh: "Stroop 类干扰" },
      { en: "Distractor resistance", zh: "干扰抵抗" },
    ],
    training: [
      { en: "Single-task focus blocks", zh: "单任务专注块" },
      { en: "Open-monitoring meditation", zh: "开放监控式冥想" },
    ],
  },
  {
    id: "creativity",
    label: { en: "Creativity", zh: "创造性" },
    short: { en: "Generating useful, non-obvious combinations.", zh: "生成有用且非显然的组合。" },
    long: {
      en: "Less about novelty per se than about the size and quality of your search space. High creativity = wide divergent search, then strict convergent pruning. It is trainable through deliberate combinatorial play.",
      zh: "本质不是新奇本身，而是搜索空间的广度与质量。高创造力 = 广发散搜索 + 严格收敛筛选。可通过刻意的组合性练习训练。",
    },
    x: 0.85, y: -0.45,
    sub: [
      { en: "Divergent generation", zh: "发散生成" },
      { en: "Constraint inversion", zh: "约束反转" },
      { en: "Conceptual blending", zh: "概念融合" },
    ],
    signals: [
      { en: "Idea fluency", zh: "想法流畅性" },
      { en: "Distance from prior art", zh: "与既有方案的距离" },
    ],
    training: [
      { en: "SCAMPER-style transforms", zh: "SCAMPER 类变换" },
      { en: "Forced-analogy exercises", zh: "强制类比练习" },
    ],
  },
  {
    id: "probabilistic_reasoning",
    label: { en: "Probabilistic Reasoning", zh: "概率推理" },
    short: { en: "Updating beliefs in proportion to evidence.", zh: "按证据强度更新信念。" },
    long: {
      en: "Bayesian competence: knowing your prior, updating it correctly given likelihoods, and resisting base-rate neglect. Most miscalibrated beliefs in adults are not from missing data — they are from misweighted data.",
      zh: "贝叶斯能力：清楚先验、按似然正确更新、抵抗基础率忽视。成年人多数失调信念不是缺数据，而是数据权重错。",
    },
    x: 0.0, y: 0.95,
    sub: [
      { en: "Prior elicitation", zh: "先验设定" },
      { en: "Likelihood estimation", zh: "似然估计" },
      { en: "Calibration", zh: "校准" },
    ],
    signals: [
      { en: "Brier score", zh: "Brier 分数" },
      { en: "Base-rate adherence", zh: "对基础率的遵循" },
    ],
    training: [
      { en: "Daily forecast journaling", zh: "每日预测日记" },
      { en: "Bayes-box drills", zh: "贝叶斯方框练习" },
    ],
  },
  {
    id: "bias_awareness",
    label: { en: "Bias Awareness", zh: "偏见识别" },
    short: { en: "Naming and inspecting your own shortcuts.", zh: "命名并审视自己的认知捷径。" },
    long: {
      en: "Bias is structural, not moral — it is the shape of cheap inference. The trainable skill is meta-monitoring: noticing the trigger conditions of a bias before its conclusion has set.",
      zh: "偏见是结构性的，不是道德问题——它是廉价推断的形状。可训练的是元监控：在结论形成前察觉偏见触发条件。",
    },
    x: 0.85, y: 0.45,
    sub: [
      { en: "Trigger-spotting", zh: "触发识别" },
      { en: "Counterfactual consideration", zh: "反事实考量" },
      { en: "Reference-class reasoning", zh: "参照类推理" },
    ],
    signals: [
      { en: "Spontaneous consider-the-opposite", zh: "自发考虑反面" },
      { en: "Calibration on confidence", zh: "信心校准" },
    ],
    training: [
      { en: "Pre-mortem prompts", zh: "事前剖析" },
      { en: "Steel-man rewriting", zh: "强论点改写" },
    ],
  },
  {
    id: "systems_thinking",
    label: { en: "Systems Thinking", zh: "系统思考" },
    short: { en: "Reasoning about feedback, delays, and stocks.", zh: "对反馈、延迟与存量进行推理。" },
    long: {
      en: "Most real problems are loops, not chains. Systems thinking is the discipline of mapping stocks, flows, and feedback before predicting behavior — and resisting the urge to localise blame.",
      zh: "现实问题多为闭环而非链式。系统思考要求先绘制存量、流量与反馈，再预测行为；抑制把责任局部化的冲动。",
    },
    x: -0.85, y: 0.45,
    sub: [
      { en: "Causal-loop diagrams", zh: "因果回路图" },
      { en: "Stock-and-flow modeling", zh: "存量-流量建模" },
      { en: "Delay reasoning", zh: "延迟推理" },
    ],
    signals: [
      { en: "Detection of unintended consequences", zh: "察觉意料之外后果" },
      { en: "Avoidance of single-cause stories", zh: "避免单因叙事" },
    ],
    training: [
      { en: "Loop-mapping exercises", zh: "回路绘制练习" },
      { en: "Beer-game style simulations", zh: "啤酒分销博弈式模拟" },
    ],
  },
];

export const EDGES: Edge[] = [
  { a: "logic", b: "abstraction", kind: "supports" },
  { a: "logic", b: "probabilistic_reasoning", kind: "constrains" },
  { a: "abstraction", b: "systems_thinking", kind: "supports" },
  { a: "abstraction", b: "creativity", kind: "amplifies" },
  { a: "memory", b: "attention", kind: "supports" },
  { a: "memory", b: "logic", kind: "supports" },
  { a: "attention", b: "logic", kind: "constrains" },
  { a: "creativity", b: "abstraction", kind: "amplifies" },
  { a: "probabilistic_reasoning", b: "bias_awareness", kind: "amplifies" },
  { a: "bias_awareness", b: "logic", kind: "supports" },
  { a: "systems_thinking", b: "probabilistic_reasoning", kind: "supports" },
  { a: "systems_thinking", b: "bias_awareness", kind: "supports" },
  { a: "attention", b: "creativity", kind: "constrains" },
];
