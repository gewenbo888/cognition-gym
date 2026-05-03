import type { Bilingual } from "@/i18n/dict";

export type Expert = {
  id: string;
  name: Bilingual;
  domain: Bilingual;
  era: string;
  signature: Bilingual;
  patterns: { name: Bilingual; body: Bilingual }[];
  example: { prompt: Bilingual; chain: Bilingual[] };
  defense: Bilingual;
};

export const EXPERTS: Expert[] = [
  {
    id: "feynman",
    name: { en: "Richard Feynman", zh: "理查德·费曼" },
    domain: { en: "Physics · explanation", zh: "物理 · 解释" },
    era: "1918–1988",
    signature: {
      en: "Reduce a problem to a concrete picture you can manipulate, then ask what would change if a single number were perturbed.",
      zh: "把问题归约到一个可操作的具体图像，再问：「若某一数值被扰动，会发生什么？」",
    },
    patterns: [
      { name: { en: "Replace abstraction with mechanism", zh: "用机制替代抽象" },
        body: { en: "Refuse to keep reasoning at the verbal level. Insist on a picture, a count, a concrete object the variable refers to.",
                zh: "拒绝停留在言语层面。坚持用图像、计数、具体对象来表示每个变量。" } },
      { name: { en: "Sensitivity perturbation", zh: "敏感性扰动" },
        body: { en: "Mentally vary one parameter and ask which way the answer moves. If you cannot say, you do not understand the model.",
                zh: "在心中扰动一个参数，问答案往哪个方向变。若答不出，则你不真正理解此模型。" } },
      { name: { en: "Different-words rederivation", zh: "换语再推导" },
        body: { en: "Rephrase the conclusion in different words and re-derive. If the proof breaks under the rephrasing, you only had a verbal pattern.",
                zh: "用不同措辞复述结论并重新推导。若新表述下推不下去，原先掌握的只是言语模式。" } },
    ],
    example: {
      prompt: { en: "Why is the sky blue?", zh: "天为何是蓝色？" },
      chain: [
        { en: "Light from the sun is a mix of frequencies.", zh: "阳光是多频率混合。" },
        { en: "Air molecules scatter light, with intensity proportional to frequency⁴.", zh: "空气分子散射光，强度与频率四次方成正比。" },
        { en: "Blue is higher frequency than red, so it scatters far more.", zh: "蓝光频率高于红光，故散射强得多。" },
        { en: "Looking away from the sun, you see scattered = predominantly blue.", zh: "从非太阳方向看，所见即散射光，以蓝为主。" },
        { en: "Sensitivity check: at sunset, light path through air is longer → more blue scattered out → red survives → red sky. Consistent.",
          zh: "敏感性检验：日落时光程更长 → 更多蓝光被散射出去 → 红光残存 → 天空发红。一致。" },
      ],
    },
    defense: { en: "If your model breaks under sensitivity perturbation, you have a slogan, not a model.", zh: "若模型在扰动下崩溃，那就只是口号，不是模型。" },
  },
  {
    id: "polya",
    name: { en: "George Pólya", zh: "波利亚 (Pólya)" },
    domain: { en: "Mathematics · problem-solving", zh: "数学 · 解题" },
    era: "1887–1985",
    signature: {
      en: "When stuck, transform the problem until it resembles one you can solve, then transform the answer back.",
      zh: "卡住时，将问题变形为你能解的形式，再把解还原。",
    },
    patterns: [
      { name: { en: "Have you seen a related problem?", zh: "你是否见过相关问题？" },
        body: { en: "The pattern-bank is the engine. Catalogue the structural neighbours of the current problem before attacking it.",
                zh: "模式库就是动力。先把当前问题的结构性邻居列出来，再下手。" } },
      { name: { en: "Specialise then generalise", zh: "先特殊化，再一般化" },
        body: { en: "Solve a tiny case (n=1, n=2). The mechanism that makes the small case work usually generalises.",
                zh: "先解最小情形（n=1, n=2）。让小情形成立的机制通常可推广。" } },
      { name: { en: "Work backwards", zh: "倒推法" },
        body: { en: "Start from the goal and ask what would suffice to produce it. Iterate until you meet the givens.",
                zh: "从目标出发，问「什么足以推出它」，迭代直至与已知衔接。" } },
    ],
    example: {
      prompt: { en: "Sum of 1 + 2 + ... + n in closed form?", zh: "1 + 2 + … + n 的闭式？" },
      chain: [
        { en: "Try n = 4: 1+2+3+4 = 10.", zh: "试 n=4：1+2+3+4 = 10。" },
        { en: "Pair extremes: (1,4)+(2,3) = 5+5 = 2 pairs of (n+1).", zh: "首尾配对：(1,4)+(2,3) = 5+5 = 2 对 (n+1)。" },
        { en: "Generalise: n/2 pairs of value (n+1), so sum = n(n+1)/2.", zh: "推广：共 n/2 对，每对 n+1，故和 = n(n+1)/2。" },
        { en: "Verify n=4: 4·5/2 = 10. ✓", zh: "验证 n=4：4·5/2 = 10。✓" },
      ],
    },
    defense: { en: "Plan, execute, look back. Skipping any of the three is the most common failure mode.", zh: "计划—执行—回顾。跳过任一步是最常见的失败模式。" },
  },
  {
    id: "darwin",
    name: { en: "Charles Darwin", zh: "达尔文" },
    domain: { en: "Biology · long-horizon synthesis", zh: "生物 · 长周期综合" },
    era: "1809–1882",
    signature: {
      en: "Collect anomalies for years, write down disconfirming evidence first, and only commit to a theory once an alternative cannot be constructed.",
      zh: "多年收集异常现象，首先记录反例，待无法构造替代解释方才托付理论。",
    },
    patterns: [
      { name: { en: "Disconfirming-evidence first", zh: "反例优先" },
        body: { en: "Maintain a notebook in which contradicting facts are recorded *before* supporting ones, because supporting facts are easier to remember and over-weight.",
                zh: "维护笔记本，反例先于正例记录——正例易记忆且易被高估。" } },
      { name: { en: "Patience over publication", zh: "耐心高于发表" },
        body: { en: "Allow theories to age. Many compelling theories of year one are dead by year five. The asymmetry between speed and truth is large.",
                zh: "让理论沉淀。第一年看似强的理论，五年后多已死亡。速度与真理之间存在巨大不对称。" } },
      { name: { en: "Reference-class accumulation", zh: "参照类累积" },
        body: { en: "Compare your case to the largest possible class of similar cases before claiming uniqueness.",
                zh: "在主张独特性之前，将案例与尽可能大的同类集对比。" } },
    ],
    example: {
      prompt: { en: "How would you formulate a theory of speciation?", zh: "如何形成物种形成理论？" },
      chain: [
        { en: "Catalogue variation within and between populations across many species.", zh: "在多物种内部与之间编目变异。" },
        { en: "Collect anomalies: vestigial organs, biogeographic distributions, fossils.", zh: "收集异常：退化器官、生物地理分布、化石。" },
        { en: "List candidate mechanisms; for each, ask what evidence would falsify it.", zh: "列出候选机制；对每一个，问什么证据可证伪。" },
        { en: "Hold the strongest candidate (heritable variation + differential reproduction).", zh: "保留最强候选（可遗传变异 + 差异性繁殖）。" },
        { en: "Wait two decades to publish; check that the disconfirming-evidence notebook is empty enough.", zh: "等候两十年再发表；确认反例笔记已足够空。" },
      ],
    },
    defense: { en: "If you cannot list three things that would change your mind, you do not have a theory — you have a position.", zh: "若说不出三件能让你改观的事，那不是理论，是立场。" },
  },
  {
    id: "vonneumann",
    name: { en: "John von Neumann", zh: "冯·诺依曼" },
    domain: { en: "Mathematics · computation · strategy", zh: "数学 · 计算 · 策略" },
    era: "1903–1957",
    signature: {
      en: "Convert any vague problem into a precise game-theoretic or computational object — and then solve the object.",
      zh: "把任何模糊问题转化为精确的博弈论或计算对象，然后解这个对象。",
    },
    patterns: [
      { name: { en: "Formalise before philosophising", zh: "先形式化，后哲学化" },
        body: { en: "Stop arguing about meaning. Specify state, actions, and payoffs. Disagreements then become disagreements about parameters.",
                zh: "停止纠缠语义。先界定状态、行动、收益。分歧由此降为参数分歧。" } },
      { name: { en: "Adversarial worst-case", zh: "对抗性最坏情形" },
        body: { en: "Imagine the most adversarial environment that is still possible. Design under that, not under the average case.",
                zh: "设想仍可能出现的最对抗环境，并据此设计——不是按平均情形。" } },
      { name: { en: "Interchange representations", zh: "替换表示" },
        body: { en: "If a problem is hard in one representation, switch (matrix ↔ graph ↔ probability distribution). Hardness is often coordinate-dependent.",
                zh: "若一种表示下问题难，切换（矩阵↔图↔概率分布）。「难」常依赖坐标。" } },
    ],
    example: {
      prompt: { en: "Two competitors set prices simultaneously. What is rational?", zh: "两竞争者同时定价。何为理性？" },
      chain: [
        { en: "Define players, action sets (price ranges), payoffs (profit functions).", zh: "定义参与者、动作集（价格区间）、收益（利润函数）。" },
        { en: "Compute reaction functions: best price given the other's price.", zh: "计算反应函数：给定对手价格的最优价。" },
        { en: "Find fixed point — the Nash equilibrium.", zh: "求不动点——纳什均衡。" },
        { en: "Sanity check: does deviating gain anyone? If yes, you mis-specified payoffs.", zh: "稳健性检查：偏离是否有利？若有，则收益设错了。" },
      ],
    },
    defense: { en: "Beware of arguments where everyone is conveniently wise; check the worst-case adversary first.", zh: "对「人人都恰好明智」的论证保持警惕；先检验最坏对手。" },
  },
  {
    id: "tufte",
    name: { en: "Edward Tufte", zh: "爱德华·塔夫特" },
    domain: { en: "Information design", zh: "信息设计" },
    era: "1942–",
    signature: {
      en: "Maximise data-ink ratio. Most cognitive failures in analysis are presentation failures dressed up as reasoning failures.",
      zh: "最大化数据-墨水比。多数分析中的认知失败，是被打扮成推理失败的呈现失败。",
    },
    patterns: [
      { name: { en: "Strip non-data ink", zh: "剥除非数据墨水" },
        body: { en: "Every gridline, label, and decoration that does not encode data steals attention from what does.",
                zh: "每一条不编码数据的网格线、标签、装饰，都在窃取对真正信息的注意力。" } },
      { name: { en: "Small multiples", zh: "小多重图" },
        body: { en: "Repeat the same chart with one variable changed. The eye computes differences cheaply across panels.",
                zh: "在多个面板中重复同一图表，仅变化一个变量。眼睛在面板之间廉价地计算差异。" } },
      { name: { en: "Show comparisons, not single numbers", zh: "展示对比，而非孤立数字" },
        body: { en: "A single number triggers anchoring; a comparison triggers reasoning. Always ship the contrast.",
                zh: "单个数字诱发锚定；对比诱发推理。永远发布对比。" } },
    ],
    example: {
      prompt: { en: "How to present a dashboard?", zh: "如何呈现仪表盘？" },
      chain: [
        { en: "List the questions a viewer must answer in 3 seconds.", zh: "列出观看者须在 3 秒内回答的问题。" },
        { en: "For each, choose a chart that encodes the answer geometrically.", zh: "为每个问题选择能在几何上编码答案的图表。" },
        { en: "Strip every pixel not contributing to those answers.", zh: "剥除每一个不贡献于上述答案的像素。" },
        { en: "Replace standalone numbers with sparkline-style comparisons.", zh: "用 sparkline 式对比替代孤立数字。" },
      ],
    },
    defense: { en: "If the chart needs explanation, the chart is the problem.", zh: "若图表需要解释，那图表本身就是问题。" },
  },
];
