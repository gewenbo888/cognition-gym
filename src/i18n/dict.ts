export type Lang = "en" | "zh";

export type Bilingual = { en: string; zh: string };

export const t = (b: Bilingual, lang: Lang) => b[lang];

export const ui = {
  brand: { en: "Cognition Gym", zh: "思维健身房" },
  brand_sub: { en: "A training system for human thinking", zh: "一套训练人类思维的系统" },

  nav_overview: { en: "Overview", zh: "总览" },
  nav_map: { en: "Ability Map", zh: "能力图谱" },
  nav_diag: { en: "Diagnostics", zh: "诊断" },
  nav_train: { en: "Training", zh: "训练" },
  nav_bias: { en: "Bias Lab", zh: "偏见实验室" },
  nav_replay: { en: "Replay", zh: "回放" },
  nav_library: { en: "Expert Library", zh: "专家库" },
  nav_state: { en: "Cognitive State", zh: "认知状态" },

  hero_kicker: { en: "A training system for human thinking, reasoning, and intelligence", zh: "训练人类思维、推理与智力的系统" },
  hero_title: { en: "Thinking is a system. It can be measured. It can be trained.", zh: "思维是一个系统。可被测量，可被训练。" },
  hero_body: {
    en: "Intelligence is not fixed. It is a set of cognitive functions — logic, abstraction, memory, attention, probabilistic reasoning, bias awareness — each of which can be diagnosed, exercised, and improved. Cognition Gym treats reasoning the way a physiologist treats movement: precise, modular, and trainable.",
    zh: "智力并非固定不变，而是由一组认知功能构成——逻辑、抽象、记忆、注意力、概率推理、偏见识别——每一项都可被诊断、训练与改进。Cognition Gym 用对待身体训练的精度对待思维：拆解、量化、再训练。",
  },
  hero_cta_diag: { en: "Run diagnostics", zh: "开始诊断" },
  hero_cta_map: { en: "Open ability map", zh: "查看能力图谱" },

  module_logic: { en: "Logic", zh: "逻辑" },
  module_abstraction: { en: "Abstraction", zh: "抽象" },
  module_memory: { en: "Memory", zh: "记忆" },
  module_attention: { en: "Attention", zh: "注意力" },
  module_creativity: { en: "Creativity", zh: "创造性" },
  module_probabilistic: { en: "Probabilistic Reasoning", zh: "概率推理" },
  module_bias: { en: "Bias Awareness", zh: "偏见识别" },
  module_systems: { en: "Systems Thinking", zh: "系统思考" },

  state_title: { en: "Cognitive State", zh: "认知状态向量" },
  state_subtitle: { en: "Updated after each task by a learning function applied over accuracy, time, and reasoning depth.", zh: "每次任务后，依据准确率、用时与推理深度的学习函数对状态进行更新。" },

  diag_title: { en: "Thinking Diagnostics", zh: "思维诊断" },
  diag_intro: { en: "An adaptive battery — logical puzzles, pattern recognition, and decision scenarios. Output: a profile of strengths and weaknesses across cognitive modules.", zh: "一组自适应测验——逻辑谜题、模式识别、决策情境。输出：覆盖各认知模块的优势与短板剖面。" },
  diag_start: { en: "Begin assessment", zh: "开始测验" },
  diag_next: { en: "Next item", zh: "下一题" },
  diag_finish: { en: "Submit profile", zh: "生成剖面" },
  diag_question: { en: "Question", zh: "题目" },
  diag_of: { en: "of", zh: "/" },
  diag_profile: { en: "Profile", zh: "剖面" },
  diag_strength: { en: "Strengths", zh: "优势" },
  diag_weakness: { en: "Weaknesses", zh: "短板" },
  diag_again: { en: "Re-assess", zh: "重新测验" },

  train_title: { en: "Reasoning Training", zh: "推理训练" },
  train_intro: { en: "Targeted exercises across deductive, inductive, Bayesian, and systems thinking. Difficulty adapts to your performance in real time.", zh: "针对演绎、归纳、贝叶斯与系统思维的专项训练。难度根据表现实时调整。" },
  train_deductive: { en: "Deductive", zh: "演绎推理" },
  train_inductive: { en: "Inductive", zh: "归纳推理" },
  train_bayes: { en: "Bayesian", zh: "贝叶斯推理" },
  train_systems: { en: "Systems", zh: "系统思维" },
  train_difficulty: { en: "Difficulty", zh: "难度" },
  train_score: { en: "Score", zh: "得分" },
  train_streak: { en: "Streak", zh: "连胜" },
  train_check: { en: "Check", zh: "检查" },
  train_next: { en: "Next", zh: "下一题" },
  train_correct: { en: "Correct.", zh: "正确。" },
  train_wrong: { en: "Incorrect.", zh: "错误。" },

  bias_title: { en: "Cognitive Bias Lab", zh: "认知偏见实验室" },
  bias_intro: { en: "Each demonstration first lets you fall into the bias, then dissects the mechanism. The point is not trivia — it is calibration.", zh: "每个实验先让你掉进偏见，再剖析其机制。目的不是知识点，而是校准。" },
  bias_reveal: { en: "Reveal mechanism", zh: "揭示机制" },
  bias_reset: { en: "Reset", zh: "重置" },
  bias_your_answer: { en: "Your answer", zh: "你的答案" },

  replay_title: { en: "Thinking Replay", zh: "思维回放" },
  replay_intro: { en: "Every solve is recorded as a sequence of states, choices, and time costs. Replay surfaces inefficiencies, dead ends, and blind spots.", zh: "每次解题都被记录为状态、选择与耗时序列。回放将暴露低效路径、死胡同与盲点。" },
  replay_step: { en: "Step", zh: "步骤" },
  replay_play: { en: "Play", zh: "播放" },
  replay_pause: { en: "Pause", zh: "暂停" },
  replay_open: { en: "Open replay of last solve", zh: "回放上一次解题" },
  replay_empty: { en: "No solves yet. Complete a training item to record one.", zh: "暂无记录。完成一道训练题以生成回放。" },

  library_title: { en: "Expert Thinking Library", zh: "专家思维库" },
  library_intro: { en: "How disciplined thinkers actually think — broken into recurring reasoning patterns, not biographies.", zh: "结构化思考者如何真正思考——拆解为可复用的推理模式，而非传记。" },

  coach_title: { en: "Thinking Coach", zh: "思维教练" },
  coach_intro: { en: "Explains why a step was wrong, what general pattern it violated, and where to train next.", zh: "解释错在何处、违反了哪种一般规律、下一步该训练什么。" },
  coach_input_placeholder: { en: "Paste a step you took, or a problem you got wrong…", zh: "粘贴你的解题步骤或答错的题目……" },
  coach_analyze: { en: "Analyze", zh: "分析" },

  goal_title: { en: "This is not a game.", zh: "这不是一款游戏。" },
  goal_body: {
    en: "It is an instrument for improving human thinking — for making reasoning visible, and for reducing the cost of irrationality.",
    zh: "它是改进人类思维的工具——让推理可见，让非理性的代价下降。",
  },

  nav_memory: { en: "Working Memory", zh: "工作记忆" },
  nav_debias: { en: "Debiasing", zh: "去偏训练" },
  wm_title: { en: "Working Memory Trainer", zh: "工作记忆训练" },
  wm_intro: { en: "Train the cognitive workspace that holds and manipulates information in real time.", zh: "训练实时持有并操作信息的认知工作空间。" },
  debias_title: { en: "Debiasing Protocol", zh: "去偏协议" },
  debias_intro: { en: "Structured protocols to actively counter cognitive biases — not just recognize them.", zh: "主动对抗认知偏差的结构化协议——不只是识别，而是纠正。" },

  tag_lang: { en: "EN / 中文", zh: "EN / 中文" },
  tag_open: { en: "Open", zh: "打开" },
  tag_close: { en: "Close", zh: "收起" },
  footer: { en: "Part of the Psyverse — independent research portfolio by Gewenbo.", zh: "Psyverse 投资组合的一部分 — Gewenbo 独立研究项目。" },
} satisfies Record<string, Bilingual>;

export type UIKey = keyof typeof ui;
