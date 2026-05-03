import type { Bilingual } from "@/i18n/dict";

export type BiasExperiment = {
  id: string;
  name: Bilingual;
  setup: Bilingual;
  options: Bilingual[];
  // Index of the answer most people pick under the bias (the "trap")
  trap: number;
  // The actually rational / correct answer
  rational: number;
  pre: Bilingual;       // text shown before answering (frame)
  reveal_title: Bilingual;
  mechanism: Bilingual; // the reveal explanation
  defense: Bilingual;   // how to defend against it
  family: Bilingual;    // bias family name (Kahneman/Tversky/etc.)
};

export const BIASES: BiasExperiment[] = [
  {
    id: "framing-asian-disease",
    name: { en: "The Asian Disease (framing effect)", zh: "亚洲疾病问题（框架效应）" },
    family: { en: "Prospect theory · Kahneman & Tversky 1981", zh: "前景理论 · Kahneman & Tversky 1981" },
    pre: {
      en: "A disease is expected to kill 600 people. Two programs have been proposed.",
      zh: "一种疾病预计将致 600 人死亡。提出两种方案。",
    },
    setup: {
      en: "If Program A is adopted, 200 people will be saved. If Program B is adopted, there is a 1/3 probability that 600 will be saved and 2/3 that none will be saved. Which do you choose?",
      zh: "若采取方案 A：200 人将被救。若采取方案 B：有 1/3 概率救活全部 600 人，2/3 概率无人获救。你选哪一个？",
    },
    options: [
      { en: "Program A — 200 saved (sure)", zh: "方案 A — 确定救 200 人" },
      { en: "Program B — 1/3 chance of saving all", zh: "方案 B — 1/3 概率救全部" },
    ],
    trap: 0,
    rational: 0,
    reveal_title: { en: "Same expected value, different frame", zh: "期望值相同，框架不同" },
    mechanism: {
      en: "Both options have identical expected value (200 lives). Yet when re-framed as losses — '400 will die' vs. '2/3 chance 600 die' — most subjects flip to the risky option. Identical math, opposite preference. The frame is doing the work; you are not.",
      zh: "两方案期望值完全相同（200 人）。但若重述为损失——「400 人死亡」对「2/3 概率 600 人死亡」——多数人转向风险选项。数学不变，偏好相反。是框架在决策，不是你。",
    },
    defense: {
      en: "Always re-state the problem in the opposite frame and check whether your preference holds. If it doesn't, you were framed.",
      zh: "始终用对立框架重述问题并复查偏好是否一致。若改变，则你被框架左右了。",
    },
  },
  {
    id: "anchoring-population",
    name: { en: "Anchoring", zh: "锚定效应" },
    family: { en: "Tversky & Kahneman 1974", zh: "Tversky & Kahneman 1974" },
    pre: {
      en: "First: is the population of Mongolia greater or less than 50 million?",
      zh: "先回答：蒙古人口大于还是小于 5000 万？",
    },
    setup: {
      en: "Now estimate Mongolia's population.",
      zh: "现在估计蒙古的人口。",
    },
    options: [
      { en: "≈ 3 million", zh: "≈ 300 万" },
      { en: "≈ 8 million", zh: "≈ 800 万" },
      { en: "≈ 20 million", zh: "≈ 2000 万" },
      { en: "≈ 35 million", zh: "≈ 3500 万" },
    ],
    trap: 3,
    rational: 0,
    reveal_title: { en: "The anchor was irrelevant", zh: "锚是无关数字" },
    mechanism: {
      en: "Mongolia's population is ~3.4 million. The 50-million number was arbitrary, but it pulls estimates upward — even when subjects know it is irrelevant. Anchoring is a property of the question, not your knowledge.",
      zh: "蒙古实际人口约 340 万。5000 万这一数字与事实无关，但仍把估计上拉——即便受试者明知其无关。锚定是题目本身的性质，与你的知识无关。",
    },
    defense: {
      en: "Generate your own estimate before reading any number, including those in the prompt itself.",
      zh: "在读到任何数字之前——包括题目里的数字——先独立写下自己的估计。",
    },
  },
  {
    id: "confirmation-2-4-6",
    name: { en: "Confirmation bias (Wason 2-4-6)", zh: "确认偏误（Wason 2-4-6）" },
    family: { en: "Wason 1960", zh: "Wason 1960" },
    pre: {
      en: "I have a rule that generates triples of numbers. The triple (2, 4, 6) follows it. To test the rule, which of these would you propose?",
      zh: "我有一条生成数字三元组的规则，(2, 4, 6) 满足该规则。为检验规则，你会提出下列哪一组？",
    },
    setup: {
      en: "Pick the triple you would test next:",
      zh: "选你接下来要检验的三元组：",
    },
    options: [
      { en: "(8, 10, 12)", zh: "(8, 10, 12)" },
      { en: "(10, 20, 30)", zh: "(10, 20, 30)" },
      { en: "(1, 2, 3)", zh: "(1, 2, 3)" },
      { en: "(5, 4, 3)", zh: "(5, 4, 3)" },
    ],
    trap: 0,
    rational: 3,
    reveal_title: { en: "You should try to falsify, not confirm", zh: "应当尝试证伪，而非确认" },
    mechanism: {
      en: "The rule is simply 'any ascending triple'. Most people offer triples that confirm their guess (even-spaced ascending). The triple (5,4,3) is the most informative because it tries to break the hypothesis. Confirmation-seeking strategies converge slowly to the truth — sometimes never.",
      zh: "规则其实只是「任何递增三元组」。多数人选择支持其猜测的三元组（等间隔递增）。(5,4,3) 信息量最大，因为它试图证伪假设。寻求确认的策略收敛缓慢，有时永不收敛。",
    },
    defense: {
      en: "When testing a hypothesis, ask: 'what would I see if I were wrong?' — and design that test first.",
      zh: "检验假设时先问：「若我错了会看到什么？」——并先做那个检验。",
    },
  },
  {
    id: "overconfidence-trivia",
    name: { en: "Overconfidence", zh: "过度自信" },
    family: { en: "Calibration · Lichtenstein et al.", zh: "校准 · Lichtenstein 等" },
    pre: {
      en: "How confident are you, on average, in your factual estimates?",
      zh: "你对自己日常事实估计的平均信心是多少？",
    },
    setup: {
      en: "Imagine giving 90% confidence intervals for 10 questions like 'mass of the Sun in kg'. How many of your intervals will actually contain the true answer?",
      zh: "设想为 10 个事实题（如「太阳质量」）给出 90% 置信区间，你预期有多少区间真的包含正确值？",
    },
    options: [
      { en: "9 of 10", zh: "10 题中 9 题" },
      { en: "8 of 10", zh: "10 题中 8 题" },
      { en: "5 of 10", zh: "10 题中 5 题" },
      { en: "3 of 10", zh: "10 题中 3 题" },
    ],
    trap: 0,
    rational: 2,
    reveal_title: { en: "Calibration vs. confidence", zh: "校准与信心的差距" },
    mechanism: {
      en: "By the math of 90% intervals you should hit ≈ 9 / 10. In experiments, untrained subjects hit 4–5. People give intervals far too narrow because narrowness feels like knowledge. Confidence is not calibration.",
      zh: "按 90% 区间的定义你应命中约 9/10。但实验中未经训练者只命中 4–5。人们给出的区间过窄，因为「窄」感觉像「懂」。信心 ≠ 校准。",
    },
    defense: {
      en: "Widen your intervals until they feel embarrassingly wide. That is approximately right.",
      zh: "把区间扩到「显得有点丢脸地宽」为止——那大约才是 90%。",
    },
  },
  {
    id: "availability-causes",
    name: { en: "Availability heuristic", zh: "可得性启发" },
    family: { en: "Tversky & Kahneman 1973", zh: "Tversky & Kahneman 1973" },
    pre: {
      en: "Which kills more people per year worldwide?",
      zh: "全球每年哪一项致死人数更多？",
    },
    setup: {
      en: "Pick the larger cause of death:",
      zh: "选致死人数更多的一项：",
    },
    options: [
      { en: "Shark attacks", zh: "鲨鱼袭击" },
      { en: "Falling coconuts", zh: "椰子坠落" },
      { en: "Cows", zh: "奶牛" },
      { en: "All of these are dwarfed by something boring", zh: "以上都远不如某项无趣的死因" },
    ],
    trap: 0,
    rational: 3,
    reveal_title: { en: "Vividness ≠ frequency", zh: "鲜明 ≠ 高频" },
    mechanism: {
      en: "Cardiovascular disease and traffic accidents kill orders of magnitude more people than any of these. The mental image of a shark attack is vivid and easy to recall, so the brain inflates its rate. Availability inflates whatever is recent, vivid, or televised.",
      zh: "心血管疾病与交通事故致死人数比上述任何一项高出数个数量级。鲨鱼袭击的画面鲜明易回忆，大脑因此放大其频率。可得性会放大近期、鲜明、被报道之物。",
    },
    defense: {
      en: "When estimating frequencies, look up the base rate. Do not trust your gut.",
      zh: "估计频率时查基础率，不要依赖直觉。",
    },
  },
  {
    id: "base-rate-cab",
    name: { en: "Base-rate neglect (taxi-cab)", zh: "基础率忽视（出租车问题）" },
    family: { en: "Tversky & Kahneman 1980", zh: "Tversky & Kahneman 1980" },
    pre: {
      en: "85% of cabs in a city are Green, 15% are Blue. A witness identifies a Blue cab in a hit-and-run. The witness is 80% reliable.",
      zh: "城市出租车 85% 绿色，15% 蓝色。一起肇事逃逸案中，目击者称为蓝车。目击者识别准确率 80%。",
    },
    setup: {
      en: "What is the probability the cab really was Blue?",
      zh: "肇事车真的是蓝色的概率约为？",
    },
    options: [
      { en: "≈ 80%", zh: "≈ 80%" },
      { en: "≈ 60%", zh: "≈ 60%" },
      { en: "≈ 41%", zh: "≈ 41%" },
      { en: "≈ 15%", zh: "≈ 15%" },
    ],
    trap: 0,
    rational: 2,
    reveal_title: { en: "The base rate did the work", zh: "起决定作用的是基础率" },
    mechanism: {
      en: "P(Blue|witness) = (0.15·0.80) / (0.15·0.80 + 0.85·0.20) = 0.12 / 0.29 ≈ 0.41. Even an 80% reliable witness, against a 15% base rate, leaves you below 50%. People typically anchor on the witness reliability and ignore the prior.",
      zh: "P(蓝|目击) = (0.15·0.80) / (0.15·0.80 + 0.85·0.20) = 0.12 / 0.29 ≈ 0.41。即便目击者 80% 可靠，面对 15% 的基础率，结果仍低于 50%。人们通常锚定目击可靠性而忽视先验。",
    },
    defense: {
      en: "Always restate problems in absolute counts (e.g., 'out of 1000 cabs…') rather than percentages.",
      zh: "始终用绝对计数重述问题（例如「在 1000 辆车中…」），不要只用百分比。",
    },
  },
];
