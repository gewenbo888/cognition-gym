"use client";
import { useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { Header, type TabId } from "@/components/Header";
import { AbilityMap } from "@/modules/AbilityMap";
import { Diagnostics } from "@/modules/Diagnostics";
import { Training } from "@/modules/Training";
import { BiasLab } from "@/modules/BiasLab";
import { ReplaySystem } from "@/modules/ReplaySystem";
import { ExpertLibrary } from "@/modules/ExpertLibrary";
import { CognitiveStateView } from "@/modules/CognitiveStateView";
import { Coach } from "@/modules/Coach";
import { WorkingMemory } from "@/modules/WorkingMemory";
import { DebiasingProtocol } from "@/modules/DebiasingProtocol";
import { ALL_MODULES, useCognitive } from "@/state/CognitiveStateProvider";

export default function Home() {
  const [tab, setTab] = useState<TabId>("overview");
  const { T, B, lang } = useLang();
  const { state } = useCognitive();

  return (
    <div className="min-h-screen flex flex-col">
      <Header tab={tab} onTab={setTab} />

      <main className="flex-1">
        {tab === "overview" && <Overview onTab={setTab} />}

        {tab !== "overview" && (
          <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-10 fadein" key={tab}>
            <SectionHeader
              kicker={
                tab === "map" ? T("nav_map")
                : tab === "diag" ? T("diag_title")
                : tab === "train" ? T("train_title")
                : tab === "bias" ? T("bias_title")
                : tab === "replay" ? T("replay_title")
                : tab === "library" ? T("library_title")
                : tab === "memory" ? T("wm_title")
                : tab === "debias" ? T("debias_title")
                : T("state_title")
              }
              intro={
                tab === "map" ? (lang === "zh" ? "认知功能图谱：节点为模块，边为支撑/放大/制约关系。" : "A graph of cognitive functions. Nodes are modules; edges are supports / amplifies / constrains relations.")
                : tab === "diag" ? T("diag_intro")
                : tab === "train" ? T("train_intro")
                : tab === "bias" ? T("bias_intro")
                : tab === "replay" ? T("replay_intro")
                : tab === "library" ? T("library_intro")
                : tab === "memory" ? T("wm_intro")
                : tab === "debias" ? T("debias_intro")
                : T("state_subtitle")
              }
            />

            {tab === "map" && <AbilityMap />}
            {tab === "diag" && <Diagnostics />}
            {tab === "train" && <Training />}
            {tab === "bias" && <BiasLab />}
            {tab === "replay" && <ReplaySystem />}
            {tab === "library" && <ExpertLibrary />}
            {tab === "memory" && <WorkingMemory />}
            {tab === "debias" && <DebiasingProtocol />}
            {tab === "state" && (
              <div className="space-y-8">
                <CognitiveStateView />
                <Coach />
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

function Overview({ onTab }: { onTab: (t: TabId) => void }) {
  const { T, B, lang } = useLang();
  const { state } = useCognitive();

  const top = [...ALL_MODULES].sort((a, b) => state[b] - state[a]).slice(0, 3);
  const bottom = [...ALL_MODULES].sort((a, b) => state[a] - state[b]).slice(0, 3);

  return (
    <>
      <section className="relative">
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-[480px] pointer-events-none"
          style={{ background: "radial-gradient(60% 100% at 50% 0%, rgba(110,231,255,0.12), transparent 70%)" }} />

        <div className="relative max-w-[1200px] mx-auto px-6 lg:px-10 pt-20 pb-24">
          <div className="font-mono text-[11px] text-[var(--accent)] uppercase tracking-[0.22em] mb-5">
            {T("hero_kicker")}
          </div>
          <h1 className="text-[44px] md:text-[64px] leading-[1.04] font-light tracking-tight mb-7 measure">
            {T("hero_title")}
          </h1>
          <p className="text-[16px] md:text-[18px] text-[var(--ink-soft)] leading-relaxed mb-9 max-w-[68ch]">
            {T("hero_body")}
          </p>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary" onClick={() => onTab("diag")}>{T("hero_cta_diag")} →</button>
            <button className="btn" onClick={() => onTab("map")}>{T("hero_cta_map")}</button>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-[var(--bg-elev)]">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12 grid md:grid-cols-3 gap-10">
          <Diagram />
          <div className="md:col-span-2">
            <div className="k mb-3">{lang === "zh" ? "系统模型" : "System model"}</div>
            <pre className="font-mono text-[12.5px] text-[var(--ink-soft)] leading-relaxed overflow-x-auto">
{`CognitiveState = {
  logic, memory, abstraction, attention,
  creativity, probabilistic_reasoning,
  bias_awareness, systems_thinking
}

TrainingLoop:
  State(t+1) = State(t) + LearningEffect(exercises)

LearningEffect = f(accuracy, time, reasoning_steps, difficulty)`}
            </pre>
            <p className="text-[13.5px] text-[var(--ink-soft)] mt-5 leading-relaxed measure">
              {lang === "zh"
                ? "每次任务输出准确率、用时与推理步骤；学习函数把这些数据并入 8 维认知状态向量。模块之间存在耦合（如概率推理 ↔ 偏见识别），训练效果会按耦合系数溢出至相邻模块。"
                : "Every task produces accuracy, time, and reasoning-step measurements. A learning function merges these into the 8-D cognitive-state vector. Modules are coupled (e.g. probabilistic reasoning ↔ bias awareness); training effects spill into neighbours by their coupling coefficients."}
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-6 lg:px-10 py-16">
        <div className="grid md:grid-cols-3 gap-x-10 gap-y-10">
          <ModuleCard
            n="01"
            title={T("nav_map")}
            body={lang === "zh"
              ? "把人类认知拆为 8 个可观测模块的图结构，每个节点可展开为定义、可观测信号与训练方法。"
              : "Human cognition rendered as an 8-node graph; each node expands into definition, observable signals, and training methods."}
            cta={lang === "zh" ? "查看图谱" : "Open the map"}
            onClick={() => onTab("map")}
          />
          <ModuleCard
            n="02"
            title={T("nav_diag")}
            body={lang === "zh"
              ? "自适应题库覆盖逻辑、概率、抽象、注意力等模块，输出按维度分解的认知剖面。"
              : "An adaptive battery across logic, probability, abstraction and attention. Output: a per-module cognitive profile."}
            cta={lang === "zh" ? "运行诊断" : "Run diagnostics"}
            onClick={() => onTab("diag")}
          />
          <ModuleCard
            n="03"
            title={T("nav_train")}
            body={lang === "zh"
              ? "演绎、归纳、贝叶斯、系统思考四条训练科目，难度依据连胜实时调整。"
              : "Four reasoning tracks — deductive, inductive, Bayesian, systems — with difficulty adapting in real time."}
            cta={lang === "zh" ? "开始训练" : "Begin training"}
            onClick={() => onTab("train")}
          />
          <ModuleCard
            n="04"
            title={T("nav_bias")}
            body={lang === "zh"
              ? "经典认知偏见实验：先让你掉进陷阱，再剖析机制与防御策略。"
              : "Classic bias experiments: first you fall in, then the mechanism and defense are dissected."}
            cta={lang === "zh" ? "进入实验" : "Enter the lab"}
            onClick={() => onTab("bias")}
          />
          <ModuleCard
            n="05"
            title={T("nav_replay")}
            body={lang === "zh"
              ? "每次解题以状态序列被记录，回放暴露低效路径与盲点；标红即误步。"
              : "Every solve is stored as a state sequence; replay surfaces inefficient paths and blind spots — red = misstep."}
            cta={lang === "zh" ? "查看回放" : "Open replay"}
            onClick={() => onTab("replay")}
          />
          <ModuleCard
            n="06"
            title={T("nav_library")}
            body={lang === "zh"
              ? "拆解物理学家、数学家、生物学家与设计师的实际推理模式，附复现示例。"
              : "Reasoning patterns from physicists, mathematicians, biologists, and designers — with reconstructable examples."}
            cta={lang === "zh" ? "进入专家库" : "Open the library"}
            onClick={() => onTab("library")}
          />
        </div>
      </section>

      <section className="border-t border-[var(--line)] bg-[var(--bg-elev)]">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-14 grid md:grid-cols-2 gap-12 items-start">
          <div>
            <div className="k mb-3">{T("state_title")}</div>
            <h2 className="text-3xl font-medium mb-3">
              {lang === "zh" ? "你的当前认知状态" : "Your current cognitive state"}
            </h2>
            <p className="text-[14px] text-[var(--ink-soft)] leading-relaxed mb-6 max-w-[60ch]">
              {lang === "zh"
                ? "默认从 50/100 起点。完成诊断或训练任务后，系统会按学习函数更新各模块分数。这是过程量，不是终点。"
                : "Defaults to 50/100. The learning function updates each module's score after every task. This is a process variable, not a verdict."}
            </p>
            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <div className="k mb-2">{lang === "zh" ? "高分模块" : "Strongest"}</div>
                <ul className="space-y-1.5 text-[13px]">
                  {top.map(m => <li key={m}><span className="text-[var(--good)] mr-2">▲</span>{nameOfMod(m, lang)} <span className="font-mono text-[var(--ink-dim)] text-[11px] ml-2">{state[m].toFixed(1)}</span></li>)}
                </ul>
              </div>
              <div>
                <div className="k mb-2">{lang === "zh" ? "低分模块" : "Weakest"}</div>
                <ul className="space-y-1.5 text-[13px]">
                  {bottom.map(m => <li key={m}><span className="text-[var(--bad)] mr-2">▼</span>{nameOfMod(m, lang)} <span className="font-mono text-[var(--ink-dim)] text-[11px] ml-2">{state[m].toFixed(1)}</span></li>)}
                </ul>
              </div>
            </div>
            <button className="btn mt-7" onClick={() => onTab("state")}>
              {lang === "zh" ? "查看完整状态" : "Open full state"} →
            </button>
          </div>
          <Spider />
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 lg:px-10 py-20">
        <div className="k mb-3">{T("goal_title")}</div>
        <h2 className="text-3xl md:text-4xl font-light measure mb-5">{T("goal_title")}</h2>
        <p className="text-[16px] md:text-[18px] text-[var(--ink-soft)] leading-relaxed measure font-serif italic">
          {T("goal_body")}
        </p>
      </section>
    </>
  );
}

function SectionHeader({ kicker, intro }: { kicker: string; intro: string }) {
  return (
    <div className="mb-8">
      <div className="k mb-3">{kicker}</div>
      <h1 className="text-3xl md:text-4xl font-light tracking-tight mb-3 measure">{kicker}</h1>
      <p className="text-[14px] md:text-[15px] text-[var(--ink-soft)] leading-relaxed measure">{intro}</p>
    </div>
  );
}

function ModuleCard({ n, title, body, cta, onClick }: { n: string; title: string; body: string; cta: string; onClick: () => void }) {
  return (
    <div className="group">
      <div className="font-mono text-[11px] text-[var(--ink-dim)] mb-3">{n}</div>
      <h3 className="text-[20px] font-medium mb-2 tracking-tight">{title}</h3>
      <p className="text-[14px] text-[var(--ink-soft)] leading-relaxed mb-4">{body}</p>
      <button onClick={onClick} className="text-[12.5px] font-mono uppercase tracking-[0.16em] text-[var(--accent)] hover:text-[#93eeff]">
        {cta} →
      </button>
    </div>
  );
}

function Spider() {
  // a small decorative live spider plot mirroring CognitiveStateView
  const { state } = useCognitive();
  const radius = 110;
  const cx = 150, cy = 150;
  const points = ALL_MODULES.map((m, i) => {
    const a = (i / ALL_MODULES.length) * Math.PI * 2 - Math.PI / 2;
    const r = (state[m] / 100) * radius;
    return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
  }).join(" ");
  return (
    <div className="card p-5 dot-bg">
      <svg viewBox="0 0 300 300" className="w-full">
        {[0.25, 0.5, 0.75, 1].map((f, i) => (
          <polygon
            key={i}
            fill="none"
            stroke="var(--line-soft)"
            strokeDasharray="2 4"
            points={ALL_MODULES.map((_, j) => {
              const a = (j / ALL_MODULES.length) * Math.PI * 2 - Math.PI / 2;
              return `${cx + Math.cos(a) * radius * f},${cy + Math.sin(a) * radius * f}`;
            }).join(" ")}
          />
        ))}
        {ALL_MODULES.map((_, i) => {
          const a = (i / ALL_MODULES.length) * Math.PI * 2 - Math.PI / 2;
          return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * radius} y2={cy + Math.sin(a) * radius} stroke="var(--line-soft)" />;
        })}
        <polygon points={points} fill="rgba(110,231,255,0.20)" stroke="var(--accent)" strokeWidth={1.4} />
      </svg>
    </div>
  );
}

function Diagram() {
  return (
    <div className="card p-5 dot-bg flex items-center justify-center">
      <svg viewBox="0 0 240 240" className="w-full max-w-[220px]">
        <defs>
          <radialGradient id="d-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(110,231,255,0.20)"/>
            <stop offset="100%" stopColor="rgba(110,231,255,0)"/>
          </radialGradient>
        </defs>
        <circle cx="120" cy="120" r="90" fill="url(#d-halo)" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
          const a = (i / 8) * Math.PI * 2;
          const x = 120 + Math.cos(a) * 80;
          const y = 120 + Math.sin(a) * 80;
          return (
            <g key={i}>
              <line x1={120} y1={120} x2={x} y2={y} stroke="rgba(110,231,255,0.25)" strokeDasharray="2 3" />
              <circle cx={x} cy={y} r={9} fill="var(--bg-elev-2)" stroke="var(--accent)" strokeWidth={1} />
            </g>
          );
        })}
        <circle cx={120} cy={120} r={20} fill="var(--bg-elev)" stroke="var(--accent)" />
        <text x={120} y={124} textAnchor="middle" fontSize={9} fill="var(--accent)" fontFamily="var(--font-mono)">STATE</text>
      </svg>
    </div>
  );
}

function Footer() {
  const { T, lang } = useLang();
  return (
    <footer className="border-t border-[var(--line)] mt-auto">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-8">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg-elev)] p-6 md:p-7">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[var(--accent)] mb-2">
            {lang === "zh" ? "SOVEREIGN BUILDER STACK · 现实主权数字军火库" : "SOVEREIGN BUILDER STACK · DIRECT ACCESS"}
          </div>
          <h3 className="text-lg md:text-xl font-semibold text-[var(--ink)] mb-2">
            {lang === "zh" ? "把认知训练直接转化为零抽成 AI 现金流" : "Turn sharp cognition into zero-commission AI infrastructure"}
          </h3>
          <p className="text-sm text-[var(--ink-soft)] leading-relaxed mb-4 max-w-3xl">
            {lang === "zh"
              ? "多数独立开发者每月白耗 40 小时与 $240+ SaaS 叠加费，但是经 180 次线上实测，131 款免登 x402 API 与 129 套生产源码仅 $59 打包解锁（单买 $2,651，立省 $2,592）；《现实主权》五卷本数字自贩机 ¥99 / $29 即时交付。"
              : "Most solo builders lose $240/mo and 40 hours stitching SaaS subscriptions by hand, however across 180 live runs you can unlock all 83 x402 APIs and 81 production source kits for $59 (vs $2,651 individually—save $2,592), or get the Reality Sovereignty treatise (¥99 / $29)."}
          </p>
          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            <a href="https://psyverse.fun/pay?src=cognition-gym&sku=master" target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-[var(--line)] bg-[var(--bg-elev-2)] p-4 hover:border-[var(--accent)] transition-colors">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-dim)]">{lang === "zh" ? "旗舰著作 · ¥99 / $29" : "FLAGSHIP TREATISE · $29 / ¥99"}</div>
              <div className="text-sm md:text-base font-semibold mt-1 text-[var(--ink)]">{lang === "zh" ? "《现实主权》五卷本数字自贩机 →" : "Reality Sovereignty Digital Edition →"}</div>
            </a>
            <a href="https://psyverse.fun/pay?src=cognition-gym&sku=sovereign-ai#arsenal" target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-[var(--line)] bg-[var(--bg-elev-2)] p-4 hover:border-[var(--accent)] transition-colors">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-dim)]">{lang === "zh" ? "生产源码合辑 · $59 对比 $2,651" : "PRODUCTION BUNDLE · $59 VS $2,651"}</div>
              <div className="text-sm md:text-base font-semibold mt-1 text-[var(--ink)]">{lang === "zh" ? "Sovereign AI Hub（131 工具 · 129 源码包）→" : "Sovereign AI Hub (131 Tools · 129 Kits) →"}</div>
            </a>
          </div>
          <div className="flex flex-wrap gap-5 font-mono text-xs text-[var(--ink-soft)]">
            <a href="https://sovereign-ai.psyverse.fun/?src=cognition-gym" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent)] underline underline-offset-4">
              {lang === "zh" ? "131 款在线 MCP/x402 工具 ↗" : "131 Live MCP/x402 Tools ↗"}
            </a>
            <a href="https://sovereign-ai.psyverse.fun/?tier=starter&src=cognition-gym#bundle-checkout" target="_blank" rel="noopener noreferrer" className="underline decoration-current/40 hover:opacity-100">{lang === "zh" ? "$9 核心 5 件套体验包 ↗" : "$9 Top-5 Starter Pack ↗"}</a>
            <a href="https://ai-for-money.psyverse.fun/?src=cognition-gym" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent)] underline underline-offset-4">
              {lang === "zh" ? "AI 搞钱实战配方库 ↗" : "AI for Money Playbooks ↗"}
            </a>
            <a href="https://psyverse.fun/payment?src=cognition-gym" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent)] underline underline-offset-4">
              {lang === "zh" ? "官方收款通道（微信 · 支付宝 · USDC · PayPal）↗" : "Official Settlement (WeChat · Alipay · USDC · PayPal) ↗"}
            </a>
          </div>
        </div>
      </div>
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-8 flex flex-wrap items-center gap-4">
        <span className="text-[12px] text-[var(--ink-dim)] font-mono uppercase tracking-[0.16em]">{T("footer")}</span>
        <a href="https://psyverse.fun" target="_blank" rel="noopener" className="ml-auto text-[12px] text-[var(--ink-dim)] hover:text-[var(--accent)] font-mono uppercase tracking-[0.16em]">
          psyverse.fun ↗
        </a>
      </div>
    </footer>
  );
}

function nameOfMod(m: string, lang: "en" | "zh") {
  // dynamic import of NODES would create cycles; inline the lookup
  const map: Record<string, { en: string; zh: string }> = {
    logic: { en: "Logic", zh: "逻辑" },
    abstraction: { en: "Abstraction", zh: "抽象" },
    memory: { en: "Memory", zh: "记忆" },
    attention: { en: "Attention", zh: "注意力" },
    creativity: { en: "Creativity", zh: "创造性" },
    probabilistic_reasoning: { en: "Probabilistic Reasoning", zh: "概率推理" },
    bias_awareness: { en: "Bias Awareness", zh: "偏见识别" },
    systems_thinking: { en: "Systems Thinking", zh: "系统思考" },
  };
  return map[m] ? map[m][lang] : m;
}
