"use client";
import { useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { useCognitive } from "@/state/CognitiveStateProvider";

// ── Score badge ───────────────────────────────────────────────────────────────
function ScoreBadge({ score, lang }: { score: number; lang: "en" | "zh" }) {
  const pct = Math.round(score * 100);
  const color = score >= 0.75 ? "var(--good)" : score >= 0.5 ? "var(--accent)" : "var(--bad)";
  return (
    <div className="inline-flex items-center gap-2 border border-[var(--line)] px-3 py-1.5">
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">
        {lang === "zh" ? "去偏得分" : "Debiasing Score"}
      </span>
      <span className="font-mono text-[20px] font-medium" style={{ color }}>{pct}%</span>
    </div>
  );
}

// ── Progress bar ──────────────────────────────────────────────────────────────
function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <div className="w-full h-1 bg-[var(--line)] rounded-full">
      <div
        className="h-1 bg-[var(--accent)] rounded-full transition-all duration-300"
        style={{ width: `${(step / total) * 100}%` }}
      />
    </div>
  );
}

// ── Session 1: Anchoring → Reference Class Forecasting ───────────────────────
function Session1({ onDone }: { onDone: (score: number) => void }) {
  const { lang } = useLang();
  const [step, setStep] = useState(0);
  const [anchoredEst, setAnchoredEst] = useState("");
  const [refClass, setRefClass] = useState("");
  const [baseRate, setBaseRate] = useState("");
  const [adjustment, setAdjustment] = useState("");
  const [calibrated, setCalibrated] = useState("");

  const anchor = lang === "zh" ? "2%（刚刚看到的数字）" : "2% (the number you just saw)";
  const question = lang === "zh"
    ? "一位随机成年人在未来5年内创业成功的概率是多少？"
    : "What is the probability that a random adult will successfully start a business in the next 5 years?";

  function score(): number {
    let s = 0;
    if (refClass.length > 20) s += 0.3;
    if (baseRate.length > 5) s += 0.2;
    if (adjustment.length > 15) s += 0.2;
    const anchor_n = parseFloat(anchoredEst);
    const calib_n = parseFloat(calibrated);
    if (!isNaN(anchor_n) && !isNaN(calib_n) && Math.abs(calib_n - anchor_n) > 1) s += 0.3;
    return Math.min(1, s);
  }

  const steps = [
    // step 0: anchoring trap
    <div key={0} className="space-y-5">
      <div className="border border-dashed border-[var(--line)] p-4 text-[13px] text-[var(--ink-soft)] italic font-serif">
        {lang === "zh"
          ? `注意：最近有文章称，仅 ${anchor} 的创业者在5年内取得成功。`
          : `Note: A recent article claimed only ${anchor} of entrepreneurs succeed within 5 years.`}
      </div>
      <p className="text-[15px]">{question}</p>
      <p className="text-[13px] text-[var(--ink-soft)]">
        {lang === "zh" ? "写下你的初始估计（百分比）：" : "Write your initial estimate (percentage):"}
      </p>
      <input
        type="text"
        value={anchoredEst}
        onChange={e => setAnchoredEst(e.target.value)}
        className="border border-[var(--line)] bg-transparent px-3 py-2 font-mono text-[16px] w-32 focus:outline-none focus:border-[var(--accent)]"
        placeholder="%"
      />
      <div>
        <button className="btn btn-primary" disabled={!anchoredEst} onClick={() => setStep(1)}>
          {lang === "zh" ? "继续" : "Continue"} →
        </button>
      </div>
    </div>,

    // step 1: identify reference class
    <div key={1} className="space-y-5">
      <div className="k">{lang === "zh" ? "第一步：确定参照类" : "Step 1: Identify the Reference Class"}</div>
      <p className="text-[14px] text-[var(--ink-soft)]">
        {lang === "zh"
          ? "忘掉那个锚定数字。该问题真正对应的「参照类」是什么？（如：所有注册企业、独立自雇者、风险融资的初创公司……）"
          : "Forget the anchor. What is the actual reference class for this question? (e.g. all registered businesses, self-employed, VC-backed startups…)"}
      </p>
      <textarea
        value={refClass}
        onChange={e => setRefClass(e.target.value)}
        rows={3}
        className="w-full border border-[var(--line)] bg-transparent px-3 py-2 text-[14px] focus:outline-none focus:border-[var(--accent)] resize-none"
        placeholder={lang === "zh" ? "写下你选择的参照类……" : "Describe your reference class…"}
      />
      <div>
        <button className="btn btn-primary" disabled={refClass.length < 10} onClick={() => setStep(2)}>
          {lang === "zh" ? "继续" : "Continue"} →
        </button>
      </div>
    </div>,

    // step 2: base rate
    <div key={2} className="space-y-5">
      <div className="k">{lang === "zh" ? "第二步：基础率是多少？" : "Step 2: What is the Base Rate?"}</div>
      <p className="text-[14px] text-[var(--ink-soft)]">
        {lang === "zh"
          ? "基于你选定的参照类，该事件的典型基础率是多少？（可以是范围或粗略估计）"
          : "Based on your reference class, what is the typical base rate for this outcome? (Range or rough estimate is fine)"}
      </p>
      <input
        type="text"
        value={baseRate}
        onChange={e => setBaseRate(e.target.value)}
        className="border border-[var(--line)] bg-transparent px-3 py-2 font-mono text-[14px] w-48 focus:outline-none focus:border-[var(--accent)]"
        placeholder={lang === "zh" ? "例如：10–20%" : "e.g. 10–20%"}
      />
      <div>
        <button className="btn btn-primary" disabled={baseRate.length < 2} onClick={() => setStep(3)}>
          {lang === "zh" ? "继续" : "Continue"} →
        </button>
      </div>
    </div>,

    // step 3: adjustment
    <div key={3} className="space-y-5">
      <div className="k">{lang === "zh" ? "第三步：特殊因素调整" : "Step 3: Adjust for Specific Factors"}</div>
      <p className="text-[14px] text-[var(--ink-soft)]">
        {lang === "zh"
          ? "哪些特殊因素会让这道题的答案偏离基础率？（如：问的是\u201c随机成年人\u201d，包含大量从未尝试者）"
          : "What specific factors push this case away from the base rate? (e.g. 'random adult' includes many who never try)"}
      </p>
      <textarea
        value={adjustment}
        onChange={e => setAdjustment(e.target.value)}
        rows={3}
        className="w-full border border-[var(--line)] bg-transparent px-3 py-2 text-[14px] focus:outline-none focus:border-[var(--accent)] resize-none"
        placeholder={lang === "zh" ? "写下调整因素……" : "List your adjustment factors…"}
      />
      <div>
        <button className="btn btn-primary" disabled={adjustment.length < 10} onClick={() => setStep(4)}>
          {lang === "zh" ? "继续" : "Continue"} →
        </button>
      </div>
    </div>,

    // step 4: calibrated estimate + compare
    <div key={4} className="space-y-5">
      <div className="k">{lang === "zh" ? "最终：校准估计" : "Final: Calibrated Estimate"}</div>
      <p className="text-[14px] text-[var(--ink-soft)]">
        {lang === "zh" ? "综合以上三步，给出你的校准估计（百分比）：" : "Based on all three steps, give your calibrated estimate (percentage):"}
      </p>
      <input
        type="text"
        value={calibrated}
        onChange={e => setCalibrated(e.target.value)}
        className="border border-[var(--line)] bg-transparent px-3 py-2 font-mono text-[16px] w-32 focus:outline-none focus:border-[var(--accent)]"
        placeholder="%"
      />
      {anchoredEst && calibrated && (
        <div className="border border-[var(--line)] p-4 space-y-2 text-[13px]">
          <div className="flex gap-6">
            <span className="text-[var(--ink-dim)]">{lang === "zh" ? "锚定估计" : "Anchored"}: <span className="font-mono text-[var(--warn)]">{anchoredEst}%</span></span>
            <span className="text-[var(--ink-dim)]">{lang === "zh" ? "校准估计" : "Calibrated"}: <span className="font-mono text-[var(--good)]">{calibrated}%</span></span>
          </div>
          <div className="text-[var(--ink-soft)] text-[12px]">
            {lang === "zh"
              ? "参照类预测法通过\u300c忘掉这个案例、先看基础率\u300d来抵抗锚定效应。"
              : "Reference class forecasting resists anchoring by asking 'what's the base rate?' before attending to this specific case."}
          </div>
        </div>
      )}
      <div>
        <button className="btn btn-primary" disabled={!calibrated} onClick={() => onDone(score())}>
          {lang === "zh" ? "完成本节" : "Complete Session"} →
        </button>
      </div>
    </div>,
  ];

  return (
    <div className="space-y-5">
      <ProgressBar step={step} total={steps.length} />
      <div className="fadein" key={step}>{steps[step]}</div>
    </div>
  );
}

// ── Session 2: Confirmation Bias → Steelmanning ──────────────────────────────
function Session2({ onDone }: { onDone: (score: number) => void }) {
  const { lang } = useLang();
  const [step, setStep] = useState(0);
  const [steelman, setSteelman] = useState("");

  const claim = lang === "zh"
    ? "人类智力主要由基因决定，后天教育的作用有限。"
    : "Human intelligence is primarily determined by genetics; the role of education is limited.";

  const checklist = lang === "zh"
    ? [
        "直接回应了核心主张",
        "援引了支持性证据或论据",
        "没有稻草人谬误",
        "引入了新的分析框架",
      ]
    : [
        "Addresses the core claim directly",
        "Uses evidence or supporting arguments",
        "Does not strawman the position",
        "Changes or reframes the analysis",
      ];

  function getChecklistResults() {
    const lower = steelman.toLowerCase();
    return [
      steelman.length > 50,
      lower.includes("stud") || lower.includes("research") || lower.includes("data") || lower.includes("evidence") || lower.includes("研究") || lower.includes("证据") || lower.includes("数据"),
      !lower.includes("stupid") && !lower.includes("wrong") && !lower.includes("just wrong"),
      steelman.length > 100,
    ];
  }

  function score() {
    const results = getChecklistResults();
    return results.filter(Boolean).length / results.length;
  }

  return (
    <div className="space-y-5">
      <ProgressBar step={step} total={2} />
      <div key={step} className="fadein">
        {step === 0 && (
          <div className="space-y-5">
            <div className="k">{lang === "zh" ? "第一步：你可能同意……" : "Step 1: A claim you might agree with…"}</div>
            <div className="border border-dashed border-[var(--line)] p-4 text-[15px] font-serif italic">
              "{claim}"
            </div>
            <p className="text-[14px] text-[var(--ink-soft)]">
              {lang === "zh"
                ? "写下你所能构建的最强反驳论点。不是你个人意见——是对这个观点最有力的挑战。"
                : "Write the STRONGEST counter-argument you can construct. Not your opinion — the most powerful challenge to this claim."}
            </p>
            <textarea
              value={steelman}
              onChange={e => setSteelman(e.target.value)}
              rows={6}
              className="w-full border border-[var(--line)] bg-transparent px-3 py-2 text-[14px] focus:outline-none focus:border-[var(--accent)] resize-none"
              placeholder={lang === "zh" ? "写下最强反驳……" : "Write the strongest counter-argument…"}
            />
            <div className="text-[11px] font-mono text-[var(--ink-dim)]">
              {steelman.length} {lang === "zh" ? "字符（至少50）" : "chars (min 50)"}
            </div>
            <div>
              <button className="btn btn-primary" disabled={steelman.length < 50} onClick={() => setStep(1)}>
                {lang === "zh" ? "评估质量" : "Evaluate Quality"} →
              </button>
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-5">
            <div className="k">{lang === "zh" ? "钢人论质量检查" : "Steelman Quality Checklist"}</div>
            <div className="space-y-2">
              {checklist.map((item, i) => {
                const passed = getChecklistResults()[i];
                return (
                  <div key={i} className={`flex items-start gap-3 p-3 border ${passed ? "border-[var(--good)] bg-[rgba(102,227,161,0.04)]" : "border-[var(--line)]"}`}>
                    <span className={`font-mono text-[14px] mt-0.5 ${passed ? "text-[var(--good)]" : "text-[var(--ink-dim)]"}`}>
                      {passed ? "✓" : "○"}
                    </span>
                    <span className="text-[13px]">{item}</span>
                  </div>
                );
              })}
            </div>
            <ScoreBadge score={score()} lang={lang} />
            <p className="text-[13px] text-[var(--ink-soft)]">
              {lang === "zh"
                ? "钢人论训练确认性偏见的对策：主动构建你最不愿接受的论点。"
                : "Steelmanning counters confirmation bias by forcing you to construct the argument you least want to accept."}
            </p>
            <div>
              <button className="btn btn-primary" onClick={() => onDone(score())}>
                {lang === "zh" ? "完成本节" : "Complete Session"} →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Session 3: Availability → Outside View ───────────────────────────────────
function Session3({ onDone }: { onDone: (score: number) => void }) {
  const { lang } = useLang();
  const [step, setStep] = useState(0);
  const [initial, setInitial] = useState("");
  const [baseRateEst, setBaseRateEst] = useState("");
  const [final, setFinal] = useState("");

  const scenario = lang === "zh"
    ? "你刚刚读到三篇报道，讲述人们在家遭遇入室盗窃的惨痛故事。现在，你所在城市一个普通家庭在一年内遭遇入室盗窃的概率是多少？"
    : "You just read three vivid stories about people experiencing home burglaries. Now: what is the probability that a random household in your city will be burglarised in the next year?";

  function score(): number {
    const i = parseFloat(initial);
    const f = parseFloat(final);
    let s = 0;
    if (baseRateEst.length > 5) s += 0.35;
    if (!isNaN(i) && !isNaN(f) && Math.abs(f - i) > 2) s += 0.35;
    if (final.length > 0) s += 0.3;
    return Math.min(1, s);
  }

  const steps = [
    <div key={0} className="space-y-5">
      <div className="border border-dashed border-[var(--line)] p-4 text-[13px] text-[var(--ink-soft)] italic font-serif">
        {lang === "zh"
          ? "（你刚刚读了三篇关于入室盗窃的生动报道……）"
          : "(You just finished reading three vivid burglary incident reports…)"}
      </div>
      <p className="text-[15px]">{scenario}</p>
      <p className="text-[13px] text-[var(--ink-soft)]">{lang === "zh" ? "写下你的直觉估计（%）：" : "Write your gut estimate (%):"}  </p>
      <input
        type="text"
        value={initial}
        onChange={e => setInitial(e.target.value)}
        className="border border-[var(--line)] bg-transparent px-3 py-2 font-mono text-[16px] w-32 focus:outline-none focus:border-[var(--accent)]"
        placeholder="%"
      />
      <div>
        <button className="btn btn-primary" disabled={!initial} onClick={() => setStep(1)}>
          {lang === "zh" ? "继续" : "Continue"} →
        </button>
      </div>
    </div>,

    <div key={1} className="space-y-5">
      <div className="k">{lang === "zh" ? "外部视角：忘掉这几个故事" : "Outside View: Forget Those Stories"}</div>
      <p className="text-[14px] text-[var(--ink-soft)]">
        {lang === "zh"
          ? "不考虑你刚读的那些案例——从统计角度，城市家庭年均被盗的基础率大约是多少？（实际数据通常在0.3%–2%之间，因城市而异）"
          : "Ignoring those specific cases — what is the statistical base rate for household burglaries per year in a typical city? (Real data is typically 0.3%–2% depending on city)"}
      </p>
      <input
        type="text"
        value={baseRateEst}
        onChange={e => setBaseRateEst(e.target.value)}
        className="border border-[var(--line)] bg-transparent px-3 py-2 font-mono text-[14px] w-48 focus:outline-none focus:border-[var(--accent)]"
        placeholder={lang === "zh" ? "例如：0.5%–1.5%" : "e.g. 0.5%–1.5%"}
      />
      <div>
        <button className="btn btn-primary" disabled={baseRateEst.length < 2} onClick={() => setStep(2)}>
          {lang === "zh" ? "继续" : "Continue"} →
        </button>
      </div>
    </div>,

    <div key={2} className="space-y-5">
      <div className="k">{lang === "zh" ? "校准后的最终估计" : "Calibrated Final Estimate"}</div>
      <p className="text-[14px] text-[var(--ink-soft)]">
        {lang === "zh" ? "结合基础率和具体情境，给出你的最终估计（%）：" : "Combining the base rate with your specific context, give your final estimate (%):"}
      </p>
      <input
        type="text"
        value={final}
        onChange={e => setFinal(e.target.value)}
        className="border border-[var(--line)] bg-transparent px-3 py-2 font-mono text-[16px] w-32 focus:outline-none focus:border-[var(--accent)]"
        placeholder="%"
      />
      {initial && final && (
        <div className="border border-[var(--line)] p-4 space-y-1 text-[13px]">
          <div className="flex gap-6">
            <span className="text-[var(--ink-dim)]">{lang === "zh" ? "直觉估计" : "Initial"}: <span className="font-mono text-[var(--warn)]">{initial}%</span></span>
            <span className="text-[var(--ink-dim)]">{lang === "zh" ? "校准估计" : "Calibrated"}: <span className="font-mono text-[var(--good)]">{final}%</span></span>
          </div>
          <div className="text-[12px] text-[var(--ink-soft)]">
            {lang === "zh"
              ? "可得性启发使生动事件放大感知风险。外部视角——先问统计基础率——是最有效的纠偏工具。"
              : "Availability heuristic inflates perceived risk from vivid events. The outside view — ask for base rates first — is the most reliable correction."}
          </div>
        </div>
      )}
      <div>
        <button className="btn btn-primary" disabled={!final} onClick={() => onDone(score())}>
          {lang === "zh" ? "完成本节" : "Complete Session"} →
        </button>
      </div>
    </div>,
  ];

  return (
    <div className="space-y-5">
      <ProgressBar step={step} total={steps.length} />
      <div key={step} className="fadein">{steps[step]}</div>
    </div>
  );
}

// ── Session 4: Overconfidence → Pre-mortem ────────────────────────────────────
function Session4({ onDone }: { onDone: (score: number) => void }) {
  const { lang } = useLang();
  const [step, setStep] = useState(0);
  const [confidence, setConfidence] = useState(70);
  const [failures, setFailures] = useState(["", "", ""]);
  const [recal, setRecal] = useState<number | null>(null);

  const plan = lang === "zh"
    ? "你打算在接下来6个月内，在不减少正职工作时间的情况下，每周新增10小时用于副业，并获得第一位付费客户。"
    : "You plan to spend 10 extra hours per week on a side project over the next 6 months — without reducing main-job hours — and land your first paying customer.";

  function computeRecal() {
    const filled = failures.filter(f => f.trim().length > 10).length;
    const reduction = filled * 8;
    setRecal(Math.max(20, confidence - reduction));
    setStep(2);
  }

  function score(): number {
    const filled = failures.filter(f => f.trim().length > 10).length;
    let s = filled / 3 * 0.6;
    if (recal !== null && recal < confidence) s += 0.4;
    return Math.min(1, s);
  }

  const steps = [
    <div key={0} className="space-y-5">
      <div className="k">{lang === "zh" ? "计划 / 决策" : "The Plan / Decision"}</div>
      <div className="border border-dashed border-[var(--line)] p-4 text-[14px] font-serif italic">
        {plan}
      </div>
      <p className="text-[13px] text-[var(--ink-soft)]">
        {lang === "zh" ? "你对此计划的信心程度（0–100）：" : "How confident are you this will succeed (0–100)?"}
      </p>
      <div className="flex items-center gap-4">
        <input
          type="range" min={0} max={100} value={confidence}
          onChange={e => setConfidence(Number(e.target.value))}
          className="w-48"
        />
        <span className="font-mono text-[20px] text-[var(--accent)]">{confidence}%</span>
      </div>
      <div>
        <button className="btn btn-primary" onClick={() => setStep(1)}>
          {lang === "zh" ? "开始事前验尸" : "Begin Pre-mortem"} →
        </button>
      </div>
    </div>,

    <div key={1} className="space-y-5">
      <div className="k">{lang === "zh" ? "事前验尸" : "Pre-mortem"}</div>
      <div className="border border-[var(--line)] p-3 text-[13px] font-serif italic text-[var(--ink-soft)]">
        {lang === "zh"
          ? "时间来到一年后。这个计划彻底失败了。列出3个最可能的失败原因："
          : "It is one year later. This plan failed completely. List 3 most likely reasons why:"}
      </div>
      {failures.map((f, i) => (
        <div key={i} className="space-y-1">
          <div className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.14em]">
            {lang === "zh" ? `失败原因 ${i + 1}` : `Failure mode ${i + 1}`}
          </div>
          <input
            type="text"
            value={f}
            onChange={e => {
              const next = [...failures];
              next[i] = e.target.value;
              setFailures(next);
            }}
            className="w-full border border-[var(--line)] bg-transparent px-3 py-2 text-[14px] focus:outline-none focus:border-[var(--accent)]"
            placeholder={lang === "zh" ? "描述可能的失败原因……" : "Describe a plausible failure mode…"}
          />
        </div>
      ))}
      <div>
        <button
          className="btn btn-primary"
          disabled={failures.filter(f => f.trim().length > 10).length < 2}
          onClick={computeRecal}
        >
          {lang === "zh" ? "重新校准信心" : "Recalibrate Confidence"} →
        </button>
      </div>
    </div>,

    <div key={2} className="space-y-5 fadein">
      <div className="k">{lang === "zh" ? "重新校准后的信心" : "Recalibrated Confidence"}</div>
      <div className="border border-[var(--line)] p-4 space-y-3">
        <div className="flex gap-6 text-[13px]">
          <span>{lang === "zh" ? "初始信心" : "Initial confidence"}: <span className="font-mono text-[var(--warn)]">{confidence}%</span></span>
          <span>{lang === "zh" ? "已识别失败模式" : "Failure modes identified"}: <span className="font-mono text-[var(--accent)]">{failures.filter(f => f.trim().length > 10).length}</span></span>
          <span>{lang === "zh" ? "建议信心" : "Suggested confidence"}: <span className="font-mono text-[var(--good)]">{recal}%</span></span>
        </div>
        <p className="text-[12px] text-[var(--ink-soft)]">
          {lang === "zh"
            ? "每识别出一种失败模式，合理信心约下降8个百分点。事前验尸通过把想象中的失败变得生动，迫使过度自信者认真面对风险。"
            : "Each failure mode identified reduces rational confidence by ~8 points. Pre-mortem counters overconfidence by making imagined failures vivid and concrete."}
        </p>
      </div>
      <ScoreBadge score={score()} lang={lang} />
      <div>
        <button className="btn btn-primary" onClick={() => onDone(score())}>
          {lang === "zh" ? "完成本节" : "Complete Session"} →
        </button>
      </div>
    </div>,
  ];

  return (
    <div className="space-y-5">
      <ProgressBar step={step} total={steps.length} />
      <div key={step} className="fadein">{steps[step]}</div>
    </div>
  );
}

// ── Session 5: Sunk Cost → Prospective Accounting ────────────────────────────
function Session5({ onDone }: { onDone: (score: number) => void }) {
  const { lang } = useLang();
  const [step, setStep] = useState(0);
  const [actual, setActual] = useState("");
  const [fresh, setFresh] = useState("");
  const [reflection, setReflection] = useState("");

  const scenario = lang === "zh"
    ? "你已经在一个移动App项目上投入了18个月的业余时间和30,000元。测试结果显示用户留存率很低，市场反馈冷淡。继续开发还需要至少6个月和20,000元。"
    : "You have spent 18 months of evenings and $30,000 on a mobile app. User testing shows poor retention and cold market feedback. Finishing it would take at least 6 more months and $20,000.";

  function gap(): boolean {
    return actual.trim().length > 10 && fresh.trim().length > 10 && actual.trim() !== fresh.trim();
  }

  function score(): number {
    let s = 0;
    if (actual.trim().length > 10) s += 0.2;
    if (fresh.trim().length > 10) s += 0.2;
    if (gap()) s += 0.3;
    if (reflection.length > 40) s += 0.3;
    return Math.min(1, s);
  }

  const steps = [
    <div key={0} className="space-y-5">
      <div className="k">{lang === "zh" ? "情境" : "The Scenario"}</div>
      <div className="border border-dashed border-[var(--line)] p-4 text-[14px] font-serif italic">
        {scenario}
      </div>
      <p className="text-[13px] text-[var(--ink-soft)]">
        {lang === "zh" ? "你实际上最想怎么做？" : "What do you actually want to do?"}
      </p>
      <textarea
        value={actual}
        onChange={e => setActual(e.target.value)}
        rows={3}
        className="w-full border border-[var(--line)] bg-transparent px-3 py-2 text-[14px] focus:outline-none focus:border-[var(--accent)] resize-none"
        placeholder={lang === "zh" ? "写下你的真实意愿……" : "Write your actual inclination…"}
      />
      <div>
        <button className="btn btn-primary" disabled={actual.trim().length < 10} onClick={() => setStep(1)}>
          {lang === "zh" ? "继续" : "Continue"} →
        </button>
      </div>
    </div>,

    <div key={1} className="space-y-5">
      <div className="k">{lang === "zh" ? "全新视角" : "Fresh Start Perspective"}</div>
      <p className="text-[14px] text-[var(--ink-soft)]">
        {lang === "zh"
          ? "现在设想：过去的18个月和30,000元从未发生。你今天第一次看到这个项目——测试结果差，还需6个月和20,000元。你会怎么做？"
          : "Now imagine: the 18 months and $30,000 never happened. You are seeing this project for the first time today — poor tests, 6 months + $20,000 needed. What do you do?"}
      </p>
      <textarea
        value={fresh}
        onChange={e => setFresh(e.target.value)}
        rows={3}
        className="w-full border border-[var(--line)] bg-transparent px-3 py-2 text-[14px] focus:outline-none focus:border-[var(--accent)] resize-none"
        placeholder={lang === "zh" ? "如果是全新项目，你会……" : "Starting fresh, you would…"}
      />
      <div>
        <button className="btn btn-primary" disabled={fresh.trim().length < 10} onClick={() => setStep(2)}>
          {lang === "zh" ? "继续" : "Continue"} →
        </button>
      </div>
    </div>,

    <div key={2} className="space-y-5">
      <div className="k">{lang === "zh" ? "察觉差距" : "Notice the Gap"}</div>
      {gap() ? (
        <div className="border border-[var(--accent)] bg-[rgba(110,231,255,0.04)] p-4 text-[13px] space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
            {lang === "zh" ? "检测到沉没成本偏误" : "Sunk Cost Bias Detected"}
          </div>
          <p>{lang === "zh" ? "你的两个答案不同。这个差距就是沉没成本谬误的体现——已花费的资源影响了你对未来选择的判断。" : "Your two answers differ. This gap is the sunk cost fallacy in action — past costs are distorting your evaluation of future choices."}</p>
        </div>
      ) : (
        <div className="border border-[var(--line)] p-4 text-[13px] text-[var(--ink-soft)]">
          {lang === "zh"
            ? "你的两个答案相似——你已经展示了良好的前瞻性会计思维。"
            : "Your two answers are similar — you demonstrated good prospective thinking already."}
        </div>
      )}
      <p className="text-[13px] text-[var(--ink-soft)]">
        {lang === "zh" ? "思考：如何做到只评估未来的成本与收益，完全忽略过去的投入？" : "Reflect: How do you focus only on future costs and benefits, ignoring what's already been spent?"}
      </p>
      <textarea
        value={reflection}
        onChange={e => setReflection(e.target.value)}
        rows={3}
        className="w-full border border-[var(--line)] bg-transparent px-3 py-2 text-[14px] focus:outline-none focus:border-[var(--accent)] resize-none"
        placeholder={lang === "zh" ? "写下你的策略……" : "Write your strategy…"}
      />
      <ScoreBadge score={score()} lang={lang} />
      <div>
        <button className="btn btn-primary" disabled={reflection.length < 20} onClick={() => onDone(score())}>
          {lang === "zh" ? "完成本节" : "Complete Session"} →
        </button>
      </div>
    </div>,
  ];

  return (
    <div className="space-y-5">
      <ProgressBar step={step} total={steps.length} />
      <div key={step} className="fadein">{steps[step]}</div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
type DBSession = 1 | 2 | 3 | 4 | 5;

const SESSIONS: { id: DBSession; bias_en: string; bias_zh: string; technique_en: string; technique_zh: string }[] = [
  { id: 1, bias_en: "Anchoring",          bias_zh: "锚定效应",   technique_en: "Reference Class Forecasting", technique_zh: "参照类预测" },
  { id: 2, bias_en: "Confirmation Bias",  bias_zh: "确认偏误",   technique_en: "Steelmanning",                technique_zh: "钢人论" },
  { id: 3, bias_en: "Availability Bias",  bias_zh: "可得性偏误", technique_en: "Outside View",                technique_zh: "外部视角" },
  { id: 4, bias_en: "Overconfidence",     bias_zh: "过度自信",   technique_en: "Pre-mortem",                  technique_zh: "事前验尸" },
  { id: 5, bias_en: "Sunk Cost Fallacy",  bias_zh: "沉没成本谬误", technique_en: "Prospective Accounting",   technique_zh: "前瞻性会计" },
];

export function DebiasingProtocol() {
  const { lang } = useLang();
  const { applyOutcome } = useCognitive();
  const [activeSession, setActiveSession] = useState<DBSession>(1);
  const [scores, setScores] = useState<Partial<Record<DBSession, number>>>({});
  const [completedKey, setCompletedKey] = useState(0);

  function handleDone(session: DBSession, score: number) {
    setScores(s => ({ ...s, [session]: score }));
    applyOutcome({
      module: "bias_awareness",
      accuracy: score,
      duration_ms: 120000,
      reasoning_steps: 3,
      difficulty: 4,
    });
    setCompletedKey(k => k + 1);
  }

  const session = SESSIONS.find(s => s.id === activeSession)!;
  const overallScore = Object.values(scores).length > 0
    ? Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length
    : null;

  return (
    <div className="grid lg:grid-cols-[260px_minmax(0,1fr)] gap-8">
      {/* Sidebar */}
      <div className="space-y-1">
        <div className="k mb-3">{lang === "zh" ? "5个协议节" : "5 Protocol Sessions"}</div>
        {SESSIONS.map(s => {
          const done = scores[s.id] !== undefined;
          const sc = scores[s.id];
          return (
            <button
              key={s.id}
              onClick={() => setActiveSession(s.id)}
              className={`w-full text-left px-3 py-2.5 border text-[13px] transition-all
                ${activeSession === s.id
                  ? "border-[var(--accent)] bg-[rgba(110,231,255,0.06)]"
                  : "border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)]"}`}
            >
              <div className="flex items-center justify-between">
                <div className="font-medium">{lang === "zh" ? s.bias_zh : s.bias_en}</div>
                {done && (
                  <span className={`font-mono text-[10px] ${(sc ?? 0) >= 0.75 ? "text-[var(--good)]" : (sc ?? 0) >= 0.5 ? "text-[var(--accent)]" : "text-[var(--bad)]"}`}>
                    {Math.round((sc ?? 0) * 100)}%
                  </span>
                )}
              </div>
              <div className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.14em] mt-0.5">
                → {lang === "zh" ? s.technique_zh : s.technique_en}
              </div>
            </button>
          );
        })}

        {overallScore !== null && (
          <div className="pt-4 border-t border-[var(--line)] mt-4">
            <div className="font-mono text-[10px] text-[var(--ink-dim)] uppercase tracking-[0.14em] mb-2">
              {lang === "zh" ? "总体去偏得分" : "Overall Debiasing Score"}
            </div>
            <ScoreBadge score={overallScore} lang={lang} />
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="card p-8">
        <div className="mb-6">
          <div className="k mb-1">{lang === "zh" ? `协议 ${activeSession}` : `Protocol ${activeSession}`}</div>
          <h2 className="text-2xl font-medium mb-1">
            {lang === "zh" ? session.bias_zh : session.bias_en}
            <span className="text-[var(--ink-dim)] font-light"> → {lang === "zh" ? session.technique_zh : session.technique_en}</span>
          </h2>
        </div>

        <div key={`${activeSession}-${completedKey}`} className="fadein">
          {activeSession === 1 && <Session1 onDone={score => handleDone(1, score)} />}
          {activeSession === 2 && <Session2 onDone={score => handleDone(2, score)} />}
          {activeSession === 3 && <Session3 onDone={score => handleDone(3, score)} />}
          {activeSession === 4 && <Session4 onDone={score => handleDone(4, score)} />}
          {activeSession === 5 && <Session5 onDone={score => handleDone(5, score)} />}
        </div>

        {scores[activeSession] !== undefined && (
          <div className="mt-6 pt-6 border-t border-[var(--line)] fadein">
            <div className="flex items-center justify-between">
              <ScoreBadge score={scores[activeSession]!} lang={lang} />
              {activeSession < 5 && (
                <button className="btn btn-primary" onClick={() => setActiveSession((activeSession + 1) as DBSession)}>
                  {lang === "zh" ? "下一节" : "Next Session"} →
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
