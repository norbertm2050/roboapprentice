import {
  PAPER,
  type CitationEntry,
  type FaqItem,
  type InnovationItem,
  type MetricItem,
} from "./paper";

export const PAPER_ZH = {
  title: "RoboApprentice：面向机器人技能演进的专家先验 AI 智能体框架",
  englishTitle:
    "RoboApprentice: An Expert-Prior AI Agent Harness for Robot Skill Evolution",
  authorDisplay: "匿名投稿（Anonymous Submission）",
  codeStatement: "代码将公开释放（Code will be publicly released）",
  metaDescription:
    "RoboApprentice：面向机器人技能演进的专家先验 AI 智能体框架。LIBERO 达 99.9%，LIBERO-Plus 达 92.4%（+7.6 pp），技能累积 61.6%→88.4%，扰动恢复率 82.4%，重复错误降至 7.8%。",
  abstract:
    "机器人智能体已能借助语言模型与预训练控制工具规划并执行操作任务，但把一次成功的尝试转化为可复用的持久化技能依然困难：原始轨迹绑死了特定桌面的坐标与姿态，物体一移位就会失效；纯文本计划又缺少适用前提条件与物理完成验证。为此，我们提出 RoboApprentice——一种专家先验 AI 智能体框架，能够跨任务获取、核验并持续打磨操作技能。核心思想是将每项能力表示为“技能块（Skill Block）”这一可执行契约，把可迁移的任务结构、运行时场景几何绑定与显式物理结果核验解耦开来。Guide 从少量专家演示中提取有序物体关系跃迁，Build 将其编译为经留出状态验证的类型化技能块；执行时，Act 在当前场景下将技能块绑定到兼容的机器人执行器，Check 通过三值物理谓词捕捉漏抓或目标偏移并触发局部恢复；Evolve 则把验证通过的技能块存入持续增长的技能库（Skill Library），并将经验记忆（Experience Memory）中的失败诊断转化为经回归验证的技能修订。RoboApprentice 在 LIBERO 上取得 99.9% 成功率，在 LIBERO-Plus 上取得 92.4% 成功率；持续技能累积将未见任务成功率从 61.6% 提升至 88.4%，结果核验将扰动恢复率从 39.2% 提升至 82.4%，经验证的修订将重复错误从 22.4% 压缩至 7.8%。代码将公开释放。",
  keywords: [
    "RoboApprentice",
    "机器人技能演进",
    "专家先验 AI 智能体",
    "Skill Block",
    "技能块",
    "技能库",
    "经验记忆",
    "三值物理结果核验",
    "闭环机器人操作",
    "持续具身学习",
    "回归验证技能修订",
    "异构执行器",
    "LIBERO",
    "LIBERO-Plus",
    "VLA",
    "零样本迁移",
  ],
  headlineMetrics: [
    {
      value: "99.9%",
      label: "LIBERO 基准平均成功率",
      detail:
        "领先 InternVLA-A1.5（98.9%）、VLANeXt（97.4%）与 OpenVLA-OFT（97.1%），覆盖全套操作子集",
    },
    {
      value: "92.4%",
      label: "LIBERO-Plus 七类扰动成功率",
      detail:
        "领先 InternVLA-A1.5（84.8%）+7.6 pp、领先 OpenVLA-OFT（71.4%）+21.0 pp，视觉与物理扰动下高度稳健",
    },
    {
      value: "61.6% → 88.4%",
      label: "技能库持续增长（4→20 技能块）",
      detail:
        "5 随机种子未见任务跃升 +26.8 pp，较固定技能库（61.8%）高 +26.6 pp，较仅追加不修订（80.0%）高 +8.4 pp",
    },
    {
      value: "39.2% → 82.4%",
      label: "物理结果核验大幅拉升恢复率",
      detail:
        "三值 Check 检出 94.3% 漏抓、91.7% 物体偏移与 88.6% 放置失败，汇总扰动恢复率净增 +43.2 pp",
    },
    {
      value: "22.4% → 7.8%",
      label: "重复错误率直降 65.2%",
      detail:
        "经回归门控的经验记忆修订大幅削减重复犯错，同时旧任务保持率稳守 94.0%（不验证则跌至 85.2%）",
    },
    {
      value: "-41.8%",
      label: "模型延迟锐减且执行最快",
      detail:
        "推理耗时 45.7 s（对比直接规划 78.5 s），物理执行最短（87.6 s vs 115.8 s），动作尝试最少（8.2 vs 13.6 次）",
    },
  ] as MetricItem[],
  innovations: [
    {
      tag: "可执行技能契约",
      title: "类型化 Skill Block 将任务逻辑与场景坐标彻底解耦",
      summary:
        "不缓存脆弱的关节轨迹，也不依赖空泛的纯文本脚本；每个技能块 b_i = ⟨g_i, S_i, ρ_i, γ_i, Π_i, v_i, R_i⟩ 把不变的物体关系子目标与在线视觉绑定 γ_i(o_t) 解耦，实现联合偏移下 80.6% 零样本迁移（比固定库高 +30.8 pp），同一冻结技能块可无缝跨几何规划器、VLA 策略和视觉伺服复用（80.6%–91.4%）。",
    },
    {
      tag: "3 条演示高效起步",
      title: "多源专家先验大幅削减物理试错成本",
      summary:
        "Guide 统一吸收遥操作轨迹、人类视频或教师策略演示，抽取出与相机和摆位无关的物体关系跃迁 σ_j = ⟨u_j, r_j^-, r_j^+, pred(j)⟩。仅需 3 条演示即可把未见任务成功率从 69.4% 推升至 87.8%，同时将物理获取尝试次数从 8.3 次砍半以上至 3.2 次（-61.4%），10 条演示逼近 91.8%。",
    },
    {
      tag: "三值物理核验",
      title: "显式物理谓词精准区分真正完成、短暂遮挡与抓空",
      summary:
        "Check 采用三值逻辑（pass / fail / inconclusive）评估物理结果：夹爪短暂挡住镜头时返回 inconclusive 并补充观测，避免误中止；一旦谓词被违背（如空夹爪抬起）立即触发有界局部恢复 R_i，将汇总扰动恢复率从 39.2% 拉升至 82.4%，漏抓检出率达 94.3%。",
    },
    {
      tag: "回归门控自我演进",
      title: "不改大模型权重也能持续进化且不遗忘旧技能",
      summary:
        "Evolve 针对具体字段执行精确修订 b'_i = Edit(b_i, ΔS_i, Δρ_i, Δv_i)，且每次更新必须在留出验证集 V 与旧任务回归集 V_old 上同时达标（超出范围弃权按失败计分以防投机取巧）。验证修订将重复错误从 22.4% 降至 7.8%，固定库逐步修订成功率从 72.4% 升至 87.8%，旧任务保持率维持 94.0%。",
    },
  ] as InnovationItem[],
  faqs: [
    {
      id: "faq-core-problem",
      question: "RoboApprentice 解决的是具身机器人操作中的什么核心痛点？",
      answer:
        "RoboApprentice 解决的是“机器人很难把一次成功的操作经验沉淀为跨场景可复用技能”的核心痛点。传统做法要么记录原始轨迹（绑定了具体桌面坐标与手腕姿态，换个位置就失效），要么只留自然语言计划（缺少适用前提和物理结果核验，连夹爪抓空抬起都察觉不到）。RoboApprentice 将每项能力封装为类型化技能块（Skill Block），把可迁移的物体关系结构、实时场景绑定与物理完成校验拆解为清晰契约。",
    },
    {
      id: "faq-skill-block",
      question: "RoboApprentice 中的“技能块（Skill Block）”具体包含什么？",
      answer:
        "技能块是一个七元组可执行契约 b_i = <g_i, S_i, rho_i, gamma_i, Pi_i, v_i, R_i>（Eq. (2)）：包含语义目标 g_i、有效适用条件 S_i、抽象交互策略 rho_i、面向实时观测的视觉几何绑定函数 gamma_i、兼容执行后端集合 Pi_i、物理结果核验器 v_i，以及有界局部恢复方案与重试预算 R_i。",
    },
    {
      id: "faq-five-modules",
      question: "Guide、Build、Act、Check、Evolve 五个模块如何协同运转？",
      answer:
        "Guide 从少量专家演示中提取与坐标无关的物体关系跃迁（接触、持握、支撑、包含）；Build 将对齐后的跃迁编译成类型化技能块并在留出验证状态 V 上把关准入；Act 按拓扑依赖检索适用技能块，参考经验记忆 M 中的历史诊断避坑，动态绑定当前场景几何 gamma_i(o_t) 并分派给兼容执行器；Check 用三值物理谓词验证实际效果，遮挡时补拍、失败时触发局部恢复 R_i；Evolve 把通过验证的新块存入版本化技能库 B，并将经验记忆 M 中的高频失败模式转化为经回归验证的字段修订。",
    },
    {
      id: "faq-libero-results",
      question: "RoboApprentice 在 LIBERO 和 LIBERO-Plus 上相比强 VLA 基线表现如何？",
      answer:
        "在主基准对比（表 1）中，RoboApprentice 在 LIBERO 上取得 99.9% 平均成功率（高于 InternVLA-A1.5 的 98.9%、VLANeXt 的 97.4% 与 OpenVLA-OFT 的 97.1%），在包含七类视觉和物理扰动的 LIBERO-Plus 上达到 92.4%——领先 InternVLA-A1.5（84.8%）+7.6 个百分点、领先 OpenVLA-OFT（71.4%）+21.0 个百分点，优势源于 Guide 分离了不变的任务契约而 Act 在线完成场景绑定。",
    },
    {
      id: "faq-continual-growth",
      question: "为什么 RoboApprentice 既大幅超越固定技能库，又明显胜过“只追加不修订”？",
      answer:
        "在技能库从 4 块增长到 20 块的过程中（图 5a），固定 4 块技能库停滞在 61.6%（表 2 固定库 61.8%），只往里加新块却不修订旧块的 Append-only 在 80.0% 触顶，因为早期宽松的核验器和有瑕疵的适用范围会一直残留。RoboApprentice 通过 Evolve 的回归门控修订持续修复旧块缺陷，一路稳步攀升至 88.4%，领先仅追加基线 +8.4 个百分点。",
    },
    {
      id: "faq-three-valued-check",
      question: "为什么 Check 要采用三值逻辑（pass / fail / inconclusive）而不是简单二值判断？",
      answer:
        "真实操作中机械臂或夹爪常常短暂遮挡相机视角，此时并非任务失败，只是当前画面证据不足。三值逻辑（Eq. (3)）将“谓词被反驳（fail）”与“证据不充分（inconclusive）”区分开来：遇到短暂遮挡返回 inconclusive，促使 Act 在预算内重新观测而不盲目中止；遇到明确失败（如抓空碗留在柜面上）才触发有界恢复。在受控扰动实验（表 4）中，Check 检出 94.3% 漏抓、91.7% 物体偏移与 88.6% 放置失败，将汇总恢复率从无 Check 的 39.2% 拉升至 82.4%。",
    },
    {
      id: "faq-regression-gating",
      question: "不微调底座模型权重的前提下，Evolve 如何避免遗忘旧任务或“靠拒答刷分”？",
      answer:
        "Evolve 通过 Eq. (4) 对适用范围 ΔS_i、策略 Δρ_i 或核验器 Δv_i 做精确字段修订，并在新验证集 V 与旧任务回归集 V_old 上同旧版本对比，且把因缩小范围导致的弃权直接按失败计分，杜绝靠跳过难题刷分。表 5 显示，经回归验证的修订将新任务成功率从 78.8% 提至 87.6%，重复错误从 22.4% 降至 7.8%，同时旧任务保持率稳守 94.0%；若去掉回归验证，旧任务保持率会骤降至 85.2%。",
    },
    {
      id: "faq-demo-efficiency-and-transfer",
      question: "需要多少条专家演示？技能能否跨新物体、新场景和不同机器人执行器迁移？",
      answer:
        "每类任务仅需 3 条专家演示即可将未见任务成功率从无演示的 69.4% 提升至 87.8%，并把物理获取尝试次数从 8.3 次压降 61.4% 至 3.2 次（10 条演示逼近 91.8%，图 5b）。基于 3 条演示的零样本迁移实验（表 3）中，RoboApprentice 在新物体达 89.4%、新场景 87.6%、新组合 85.2%、三者联合偏移下仍达 80.6%（领先固定库 +30.8 pp）。此外，同一冻结技能块与核验器可直接跨几何运动规划器、VLA 策略与视觉伺服运行，三种后端均保持 80.6% 至 91.4% 成功率。",
    },
    {
      id: "faq-runtime-efficiency",
      question: "加入物理结果核验后，机器人完成任务会变慢吗？",
      answer:
        "不仅不会变慢，反而整体更快。虽然结果核验相对静态固定库带来少量推理时间（45.7 s vs 33.6 s），但复用已验证技能块使模型推理延迟较直接规划大幅下降 41.8%（45.7 s vs 78.5 s），并且通过及时止损减少了大量无效试错，取得全部方法中最低的物理执行耗时（87.6 s，对比直接规划 115.8 s、简单检索 102.7 s、固定库 107.5 s）和最少的物理动作尝试次数（8.2 次，图 6b）。",
    },
  ] as FaqItem[],
};

export function buildChineseMarkdown(siteUrl: string): string {
  const t1Rows = PAPER.tables.table1Benchmarks
    .map((r) => `| ${r.method} | ${r.libero.toFixed(1)} | ${r.liberoPlus.toFixed(1)} |`)
    .join("\n");

  const t2Rows = PAPER.tables.table2MatchedAndAblations
    .map((r) => `| ${r.method} | ${r.sr.toFixed(1)} | ${r.rec.toFixed(1)} | ${r.acq.toFixed(1)} |`)
    .join("\n");

  const t3Rows = PAPER.tables.table3ZeroShotTransfer
    .map(
      (r) =>
        `| ${r.setting} | ${r.full.toFixed(1)} | ${r.noPrior.toFixed(1)} | ${r.fixedLib.toFixed(1)} |`,
    )
    .join("\n");

  const t4Rows = PAPER.tables.table4Disturbances
    .map(
      (r) =>
        `| ${r.disturbance} | ${r.det.toFixed(1)} | ${r.recFull.toFixed(1)} | ${r.recNoCheck.toFixed(1)} | ${r.taskFull.toFixed(1)} | ${r.taskNoCheck.toFixed(1)} | ${r.tryFull.toFixed(1)} | ${r.tryNoCheck.toFixed(1)} |`,
    )
    .join("\n");

  const t5Rows = PAPER.tables.table5MemoryModes
    .map(
      (r) =>
        `| ${r.mode} | ${r.success.toFixed(1)} | ${r.repeatErr.toFixed(1)} | ${r.retain.toFixed(1)} |`,
    )
    .join("\n");

  const rtRows = PAPER.tables.fig6bRuntimeCost
    .map(
      (r) =>
        `| ${r.method} | ${r.inferenceS.toFixed(1)} | ${r.executionS.toFixed(1)} | ${r.acts.toFixed(1)} |`,
    )
    .join("\n");

  const symRows = [
    ["q, o_t, D", "q, o_t, ot, D", "操作任务 q、实时场景观测 o_t 与可选的少量专家演示证据 D"],
    ["B, M", "B, M, Skill Library, Experience Memory", "存储已准入技能块的版本化技能库 B，以及记录场景上下文、结果与失败诊断的经验记忆 M"],
    ["σ_j", "sigma_j, u_j, r_j^-, r_j^+, pred(j)", "Guide 提取的符号关系跃迁签名：参与物体角色 u_j、前置关系 r_j^-、结果关系 r_j^+ 与顺序前提 pred(j)（Eq. (1)）"],
    ["b_i", "b_i, g_i, S_i, rho_i, gamma_i, Pi_i, v_i, R_i", "类型化技能块契约：语义目标 g_i、适用范围 S_i、抽象策略 ρ_i、在线绑定函数 γ_i、兼容执行器 Π_i、物理核验器 v_i 与局部恢复 R_i（Eq. (2)）"],
    ["π ∈ Π_i", "pi in Pi_i, pi", "Act 选用的兼容机器人执行后端，如 VLA 策略、几何运动规划器或视觉伺服控制器"],
    ["p_k, v_i, (y, η)", "p_k, v_i, y, eta, pass, fail, inconclusive", "由核验器 v_i 按三值逻辑评估的物理结果谓词 p_k（Eq. (3)），返回判定 y ∈ {pass, fail, inconclusive} 及证据 η"],
    ["b'_i, ΔS_i, Δρ_i, Δv_i", "b'_i, Delta S_i, Delta rho_i, Delta v_i, Edit", "Evolve 执行的字段级修订，定向更新适用范围 ΔS_i、交互策略 Δρ_i 或结果核验器 Δv_i（Eq. (4)）"],
    ["V, V_old", "V, V_old, Vold", "用于把关技能准入与修订的留出验证状态集 V 及旧任务回归测试集 V_old"],
  ]
    .map(([s, a, m]) => `| ${s} | ${a} | ${m} |`)
    .join("\n");

  const relRows = [
    ["语言生成代码 / 价值图规划", "Code as Policies、VoxPoser、ReKep、ViperGPT", "提示 / 手工设计", "否", "否", "规划器 / Python", "否"],
    ["端到端通用 VLA 策略", "π₀、OpenVLA、OpenVLA-OFT、VLANeXt、InternVLA-A1.5、RT-H", "端到端训练", "否", "否", "单一策略", "权重重训"],
    ["单回合失败监控与纠偏", "Inner Monologue、SayPlan、Code-as-Monitor、Phoenix、InstructFlow、ViUniT", "任务特定", "否（单回合）", "二值 / 离线", "有限", "无持久化块修订"],
    ["技能库与反思型智能体记忆", "Reflexion、Voyager、SkillMemo、ASPIRE、Pyrua-real", "文本 / 轨迹记忆", "未验证脚本", "否", "部分", "无回归验证追加"],
    ["RoboApprentice（本文）", "RoboApprentice", "是（Guide 物体关系跃迁）", "是（七元组 Skill Block）", "是（pass / fail / inconclusive）", "是（规划器、VLA、视觉伺服）", "是（V 与 V_old 门控，免改权重）"],
  ]
    .map((cols) => `| ${cols.join(" | ")} |`)
    .join("\n");

  const eqBlocks = PAPER.equations
    .map(
      (eq) => `### ${eq.id} — ${eq.name}

\`\`\`math
${eq.latex}
\`\`\`

- 纯文本公式：\`${eq.plainText}\`（[HTML 锚点](${siteUrl}/zh/${eq.anchor})）`,
    )
    .join("\n\n");

  const refGroups: { title: string; keys: string[] }[] = [
    {
      title: "评估基准与 VLA 对比基线",
      keys: [
        "liu2023libero",
        "fei2025liberoplus",
        "kim2025openvlaoft",
        "wu2026vlanext",
        "internrobotics2026internvla",
      ],
    },
    {
      title: "语言引导与通用操作策略",
      keys: [
        "liang2022cap",
        "huang2023voxposer",
        "huang2024rekep",
        "suris2023vipergpt",
        "black2024pi0",
        "kim2024openvla",
        "belkhale2024rth",
      ],
    },
    {
      title: "失败检测与执行核验方法",
      keys: [
        "huang2022innermonologue",
        "rana2023sayplan",
        "zhou2025codeasmonitor",
        "xia2025phoenix",
        "chi2025instructflow",
        "panagopoulou2025viunit",
      ],
    },
    {
      title: "技能获取与持久化智能体记忆",
      keys: [
        "shinn2023reflexion",
        "wang2024voyager",
        "wang2026skillmemo",
        "lu2026aspire",
        "zhang2026skillcomp",
        "wang2026pyruareal",
      ],
    },
  ];
  const byKey = new Map(PAPER.citations.map((c) => [c.key, c]));
  const refList = refGroups
    .map((g) => {
      const lines = g.keys
        .map((k) => byKey.get(k))
        .filter((c): c is CitationEntry => Boolean(c))
        .map((c) =>
          c.url
            ? `- **${c.shortName}** (${c.authors}, ${c.year}): *${c.title}*. [${c.arxivId ?? c.venue}](${c.url})`
            : `- **${c.shortName}** (${c.authors}, ${c.year}): *${c.title}*. ${c.venue}.`,
        )
        .join("\n");
      return `### ${g.title}\n\n${lines}`;
    })
    .join("\n\n");

  const faqBlock = PAPER_ZH.faqs
    .map((f) => `### Q：${f.question}\n\n${f.answer}`)
    .join("\n\n");

  return `# ${PAPER_ZH.title}

- **英文标题：** ${PAPER_ZH.englishTitle}
- **中文网页：** ${siteUrl}/zh/ | **英文规范主站：** ${siteUrl}/
- **作者：** ${PAPER_ZH.authorDisplay} | **论文年份：** ${PAPER.year} | **更新时间：** ${PAPER.lastModified}
- **代码声明：** ${PAPER_ZH.codeStatement}
- **其他端点：** [llms.txt](${siteUrl}/llms.txt) | [paper.md](${siteUrl}/paper.md) | [paper-facts.json](${siteUrl}/paper-facts.json) | [paper-summary.json](${siteUrl}/paper-summary.json) | [roboapprentice.bib](${siteUrl}/roboapprentice.bib)

---

## 核心摘要与关键指标

${PAPER_ZH.abstract}

${PAPER_ZH.headlineMetrics.map((m) => `- **${m.value} — ${m.label}：** ${m.detail}`).join("\n")}

---

## 符号与 ASCII 别名速查表（[锚点](${siteUrl}/zh/#table-notation)）

| 符号 | ASCII / PDF 别名 | 在 RoboApprentice 中的含义 |
| :--- | :--- | :--- |
${symRows}

---

## 方法架构：围绕类型化 Skill Block 的五大模块（Eqs. (1)–(4) 与 Algorithm 1）

1. **Guide（Sec. 3.1）：** 从少量异构专家演示（遥操作、人类视频或教师策略）中提取接触、持握、支撑、包含等有序物体关系跃迁，剥离桌面坐标并编码为符号签名 σ_j = ⟨u_j, r_j^-, r_j^+, pred(j)⟩（Eq. (1)）。
2. **Build（Sec. 3.2）：** 分三阶段将对齐后的跃迁编译为类型化技能块 b_i = ⟨g_i, S_i, ρ_i, γ_i, Π_i, v_i, R_i⟩（Eq. (2)）：填充模板确保每个策略变量可感知且效果可观测、绑定兼容执行后端 Π_i、并在与教学不重叠的留出验证集 V 上通过检验后再准入技能库 B。
3. **Act（Sec. 3.3）：** 按拓扑依赖 pred(j) 检索满足当前观测作用域 S_i 的技能块，结合经验记忆 M 中的历史诊断规避失败路径，选择兼容执行器 π ∈ Π_i（VLA 策略、几何规划器或视觉伺服），在线计算绑定 γ_i(o_t) 并执行 ρ_i。
4. **Check（Sec. 3.4）：** 基于期望关系 r_j^+ 构建物理核验器 v_i，采用三值逻辑（Eq. (3)：pass / fail / inconclusive）：遮挡时返回 inconclusive 触发预算内补拍，谓词违背时触发有界局部恢复 R_i，并阻断未达标的下游步骤。
5. **Evolve（Sec. 3.5）：** 维护版本化技能库 B 与诊断经验记忆 M，执行定向字段修订 b'_i = Edit(b_i, ΔS_i, Δρ_i, Δv_i)（Eq. (4)），在留出验证集 V 与旧任务回归集 V_old 上共同门控（弃权按失败计分），全程不更新底层模型权重。

${eqBlocks}

### Algorithm 1

\`\`\`text
${PAPER.algorithm1}
\`\`\`

---

## 实验协议与评估指标

- **标准基准：** LIBERO（Spatial、Object、Goal、Long 四个套件）与 LIBERO-Plus（七类视觉与物理扰动），按套件或扰动类别等权平均；另对 10 条调味品搬运演示开展确定性视觉阶段分解验证（完整恢复全部 40/40 参考语义阶段与 20/20 抓取/释放效果），并在对象特定及 6–8 块库重载测试中确认 100% 重载可执行（试点相关任务完成率由 0/6 提升至 4/6）。
- **受控能力评估协议：** 5 个独立获取随机种子，涵盖 12 个获取任务族、8 个验证任务与 20 个未见探测任务（每任务 5 个初始状态）。所有对比智能体共享完全一致的底层模型快照、感知管线、执行工具、专家演示、初始场景以及单回合算力与交互预算；任务成功由独立仿真评测器判定，且探测评估绝不回写 B 或 M。
- **跨执行器可移植性：** 同一冻结技能块与物理核验器无缝运行于几何运动规划器、VLA 策略与视觉伺服控制器，三种后端均稳定维持 **80.6% 至 91.4%** 成功率。

---

## 核心实验结果（表 1–5 与图 1–6）

- **图 1（Figure 1，[锚点](${siteUrl}/zh/#fig-1)）：** RoboApprentice 闭环学习流程总览（1. 专家先验 → 2. 执行与核验 → 3. 技能演进与复用）。
- **图 2（Figure 2，[锚点](${siteUrl}/zh/#fig-2)）：** 系统四阶段架构图，展示 Guide、Build、Act、Check、Evolve 如何联动可升级 LLM、异构执行器、技能库与经验记忆。

### 表 1（Table 1）：LIBERO 与 LIBERO-Plus 基准对比（[锚点](${siteUrl}/zh/#table-1)）

RoboApprentice 在 LIBERO 上达 **99.9%**、在 LIBERO-Plus 上达 **92.4%**（较 InternVLA-A1.5 84.8% 高出 +7.6 pp，较 OpenVLA-OFT 71.4% 高出 +21.0 pp）。

| 方法 | LIBERO (%) ↑ | LIBERO-Plus (%) ↑ |
| :--- | :---: | :---: |
${t1Rows}

### 表 2（Table 2）：受控对比智能体架构与模块消融（5 种子均值，[锚点](${siteUrl}/zh/#table-2)）

SR 为未见任务成功率（%），Rec. 为受控扰动恢复率（%），Acq. 为单次获取物理尝试次数（上限 10 次）。

| 方法 | SR (%) ↑ | Rec. (%) ↑ | Acq. ↓ |
| :--- | :---: | :---: | :---: |
${t2Rows}

### 图 5（Figure 5）：持续技能增长与演示样本效率（[锚点](${siteUrl}/zh/#fig-5)）

- **持续累积与修订（图 5a）：** 技能库从 4 块扩至 20 块时，固定 4 块库停滞在 **61.6%**（表 2 为 61.8%），仅追加不修订在 **80.0%** 触顶，而 RoboApprentice 稳步攀升至 **88.4%**（领先仅追加基线 +8.4 pp）。
- **演示效率与交互成本（图 5b）：** 仅提供 **3 条专家演示**即可将未见任务成功率由 **69.4%** 提至 **87.8%**，物理获取尝试次数由 **8.3** 降至 **3.2**（降幅 61.4%），10 条演示逼近 **91.8%**（误差棒为 95% t 置信区间）。

### 表 3（Table 3）：3 条演示后的留出偏移零样本迁移（[锚点](${siteUrl}/zh/#table-3)）

随偏移难度增加，RoboApprentice 相对固定技能库的优势从新物体的 +21.2 pp（89.4% vs 68.2%）进一步拉大到联合偏移的 +30.8 pp（80.6% vs 49.8%）。

| 迁移设定 | 完整框架 (%) ↑ | 无专家先验 (%) ↑ | 固定技能库 (%) ↑ |
| :--- | :---: | :---: | :---: |
${t3Rows}

### 图 3 与 图 4：偏移场景定性对比与闭环恢复轨迹（[图 3](${siteUrl}/zh/#fig-3)、[图 4](${siteUrl}/zh/#fig-4)）

- **图 3（Figure 3）：** 在 Object-00（罐头入篮：教师 2.25/4.50/7.40 s vs RoboApprentice 9.50/15.00/26.30 s）与 Spatial-00（碗放盘上：教师 2.40/3.10/4.40 s vs RoboApprentice 5.25/7.35/12.90 s）中，保持子目标契约并在线调整腕部姿态、杯缘接触点与搬运路径。
- **图 4（Figure 4）：** 在 Spatial-09 上，初次尝试（5.00 s）抓空抬起将碗留在柜面（6.25 s），Check 立刻检测出持握关系缺失，触发 Act 重新靠近（8.50 s）、重抓抬起（11.25 s）、搬运（17.10 s）并稳妥放入盘中（19.95 s）。

### 表 4（Table 4）：三类受控扰动检测与恢复评估（[锚点](${siteUrl}/zh/#table-4)）

论文原始配对值（RoboApprentice / No Check）：漏抓 Rec. 88.0/45.0、Task 86.0/41.0、Try 1.3/2.4；物体偏移 Rec. 82.5/41.3、Task 78.8/36.3、Try 1.6/2.8；放置失败 Rec. 74.3/28.6、Task 71.4/24.3、Try 1.8/3.1。汇总恢复率由 **39.2% 提升至 82.4%**。

| 扰动类型 | 检出率 Det. (%) ↑ | 恢复率 Full (%) ↑ | 恢复率 No Check (%) ↑ | 任务成功率 Full (%) ↑ | 任务成功率 No Check (%) ↑ | 恢复尝试 Full ↓ | 恢复尝试 No Check ↓ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
${t4Rows}

### 表 5（Table 5）：经验记忆使用模式与回归门控对比（[锚点](${siteUrl}/zh/#table-5)）

经回归验证的修订将重复错误从 **22.4% 压缩至 7.8%**（-65.2%），旧任务保持率维持 **94.0%**；不经验证直接修订会导致旧任务保持率骤降至 **85.2%**。

| 更新模式 | 新任务成功率 (%) ↑ | 重复错误率 (%) ↓ | 旧任务保持率 (%) ↑ |
| :--- | :---: | :---: | :---: |
${t5Rows}

### 图 6（Figure 6）：固定库分步修订与运行耗时分析（[图 6](${siteUrl}/zh/#fig-6)、[耗时表](${siteUrl}/zh/#table-runtime)）

- **固定规模库分步修订（图 6a）：** 初始状态（成功率 **72.4%**、范围错误 **17.6%**、误通过 **18.4%**）→ 收紧范围（范围错误降至 **9.4%**）→ 修订抓取策略（成功率升至 **83.8%**）→ 收紧核验器（误通过降至 **3.8%**、范围错误 **8.2%**，最终成功率升至 **87.8%**，旧任务保持率稳守 **94.0%**）。
- **运行耗时与动作成本（图 6b）：** 复用已验证契约使模型推理耗时较直接规划降低 **41.8%**（45.7 s vs 78.5 s），物理执行耗时最短（**87.6 s**），动作尝试最少（**8.2** 次）。

| 方法 | 推理耗时 (s) ↓ | 物理执行耗时 (s) ↓ | 物理尝试次数 ↓ |
| :--- | :---: | :---: | :---: |
${rtRows}

---

## 与相关工作的定位对比（[锚点](${siteUrl}/zh/#table-related-work)）

| 范式 | 代表工作 | 专家先验抽象 | 类型化技能契约 | 三值物理核验 | 异构执行器兼容 | 回归验证持续演进 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
${relRows}

---

## 常见问题（FAQ）

${faqBlock}

---

## 引用格式（BibTeX）

\`\`\`bibtex
${PAPER.bibtex}
\`\`\`

## 参考文献（References）

${refList}
`;
}
