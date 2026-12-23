export interface MetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface InnovationItem {
  tag: string;
  title: string;
  summary: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SymbolEntry {
  symbol: string;
  asciiAliases: string[];
  meaning: string;
}

export interface EquationEntry {
  id: string;
  anchor: string;
  name: string;
  latex: string;
  plainText: string;
  plainEnglish: string;
}

export interface FigureSummary {
  id: string;
  anchor: string;
  shortRef: string;
  title: string;
  takeaway: string;
}

export interface RelatedWorkRow {
  paradigm: string;
  works: string;
  expertPriorAbstraction: string;
  typedSkillContract: string;
  threeValuedPhysicalCheck: string;
  heterogeneousExecutors: string;
  regressionValidatedEvolution: string;
}

export interface CitationEntry {
  key: string;
  shortName: string;
  title: string;
  authors: string;
  venue: string;
  arxivId?: string;
  year: number;
  url?: string;
}

export interface EvidenceComparison {
  claim: string;
  metric: string;
  baselineName: string;
  baselineValue: number;
  roboApprenticeValue: number;
  delta: number;
  unit: string;
  relativeChangePercent?: number;
  scope: string;
  source: string;
  anchor: string;
}

export const DEFAULT_SITE_URL = "https://roboapprentice.219214.xyz";

export function resolveSiteUrl(astroSite?: URL): string {
  const envSite = import.meta.env.SITE_URL as string | undefined;
  const rawOrigin = (envSite || astroSite?.toString() || DEFAULT_SITE_URL)
    .replace(/^http:\/\//i, "https://")
    .replace(/\/+$/, "");
  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
  if (base && base !== "/" && !rawOrigin.endsWith(base)) {
    return `${rawOrigin}${base}`;
  }
  return rawOrigin;
}

export const PAPER = {
  shortName: "RoboApprentice",
  title: "RoboApprentice: An Expert-Prior AI Agent Harness for Robot Skill Evolution",
  authorDisplay: "Anonymous Submission",
  bibtexAuthor: "Anonymous",
  year: "2026",
  sitePublished: "2026-12-23",
  lastModified: "2026-12-23",
  codeStatement: "Code will be publicly released.",
  keywords: [
    "RoboApprentice",
    "robot skill evolution",
    "expert-prior AI agent harness",
    "Skill Block",
    "Skill Library",
    "Experience Memory",
    "three-valued physical verification",
    "closed-loop robotic manipulation",
    "continual embodied learning",
    "regression-validated skill revision",
    "heterogeneous robot executors",
    "LIBERO",
    "LIBERO-Plus",
    "VLA",
    "zero-shot transfer",
    "failure detection and recovery",
  ],
  oneLinePitch:
    "RoboApprentice is an expert-prior AI agent harness that compiles brief demonstrations into typed, outcome-verified Skill Blocks and continually evolves them through a versioned Skill Library and regression-validated Experience Memory without updating foundation model weights.",
  metaDescription:
    "RoboApprentice: expert-prior AI agent harness for robot skill evolution. 99.9% on LIBERO, 92.4% on LIBERO-Plus, 61.6%->88.4% skill growth, 82.4% recovery.",
  abstract:
    "Robot agents can plan and execute manipulation tasks using language models and pretrained control tools. However, turning a successful episode into a reusable skill remains difficult. Raw trajectories embed scene-specific coordinates that fail when objects move, while text plans omit when a step applies and how to verify physical completion. We introduce RoboApprentice, an expert-prior agent harness that acquires, verifies, and refines manipulation skills across tasks. Our central idea is to represent each capability as a Skill Block, an executable contract that separates transferable task structure from runtime scene geometry and explicit outcome verification. Guide extracts ordered object-relation transitions from brief expert demonstrations, and Build compiles them into typed blocks validated on held-out states. During execution, Act binds each block to compatible robot executors in the current scene, while Check evaluates physical predicates to catch missed grasps or target shifts and direct local recovery. Evolve preserves validated blocks in a growing Skill Library and converts failure diagnoses from Experience Memory into verified skill revisions. RoboApprentice achieves 99.9% success on LIBERO and 92.4% on LIBERO-Plus. Continual skill accumulation raises unseen-task success from 61.6% to 88.4%, while outcome checking lifts recovery from 39.2% to 82.4% and validated revision cuts repeated errors from 22.4% to 7.8%. Code will be publicly released.",
  plainLanguageSummary:
    "Robot agents can solve isolated tabletop tasks with language models and pretrained controllers, yet turning one successful rollout into a reliable skill that works in new scenes remains hard: memorized trajectories break whenever objects move, while text instructions omit preconditions and physical completion checks. RoboApprentice bridges this gap by compiling brief expert demonstrations (teleoperation, human videos, or teacher rollouts) into typed Skill Blocks—executable contracts coupling a semantic goal, applicability scope, abstract strategy, live perception grounding, compatible executor backends (geometric planner, VLA policy, or visual servoing), a three-valued physical outcome verifier (pass / fail / inconclusive), and bounded local recovery. Five modules—Guide, Build, Act, Check, and Evolve—accumulate validated blocks in a versioned Skill Library and convert failure diagnoses from Experience Memory into regression-validated field edits without modifying foundation model weights. RoboApprentice achieves 99.9% on LIBERO and 92.4% on LIBERO-Plus (+7.6 pp over InternVLA-A1.5), climbs from 61.6% to 88.4% unseen-task success across 4 to 20 blocks, lifts disturbance recovery from 39.2% to 82.4%, and cuts repeated errors from 22.4% to 7.8% while maintaining 94.0% old-task retention.",
  mainContributions: [
    "Formulates expert-prior skill acquisition around typed Skill Blocks (b_i = <g_i, S_i, rho_i, gamma_i, Pi_i, v_i, R_i>) that decouple transferable object-relation task structure from runtime scene geometry and heterogeneous executor interfaces.",
    "Introduces outcome-verified execution through three-valued physical predicates (pass, fail, inconclusive) that connect heterogeneous robot backends (geometric planners, VLA policies, visual servoing) to subgoal gating and bounded local recovery.",
    "Develops persistent skill evolution via versioned Skill Library accumulation and regression-validated field-level contract revisions (Edit(b_i, Delta S_i, Delta rho_i, Delta v_i)) driven by diagnostic Experience Memory without updating underlying model weights.",
  ],
  fiveModules: [
    {
      name: "Guide",
      sec: "Sec. 3.1",
      summary:
        "Extracts ordered physical object-relation transitions (contact, possession, support, containment) from brief heterogeneous expert demonstrations into symbolic signatures σ_j = ⟨u_j, r_j^-, r_j^+, pred(j)⟩ (Eq. (1)), stripping scene-specific coordinates.",
    },
    {
      name: "Build",
      sec: "Sec. 3.2",
      summary:
        "Compiles aligned transitions into typed Skill Blocks b_i = ⟨g_i, S_i, ρ_i, γ_i, Π_i, v_i, R_i⟩ (Eq. (2)) in three stages: template population with observable effects, compatible backend binding, and held-out validation before admission into B.",
    },
    {
      name: "Act",
      sec: "Sec. 3.3",
      summary:
        "Retrieves applicable blocks from B, orders them topologically by pred(j), consults diagnoses in M to avoid failed approaches, selects a compatible executor π ∈ Π_i (VLA, geometric planner, or visual servo), grounds γ_i(o_t), and executes ρ_i.",
    },
    {
      name: "Check",
      sec: "Sec. 3.4",
      summary:
        "Evaluates calibrated physical outcome predicates v_i using three-valued logic (Eq. (3): pass, fail, inconclusive), prompting fresh observation on occlusion and bounded local recovery R_i on contradicted predicates before downstream blocks run.",
    },
    {
      name: "Evolve",
      sec: "Sec. 3.5",
      summary:
        "Maintains versioned Skill Library B and diagnostic Experience Memory M, applying targeted edits b'_i = Edit(b_i, ΔS_i, Δρ_i, Δv_i) (Eq. (4)) gated by both new validation states V and regression set V_old (counting scope abstentions as failures).",
    },
  ],
  experimentalSetup: {
    benchmarks:
      "LIBERO (spatial, object, goal, and long-horizon suites) and LIBERO-Plus (seven visual and physical perturbation categories); success rates average suites or perturbation categories equally.",
    visualDecompositionAndReload:
      "Deterministic visual stage decomposition evaluated across 10 condiment-transfer demonstrations (recovering all 40/40 reference semantic stages and 20/20 acquisition and release effects), plus block persistence across reload in object-specific and 6-to-8-block library trials (100% executable after reload; pilot related-task completion lifted from 0/6 to 4/6).",
    controlledCapabilityProtocol:
      "Five independent acquisition seeds across 12 acquisition families, 8 validation tasks, and 20 unseen probe tasks with 5 initial states each. All matched agents share the identical foundation model snapshot, perception pipeline, execution tools, expert demonstrations, initial scenes, and per-episode compute and interaction budgets. Task success is scored by an independent simulator evaluator (not the agent's internal verifier), and probe evaluations never write back to B or M.",
    executorPortability:
      "Same frozen Skill Block and physical outcome verifier evaluated across a geometric planner, a VLA policy, and visual servoing, sustaining 80.6% to 91.4% success across all three backends without modifying the semantic contract or verifier.",
    metrics: [
      "Benchmark mean task success rate (%) on LIBERO and LIBERO-Plus",
      "Unseen-task success rate (SR, %) across 5 seeds on 20 unseen probe tasks",
      "Disturbance recovery rate (Rec., %) and failure detection rate (Det., %) under controlled perturbations",
      "Physical acquisition attempts per task (Acq., capped at 10) and recovery attempts (Try)",
      "Repeated error rate (%) and old-task retention (%) under Experience Memory revision modes",
      "Inference latency (s), physical execution time (s), and physical action attempts per task",
    ],
  },
  headlineMetrics: [
    {
      value: "99.9%",
      label: "LIBERO Benchmark Success",
      detail:
        "Highest mean success across LIBERO suites, outperforming InternVLA-A1.5 (98.9%), VLANeXt (97.4%), and OpenVLA-OFT (97.1%)",
    },
    {
      value: "92.4%",
      label: "LIBERO-Plus Perturbation SR",
      detail:
        "+7.6 pp over InternVLA-A1.5 (84.8%) and +21.0 pp over OpenVLA-OFT (71.4%) across 7 visual & physical shifts",
    },
    {
      value: "61.6% → 88.4%",
      label: "Continual Skill Growth (4→20 Blocks)",
      detail:
        "+26.8 pp unseen-task lift across 5 seeds, beating Fixed library (61.8%) by +26.6 pp and Append-only (80.0%) by +8.4 pp",
    },
    {
      value: "39.2% → 82.4%",
      label: "Outcome-Verified Recovery",
      detail:
        "Three-valued Check detects 94.3% missed grasps, 91.7% displacements & 88.6% failed placements (+43.2 pp pooled recovery)",
    },
    {
      value: "22.4% → 7.8%",
      label: "Repeated Errors Cut (-65.2%)",
      detail:
        "Regression-validated memory revision slashes repeated errors while holding old-task retention at 94.0% (vs 85.2% unvalidated)",
    },
    {
      value: "-41.8%",
      label: "Lower Model Latency & Fastest Execution",
      detail:
        "45.7 s inference vs 78.5 s Direct planning; shortest execution (87.6 s vs 115.8 s) and fewest physical attempts (8.2 vs 13.6)",
    },
  ] as MetricItem[],
  innovations: [
    {
      tag: "Executable Skill Contracts",
      title: "Typed Skill Blocks Decouple Task Logic from Scene Geometry",
      summary:
        "Rather than caching brittle joint trajectories or unconstrained text scripts, each Skill Block b_i = ⟨g_i, S_i, ρ_i, γ_i, Π_i, v_i, R_i⟩ pairs invariant object-relation subgoals with live perception grounding γ_i(o_t), enabling 80.6% zero-shot joint-shift transfer (+30.8 pp over fixed libraries) and 80.6%–91.4% portability across geometric planners, VLA policies, and visual servoing.",
    },
    {
      tag: "3-Demo Sample Efficiency",
      title: "Heterogeneous Expert Priors Slash Physical Trial-and-Error",
      summary:
        "Guide ingests teleoperation trajectories, human videos, or teacher rollouts into invariant semantic transitions σ_j = ⟨u_j, r_j^-, r_j^+, pred(j)⟩. Just three demonstrations lift unseen-task success from 69.4% to 87.8% while cutting physical acquisition attempts by 61.4% (from 8.3 down to 3.2), reaching 91.8% at 10 demonstrations.",
    },
    {
      tag: "Three-Valued Physical Check",
      title: "Explicit Outcome Predicates Separate Real Completion from Occlusion & Slip",
      summary:
        "Check evaluates physical predicates using three-valued logic (pass, fail, inconclusive)—requesting a fresh view under brief occlusion instead of aborting, while triggering bounded local recovery R_i upon empty lifts or shifts. This boosts pooled disturbance recovery from 39.2% to 82.4% and catches 94.3% of missed grasps.",
    },
    {
      tag: "Regression-Gated Evolution",
      title: "Weight-Free Continual Self-Improvement Without Catastrophic Forgetting",
      summary:
        "Evolve performs targeted field-level edits b'_i = Edit(b_i, ΔS_i, Δρ_i, Δv_i) validated against both new failure states V and regression set V_old (counting scope abstentions as failures). Validated edits cut repeated errors from 22.4% to 7.8%, lift fixed-library success from 72.4% to 87.8%, and preserve 94.0% old-task retention with zero backbone weight updates.",
    },
  ] as InnovationItem[],
  symbolGlossary: [
    {
      symbol: "q, o_t, D",
      asciiAliases: ["q", "o_t", "ot", "D", "mathcal{D}"],
      meaning: "Manipulation task q, live scene observation o_t, and optional brief expert demonstration evidence D.",
    },
    {
      symbol: "B, M",
      asciiAliases: ["B", "M", "mathcal{B}", "mathcal{M}"],
      meaning: "Persistent versioned Skill Library B storing admitted Skill Blocks, and diagnostic Experience Memory M logging execution context, outcomes, and failure diagnoses.",
    },
    {
      symbol: "σ_j",
      asciiAliases: ["sigma_j", "u_j", "r_j^-", "r_j^+", "pred(j)"],
      meaning: "Symbolic transition signature extracted by Guide: participating object roles u_j, preceding relation r_j^-, resulting physical relation r_j^+, and ordering prerequisites pred(j) (Eq. (1)).",
    },
    {
      symbol: "b_i",
      asciiAliases: ["b_i", "g_i", "S_i", "rho_i", "gamma_i", "Pi_i", "v_i", "R_i"],
      meaning: "Typed Skill Block contract: semantic goal g_i, applicability scope S_i, abstract interaction strategy ρ_i, live grounding function γ_i, compatible executors Π_i, physical verifier v_i, and bounded local recovery R_i (Eq. (2)).",
    },
    {
      symbol: "π ∈ Π_i",
      asciiAliases: ["pi in Pi_i", "pi"],
      meaning: "Compatible robot execution backend selected by Act—such as a VLA policy, geometric motion planner, or visual servo controller.",
    },
    {
      symbol: "p_k, v_i, (y, η)",
      asciiAliases: ["p_k", "v_i", "y", "eta", "pass", "fail", "inconclusive"],
      meaning: "Required physical outcome predicates p_k evaluated by verifier v_i under three-valued logic (Eq. (3)), returning verdict y ∈ {pass, fail, inconclusive} and diagnostic evidence η.",
    },
    {
      symbol: "b'_i, ΔS_i, Δρ_i, Δv_i",
      asciiAliases: ["b'_i", "Delta S_i", "Delta rho_i", "Delta v_i", "Edit"],
      meaning: "Field-level Skill Block revision produced by Evolve modifying applicability scope ΔS_i, strategy Δρ_i, or outcome verifier Δv_i (Eq. (4)).",
    },
    {
      symbol: "V, V_old",
      asciiAliases: ["V", "V_old", "Vold"],
      meaning: "Held-out acquisition validation states V and regression test suite V_old of previously mastered tasks used to gate block admission and revision.",
    },
  ] as SymbolEntry[],
  equations: [
    {
      id: "Eq. (1)",
      anchor: "#eq-1",
      name: "Symbolic Object-Relation Transition Signature (Guide)",
      latex: "\\sigma_j = \\langle u_j, r_j^-, r_j^+, \\operatorname{pred}(j) \\rangle",
      plainText: "sigma_j = <u_j, r_j^-, r_j^+, pred(j)>",
      plainEnglish: "Guide abstracts each persistent object-relation transition into participating object roles u_j, preceding physical relation r_j^-, resulting relation r_j^+, and ordering prerequisites pred(j).",
    },
    {
      id: "Eq. (2)",
      anchor: "#eq-2",
      name: "Typed Skill Block Contract (Build)",
      latex: "b_i = \\langle g_i, \\mathcal{S}_i, \\rho_i, \\gamma_i, \\Pi_i, v_i, \\mathcal{R}_i \\rangle",
      plainText: "b_i = <g_i, S_i, rho_i, gamma_i, Pi_i, v_i, R_i>",
      plainEnglish: "Build compiles aligned transitions into a seven-field executable contract coupling semantic goal g_i, operating scope S_i, abstract strategy ρ_i, live grounding γ_i, compatible executors Π_i, physical verifier v_i, and bounded local recovery R_i.",
    },
    {
      id: "Eq. (3)",
      anchor: "#eq-3",
      name: "Three-Valued Physical Outcome Verification (Check)",
      latex: "v_i = \\begin{cases} \\text{fail}, & \\text{some } p_k \\text{ is contradicted,} \\\\ \\text{pass}, & \\text{every } p_k \\text{ is supported,} \\\\ \\text{inconclusive}, & \\text{otherwise.} \\end{cases}",
      plainText: "v_i = fail if some p_k is contradicted; pass if every p_k is supported; inconclusive otherwise",
      plainEnglish: "Check evaluates required physical predicates p_k under three-valued logic so transient occlusion yields inconclusive (triggering re-observation) rather than a false abort, while contradicted predicates invoke bounded recovery.",
    },
    {
      id: "Eq. (4)",
      anchor: "#eq-4",
      name: "Targeted Field-Level Skill Revision (Evolve)",
      latex: "b'_i = \\operatorname{Edit}(b_i, \\Delta \\mathcal{S}_i, \\Delta \\rho_i, \\Delta v_i)",
      plainText: "b'_i = Edit(b_i, Delta S_i, Delta rho_i, Delta v_i)",
      plainEnglish: "Evolve edits targeted contract components—tightening applicability conditions ΔS_i, refining interaction strategy Δρ_i, or strengthening physical verification Δv_i—and admits updates only after passing V and regression suite V_old.",
    },
  ] as EquationEntry[],
  algorithm1: `Algorithm 1: Expert-guided acquisition and skill revision
Require: Task q, evidence D, library B, memory M
Require: Acquisition validation V, regression set V_old
 1: C ← Build(Guide(D))
 2: B ← Admit(B, C, V)
 3: while task unfinished and budget remains do
 4:     Observe o; retrieve applicable blocks from B
 5:     Retrieve relevant diagnoses from M
 6:     Select b and compatible executor π
 7:     (o', ε) ← Act(π, γ_b(o), ρ_b)
 8:     (y, η) ← Check(v_b, o, o', ε)
 9:     Record context, outcome y, and evidence η
10:     if y = pass then
11:         Advance to the next semantic subgoal
12:     else if y = inconclusive then
13:         Request fresh observation within budget
14:     else
15:         Recover, replan, request guidance, or stop
16:     end if
17: end while
18: M ← StoreDiagnoses(M, trace)
19: C' ← ProposeEdits(B, M)
20: B ← ValidateAndVersion(B, C', V, V_old)
21: return (B, M)`,
  figureSummaries: [
    {
      id: "Fig. 1",
      anchor: "#fig-1",
      shortRef: "Figure 1",
      title: "Overview of the RoboApprentice learning loop",
      takeaway:
        "Three-stage closed loop: (1) Expert prior extracts transferable structure from teleoperation, human video, or teacher AI model; (2) Act & verify grounds steps in live scenes, checks physical outcomes, and triggers local re-observation/adjustment upon error; (3) Skills evolve into a persistent Skill Library for future tasks.",
    },
    {
      id: "Fig. 2",
      anchor: "#fig-2",
      shortRef: "Figure 2",
      title: "Architecture of RoboApprentice",
      takeaway:
        "Five modules across four stages: Guide & Build compile few demonstrations into reusable Skill Blocks; AI Agent uses upgradable LLMs with Skill Library and Experience Memory to dispatch plans over heterogeneous executors (VLA, Code, Planner); Execution & Verification checks observed physical effects; Self Improvement updates the Skill Library and Experience Memory via validated revisions.",
    },
    {
      id: "Fig. 3",
      anchor: "#fig-3",
      shortRef: "Figure 3",
      title: "Qualitative comparison between expert demonstrations and autonomous execution under shifted conditions",
      takeaway:
        "On Object-00 (Can into basket: Teacher 2.25/4.50/7.40 s vs RoboApprentice 9.50/15.00/26.30 s) and Spatial-00 (Bowl onto plate: Teacher 2.40/3.10/4.40 s vs RoboApprentice 5.25/7.35/12.90 s), RoboApprentice preserves the demonstrated Acquire-Lift-Place contract while adapting wrist orientation, rim contact points, and transport paths to shifted scenes.",
    },
    {
      id: "Fig. 4",
      anchor: "#fig-4",
      shortRef: "Figure 4",
      title: "Closed-loop failure detection and recovery on Spatial-09",
      takeaway:
        "Six chronological steps on Spatial-09: Initial attempt (5.00 s) leaves the bowl on the cabinet and lifts an empty gripper (6.25 s); Check flags the missing possession relation, prompting Act to re-approach (8.50 s), regrasp and lift (11.25 s), transport (17.10 s), and place the bowl cleanly on the plate (19.95 s).",
    },
    {
      id: "Fig. 5",
      anchor: "#fig-5",
      shortRef: "Figure 5",
      title: "Skill accumulation and expert demonstration efficiency across five independent seeds",
      takeaway:
        "(a) Growing the Skill Library from 4 to 20 blocks lifts RoboApprentice unseen-task success from 61.6% to 88.4%, outperforming fixed-library (61.6%/61.8%) and append-only (80.0%) by +8.4 pp via Evolve's validated revisions. (b) Adding just 3 demonstrations raises success from 69.4% to 87.8% and cuts acquisition attempts from 8.3 to 3.2, approaching 91.8% at 10 demonstrations (95% t-CIs).",
    },
    {
      id: "Fig. 6",
      anchor: "#fig-6",
      shortRef: "Figure 6",
      title: "Iterative skill revision and runtime cost analysis",
      takeaway:
        "(a) On a fixed-size library, stepwise contract edits (Initial -> Narrow scope -> Revise strategy -> Revise verifier) cut scope error from 17.6% to 9.4% (8.2% final), slash false passes from 18.4% to 3.8%, and lift future-task success from 72.4% to 83.8% to 87.8% while holding old-task retention at 94.0%. (b) Runtime comparison: RoboApprentice achieves 45.7 s inference (-41.8% vs 78.5 s Direct planning), shortest execution at 87.6 s (vs 115.8 s / 102.7 s / 107.5 s), and fewest physical attempts at 8.2 (vs 13.6 / 10.4 / 11.7).",
    },
  ] as FigureSummary[],
  tables: {
    table1Benchmarks: [
      { method: "OpenVLA-OFT", libero: 97.1, liberoPlus: 71.4 },
      { method: "VLANeXt", libero: 97.4, liberoPlus: 84.5 },
      { method: "InternVLA-A1.5", libero: 98.9, liberoPlus: 84.8 },
      { method: "RoboApprentice (ours)", libero: 99.9, liberoPlus: 92.4 },
    ],
    table2MatchedAndAblations: [
      { method: "Direct planning", group: "Matched agent", sr: 57.6, rec: 45.3, acq: 7.9 },
      { method: "Fixed script", group: "Matched agent", sr: 53.0, rec: 34.6, acq: 8.2 },
      { method: "Simple retrieval", group: "Matched agent", sr: 66.6, rec: 53.5, acq: 6.4 },
      { method: "Fixed library", group: "Matched agent", sr: 61.8, rec: 50.6, acq: 6.7 },
      { method: "No expert prior", group: "Ablation", sr: 69.4, rec: 61.4, acq: 8.3 },
      { method: "No Check", group: "Ablation", sr: 70.6, rec: 39.2, acq: 5.8 },
      { method: "No Skill Library", group: "Ablation", sr: 64.0, rec: 59.5, acq: 7.0 },
      { method: "No Experience Memory", group: "Ablation", sr: 78.8, rec: 70.6, acq: 4.3 },
      { method: "RoboApprentice", group: "Full harness", sr: 88.4, rec: 82.4, acq: 3.2 },
    ],
    table3ZeroShotTransfer: [
      { setting: "New object", full: 89.4, noPrior: 74.2, fixedLib: 68.2 },
      { setting: "New scene", full: 87.6, noPrior: 71.6, fixedLib: 65.4 },
      { setting: "New composition", full: 85.2, noPrior: 66.4, fixedLib: 58.6 },
      { setting: "Joint shift", full: 80.6, noPrior: 59.0, fixedLib: 49.8 },
    ],
    table4Disturbances: [
      {
        disturbance: "Missed grasp",
        det: 94.3,
        recFull: 88.0,
        recNoCheck: 45.0,
        taskFull: 86.0,
        taskNoCheck: 41.0,
        tryFull: 1.3,
        tryNoCheck: 2.4,
      },
      {
        disturbance: "Displacement",
        det: 91.7,
        recFull: 82.5,
        recNoCheck: 41.3,
        taskFull: 78.8,
        taskNoCheck: 36.3,
        tryFull: 1.6,
        tryNoCheck: 2.8,
      },
      {
        disturbance: "Failed place",
        det: 88.6,
        recFull: 74.3,
        recNoCheck: 28.6,
        taskFull: 71.4,
        taskNoCheck: 24.3,
        tryFull: 1.8,
        tryNoCheck: 3.1,
      },
    ],
    table5MemoryModes: [
      { mode: "Write only", success: 78.8, repeatErr: 22.4, retain: 94.2 },
      { mode: "Read diagnostics", success: 83.2, repeatErr: 14.2, retain: 93.8 },
      { mode: "Revise + validate", success: 87.6, repeatErr: 7.8, retain: 94.0 },
      { mode: "Revise, no validation", success: 84.4, repeatErr: 11.6, retain: 85.2 },
    ],
    fig6bRuntimeCost: [
      { method: "Direct planning", inferenceS: 78.5, executionS: 115.8, acts: 13.6 },
      { method: "Simple retrieval", inferenceS: 39.8, executionS: 102.7, acts: 10.4 },
      { method: "Fixed library", inferenceS: 33.6, executionS: 107.5, acts: 11.7 },
      { method: "RoboApprentice", inferenceS: 45.7, executionS: 87.6, acts: 8.2 },
    ],
  },
  relatedWorkComparison: [
    {
      paradigm: "Language-to-code / value-map planners",
      works: "Code as Policies, VoxPoser, ReKep, ViperGPT",
      expertPriorAbstraction: "Prompted / manual",
      typedSkillContract: "No",
      threeValuedPhysicalCheck: "No",
      heterogeneousExecutors: "Planner / Python",
      regressionValidatedEvolution: "No",
    },
    {
      paradigm: "Generalist visuomotor VLA policies",
      works: "π₀, OpenVLA, OpenVLA-OFT, VLANeXt, InternVLA-A1.5, RT-H",
      expertPriorAbstraction: "End-to-end training",
      typedSkillContract: "No",
      threeValuedPhysicalCheck: "No",
      heterogeneousExecutors: "Single policy",
      regressionValidatedEvolution: "Weight retraining",
    },
    {
      paradigm: "Single-episode failure monitors & repair",
      works: "Inner Monologue, SayPlan, Code-as-Monitor, Phoenix, InstructFlow, ViUniT",
      expertPriorAbstraction: "Task-specific",
      typedSkillContract: "No (per-episode)",
      threeValuedPhysicalCheck: "Binary / offline",
      heterogeneousExecutors: "Limited",
      regressionValidatedEvolution: "No persistent block revision",
    },
    {
      paradigm: "Skill libraries & reflective agent memory",
      works: "Reflexion, Voyager, SkillMemo, ASPIRE, Pyrua-real",
      expertPriorAbstraction: "Text / rollout memory",
      typedSkillContract: "Unverified scripts",
      threeValuedPhysicalCheck: "No",
      heterogeneousExecutors: "Partial",
      regressionValidatedEvolution: "Unvalidated append / reflection",
    },
    {
      paradigm: "RoboApprentice (Ours)",
      works: "RoboApprentice",
      expertPriorAbstraction: "Yes (Guide: object relations)",
      typedSkillContract: "Yes (7-field Skill Block)",
      threeValuedPhysicalCheck: "Yes (pass / fail / inconclusive)",
      heterogeneousExecutors: "Yes (Planner, VLA, Visual Servo)",
      regressionValidatedEvolution: "Yes (V & V_old gated, weight-free)",
    },
  ] as RelatedWorkRow[],
  faqs: [
    {
      id: "faq-core-problem",
      question: "What core problem does RoboApprentice solve in robotic manipulation?",
      answer:
        "RoboApprentice solves the difficulty of turning successful robot episodes into reusable, transferable skills. Raw trajectories embed scene-specific poses and wrist motions tied to one tabletop layout that break immediately when objects shift, whereas plain natural-language plans omit applicability preconditions and physical outcome verification (allowing silent errors such as lifting an empty gripper). RoboApprentice encodes each capability as a typed Skill Block that decouples transferable object-relation logic from runtime scene geometry and explicit physical verification.",
    },
    {
      id: "faq-skill-block",
      question: "What is a Skill Block in RoboApprentice?",
      answer:
        "A Skill Block is a typed, seven-field executable contract b_i = <g_i, S_i, rho_i, gamma_i, Pi_i, v_i, R_i> (Eq. (2)) compiled by Build from aligned expert object-relation transitions. It couples a semantic goal (g_i), valid operating conditions (S_i), an abstract interaction strategy (rho_i), a live perception grounding function (gamma_i), compatible robot execution backends (Pi_i), a physical outcome verifier (v_i), and bounded local recovery options (R_i).",
    },
    {
      id: "faq-five-modules",
      question: "How do RoboApprentice's five modules (Guide, Build, Act, Check, Evolve) work together?",
      answer:
        "Guide extracts ordered, scene-invariant object-relation transitions (contact, possession, support, containment) from brief demonstrations. Build compiles aligned transitions into typed Skill Blocks validated on held-out states V before library admission. Act retrieves applicable blocks in topological order, consults Experience Memory diagnoses, binds live geometry via gamma_i(o_t), and dispatches to a compatible executor. Check evaluates three-valued physical predicates to confirm completion, request fresh observations under occlusion, or trigger local recovery R_i. Evolve grows the versioned Skill Library B and converts repeated diagnoses in Experience Memory M into regression-validated contract revisions.",
    },
    {
      id: "faq-libero-results",
      question: "How does RoboApprentice perform on LIBERO and LIBERO-Plus compared with strong VLA models?",
      answer:
        "On standard benchmarks (Table 1), RoboApprentice achieves 99.9% mean success on LIBERO (surpassing InternVLA-A1.5 at 98.9%, VLANeXt at 97.4%, and OpenVLA-OFT at 97.1%) and 92.4% on LIBERO-Plus across seven visual and physical perturbations—outperforming InternVLA-A1.5 (84.8%) by +7.6 percentage points and OpenVLA-OFT (71.4%) by +21.0 percentage points because Guide separates invariant task contracts from Act's live scene grounding.",
    },
    {
      id: "faq-continual-growth",
      question: "Why does RoboApprentice outperform both fixed libraries and append-only skill accumulation?",
      answer:
        "As the Skill Library expands from 4 to 20 blocks (Fig. 5a), an immutable 4-block fixed library stalls near 61.6% (61.8% in Table 2) and append-only accumulation without revision plateaus at 80.0% because weak initial scopes and permissive verifiers remain frozen in the repertoire. RoboApprentice climbs steadily from 61.6% to 88.4% (+8.4 pp over append-only) because Evolve continuously repairs flawed scopes, strategies, and outcome verifiers through regression-gated edits.",
    },
    {
      id: "faq-three-valued-check",
      question: "Why does Check use three-valued logic (pass, fail, inconclusive) instead of binary pass/fail?",
      answer:
        "In physical manipulation, a robot gripper can transiently block the camera view without the skill actually failing. Three-valued logic (Eq. (3)) separates contradicted predicates (fail) from unobserved or occluded evidence (inconclusive), prompting Act to request a fresh observation within budget instead of triggering unnecessary aborts. Under controlled disturbances (Table 4), Check detects 94.3% of missed grasps, 91.7% of object displacements, and 88.6% of failed placements, lifting pooled recovery from 39.2% without Check to 82.4%.",
    },
    {
      id: "faq-regression-gating",
      question: "How does Evolve prevent catastrophic forgetting and scope gaming without updating model weights?",
      answer:
        "Evolve applies targeted field-level edits b'_i = Edit(b_i, Delta S_i, Delta rho_i, Delta v_i) (Eq. (4)) and evaluates every candidate against the prior block version on both new acquisition states V and a regression suite of previously mastered tasks V_old—counting scope abstentions as failures so candidates cannot boost scores merely by abstaining. In Table 5, validated revision lifts future-task success from 78.8% to 87.6% and cuts repeated errors from 22.4% to 7.8% while preserving 94.0% old-task retention, whereas removing validation causes retention to drop sharply to 85.2%.",
    },
    {
      id: "faq-demo-efficiency-and-transfer",
      question: "How many demonstrations does RoboApprentice need, and can skills transfer across objects, scenes, and robot executors?",
      answer:
        "Just three expert demonstrations per task family raise unseen-task success from 69.4% (zero demos) to 87.8% while cutting physical acquisition attempts by 61.4% from 8.3 to 3.2 (approaching 91.8% at 10 demos, Fig. 5b). After three demonstrations (Table 3), RoboApprentice achieves 89.4% zero-shot transfer on new objects, 87.6% on new scenes, 85.2% on new compositions, and 80.6% under joint shift (+30.8 pp over fixed libraries). Furthermore, the same frozen Skill Block and verifier transfer across a geometric planner, a VLA policy, and visual servoing, sustaining 80.6% to 91.4% success.",
    },
    {
      id: "faq-runtime-efficiency",
      question: "Does adding physical outcome verification slow down task execution?",
      answer:
        "No—overall task execution is significantly faster. While outcome checking adds modest inference overhead relative to static fixed libraries (45.7 s vs 33.6 s), reusing validated Skill Blocks reduces model inference latency by 41.8% relative to direct planning (45.7 s vs 78.5 s) and prevents wasted trial-and-error rollouts, achieving the shortest physical execution time at 87.6 s (vs 115.8 s direct planning, 102.7 s simple retrieval, and 107.5 s fixed library) with only 8.2 physical action attempts per task (Fig. 6b).",
    },
  ] as FaqItem[],
  bibtex: `@inproceedings{anonymous2026roboapprentice,
  title     = {RoboApprentice: An Expert-Prior AI Agent Harness for Robot Skill Evolution},
  author    = {Anonymous},
  year      = {2026},
  note      = {Code will be publicly released}
}`,
  citations: [
    {
      key: "liu2023libero",
      shortName: "LIBERO",
      title: "LIBERO: Benchmarking knowledge transfer for lifelong robot learning",
      authors: "Bo Liu et al.",
      venue: "2023",
      year: 2023,
    },
    {
      key: "fei2025liberoplus",
      shortName: "LIBERO-Plus",
      title: "LIBERO-Plus: In-depth robustness analysis of vision-language-action models",
      authors: "Senyu Fei, Siyin Wang, Junhao Shi, Zihao Dai, Jikun Cai, Pengfang Qian, Li Ji, Xinzhe He, Shiduo Zhang, Zhaoye Fei, Jinlan Fu, Jingjing Gong, and Xipeng Qiu",
      venue: "arXiv preprint arXiv:2510.13626",
      arxivId: "arXiv:2510.13626",
      year: 2025,
      url: "https://arxiv.org/abs/2510.13626",
    },
    {
      key: "kim2025openvlaoft",
      shortName: "OpenVLA-OFT",
      title: "Fine-tuning vision-language-action models: Optimizing speed and success",
      authors: "Moo Jin Kim, Chelsea Finn, and Percy Liang",
      venue: "arXiv preprint arXiv:2502.19645",
      arxivId: "arXiv:2502.19645",
      year: 2025,
      url: "https://arxiv.org/abs/2502.19645",
    },
    {
      key: "wu2026vlanext",
      shortName: "VLANeXt",
      title: "VLANeXt: Recipes for building strong VLA models",
      authors: "Xiao-Ming Wu, Bin Fan, Kang Liao, Jian-jian Jiang, Runze Yang, Yihang Luo, Zhonghua Wu, Wei-Shi Zheng, and Chen Change Loy",
      venue: "arXiv preprint arXiv:2602.18532",
      arxivId: "arXiv:2602.18532",
      year: 2026,
      url: "https://arxiv.org/abs/2602.18532",
    },
    {
      key: "internrobotics2026internvla",
      shortName: "InternVLA-A1.5",
      title: "InternVLA-A1.5-Libero: Model card and benchmark results",
      authors: "InternRobotics",
      venue: "Accessed September 15, 2026",
      year: 2026,
    },
    {
      key: "liang2022cap",
      shortName: "Code as Policies",
      title: "Code as policies: Language model programs for embodied control",
      authors: "Jacky Liang, Wenlong Huang, Fei Xia, Peng Xu, Karol Hausman, Brian Ichter, Pete Florence, and Andy Zeng",
      venue: "2022",
      year: 2022,
    },
    {
      key: "huang2023voxposer",
      shortName: "VoxPoser",
      title: "VoxPoser: Composable 3d value maps for robotic manipulation with language models",
      authors: "Wenlong Huang, Chen Wang, Ruohan Zhang, Yunzhu Li, Jiajun Wu, and Li Fei-Fei",
      venue: "2023",
      year: 2023,
    },
    {
      key: "huang2024rekep",
      shortName: "ReKep",
      title: "ReKep: Spatio-temporal reasoning of relational keypoint constraints for robotic manipulation",
      authors: "Wenlong Huang, Chen Wang, Yunzhu Li, Ruohan Zhang, and Li Fei-Fei",
      venue: "2024",
      year: 2024,
    },
    {
      key: "suris2023vipergpt",
      shortName: "ViperGPT",
      title: "ViperGPT: Visual inference via python execution for reasoning",
      authors: "Dídac Surís, Sachit Menon, and Carl Vondrick",
      venue: "ICCV 2023, pp. 11888–11898",
      year: 2023,
    },
    {
      key: "black2024pi0",
      shortName: "π₀",
      title: "π₀: A vision-language-action flow model for general robot control",
      authors: "Kevin Black, Noah Brown, Danny Driess, et al.",
      venue: "2024",
      year: 2024,
    },
    {
      key: "kim2024openvla",
      shortName: "OpenVLA",
      title: "OpenVLA: An open-source vision-language-action model",
      authors: "Moo Jin Kim et al.",
      venue: "2024",
      year: 2024,
    },
    {
      key: "belkhale2024rth",
      shortName: "RT-H",
      title: "RT-H: Action hierarchies using language",
      authors: "Suneel Belkhale, Tianli Ding, Ted Xiao, Pierre Sermanet, Quon Vuong, Jonathan Tompson, Yevgen Chebotar, Debidatta Dwibedi, and Dorsa Sadigh",
      venue: "2024",
      year: 2024,
    },
    {
      key: "huang2022innermonologue",
      shortName: "Inner Monologue",
      title: "Inner monologue: Embodied reasoning through planning with language models",
      authors: "Wenlong Huang, Fei Xia, Ted Xiao, et al.",
      venue: "2022",
      year: 2022,
    },
    {
      key: "rana2023sayplan",
      shortName: "SayPlan",
      title: "SayPlan: Grounding large language models using 3D scene graphs for scalable robot task planning",
      authors: "Krishan Rana, Jesse Haviland, Sourav Garg, Jad Abou-Chakra, Ian Reid, and Niko Suenderhauf",
      venue: "CoRL 2023, pp. 23–72",
      year: 2023,
    },
    {
      key: "zhou2025codeasmonitor",
      shortName: "Code-as-Monitor",
      title: "Code-as-monitor: Constraint-aware visual programming for reactive and proactive robotic failure detection",
      authors: "Enshen Zhou, Qi Su, Cheng Chi, Zhizheng Zhang, Zhongyuan Wang, Tiejun Huang, Lu Sheng, and He Wang",
      venue: "CVPR 2025, pp. 6919–6929",
      year: 2025,
    },
    {
      key: "xia2025phoenix",
      shortName: "Phoenix",
      title: "Phoenix: A motion-based self-reflection framework for fine-grained robotic action correction",
      authors: "Wenke Xia, Ruoxuan Feng, Dong Wang, and Di Hu",
      venue: "CVPR 2025, pp. 6981–6990",
      year: 2025,
    },
    {
      key: "chi2025instructflow",
      shortName: "InstructFlow",
      title: "InstructFlow: Adaptive symbolic constraint-guided code generation for long-horizon planning",
      authors: "Haotian Chi, Zeyu Feng, Yueming Lyu, Chengqi Zheng, Linbo Luo, Yew-Soon Ong, Ivor Tsang, Hechang Chen, Yi Chang, and Haiyan Yin",
      venue: "NeurIPS 2025",
      year: 2025,
    },
    {
      key: "panagopoulou2025viunit",
      shortName: "ViUniT",
      title: "ViUniT: Visual unit tests for more robust visual programming",
      authors: "Artemis Panagopoulou, Honglu Zhou, Silvio Savarese, Caiming Xiong, Chris Callison-Burch, Mark Yatskar, and Juan Carlos Niebles",
      venue: "CVPR 2025, pp. 24646–24656",
      year: 2025,
    },
    {
      key: "shinn2023reflexion",
      shortName: "Reflexion",
      title: "Reflexion: Language agents with verbal reinforcement learning",
      authors: "Noah Shinn, Federico Cassano, Ashwin Gopinath, Karthik Narasimhan, and Shunyu Yao",
      venue: "NeurIPS 2023, pp. 8634–8652",
      year: 2023,
    },
    {
      key: "wang2024voyager",
      shortName: "Voyager",
      title: "Voyager: An open-ended embodied agent with large language models",
      authors: "Guanzhi Wang, Yuqi Xie, Yunfan Jiang, Ajay Mandlekar, Chaowei Xiao, Yuke Zhu, Linxi Fan, and Anima Anandkumar",
      venue: "TMLR 2024",
      year: 2024,
    },
    {
      key: "wang2026skillmemo",
      shortName: "SkillMemo",
      title: "SkillMemo: Expert-guided skill memory for compositional embodied manipulation",
      authors: "Changyuan Wang, Chubin Zhang, Zhenyu Wu, Runhao Li, Angyuan Ma, Ke Chao, Yinan Liang, Xiuwei Xu, Ziwei Wang, Yansong Tang, and Jiwen Lu",
      venue: "2026",
      year: 2026,
    },
    {
      key: "lu2026aspire",
      shortName: "ASPIRE",
      title: "ASPIRE: Agentic skills discovery for robotics",
      authors: "Runyu Lu, Yubo Wu, Ethan Kou, Letian Fu, Wenli Xiao, Ajay Mandlekar, Yinzhen Xu, Guanya Shi, Ken Goldberg, Ang Chen, Mosharaf Chowdhury, Yuke Zhu, Linxi Jim Fan, and Guanzhi Wang",
      venue: "2026",
      year: 2026,
    },
    {
      key: "zhang2026skillcomp",
      shortName: "Skill-Compositional Experts",
      title: "Learning new tasks via reusable skills: Skill-compositional experts for embodied continual learning",
      authors: "Shuaike Zhang, Shaokun Wang, Haoyu Tang, Jianlong Wu, and Liqiang Nie",
      venue: "2026",
      year: 2026,
    },
    {
      key: "wang2026pyruareal",
      shortName: "Pyrua-real",
      title: "Pyrua-real: Robot exploration and adaptive learning through rsi in the real world",
      authors: "Qiang Wang, Jianxin Bi, Shulong Jiang, Ruiyang Si, Wenbo Huang, Kaiqi Chen, Jiaxin Li, Liyun Li, Xuanyi Li, and Daquan Zhou",
      venue: "arXiv preprint arXiv:2611.06768",
      arxivId: "arXiv:2611.06768",
      year: 2026,
      url: "https://arxiv.org/abs/2611.06768",
    },
  ] as CitationEntry[],
};

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function buildEvidenceComparisons(siteUrl: string): EvidenceComparison[] {
  const t1Intern = PAPER.tables.table1Benchmarks[2];
  const t1Ours = PAPER.tables.table1Benchmarks[3];
  const t2Fixed = PAPER.tables.table2MatchedAndAblations[3];
  const t2NoPrior = PAPER.tables.table2MatchedAndAblations[4];
  const t2NoCheck = PAPER.tables.table2MatchedAndAblations[5];
  const t2Ours = PAPER.tables.table2MatchedAndAblations[8];
  const t3Joint = PAPER.tables.table3ZeroShotTransfer[3];
  const t5Write = PAPER.tables.table5MemoryModes[0];
  const t5Revise = PAPER.tables.table5MemoryModes[2];
  const rtDirect = PAPER.tables.fig6bRuntimeCost[0];
  const rtOurs = PAPER.tables.fig6bRuntimeCost[3];

  return [
    {
      claim: "LIBERO-Plus success vs strongest VLA baseline (InternVLA-A1.5)",
      metric: "liberoPlusSuccessRate",
      baselineName: t1Intern.method,
      baselineValue: t1Intern.liberoPlus,
      roboApprenticeValue: t1Ours.liberoPlus,
      delta: round1(t1Ours.liberoPlus - t1Intern.liberoPlus),
      unit: "pp",
      scope: "LIBERO-Plus (7 visual and physical perturbation categories)",
      source: "Table 1",
      anchor: `${siteUrl}/#table-1`,
    },
    {
      claim: "Unseen-task success growth from 4 to 20 Skill Blocks",
      metric: "unseenTaskSuccessRate",
      baselineName: "4-block initial library",
      baselineValue: 61.6,
      roboApprenticeValue: t2Ours.sr,
      delta: round1(t2Ours.sr - 61.6),
      unit: "pp",
      scope: "5 seeds, 20 unseen probe tasks",
      source: "Figure 5(a)",
      anchor: `${siteUrl}/#fig-5`,
    },
    {
      claim: "Unseen-task success vs append-only accumulation at 20 blocks",
      metric: "unseenTaskSuccessRate",
      baselineName: "Append-only (20 blocks)",
      baselineValue: 80.0,
      roboApprenticeValue: t2Ours.sr,
      delta: round1(t2Ours.sr - 80.0),
      unit: "pp",
      scope: "5 seeds, 20 unseen probe tasks",
      source: "Figure 5(a)",
      anchor: `${siteUrl}/#fig-5`,
    },
    {
      claim: "Unseen-task success vs Fixed library control",
      metric: "unseenTaskSuccessRate",
      baselineName: t2Fixed.method,
      baselineValue: t2Fixed.sr,
      roboApprenticeValue: t2Ours.sr,
      delta: round1(t2Ours.sr - t2Fixed.sr),
      unit: "pp",
      scope: "5 seeds, 20 unseen probe tasks",
      source: "Table 2",
      anchor: `${siteUrl}/#table-2`,
    },
    {
      claim: "Acquisition attempt reduction with 3 expert demonstrations vs 0 demos",
      metric: "acquisitionAttempts",
      baselineName: "No expert prior (0 demos)",
      baselineValue: t2NoPrior.acq,
      roboApprenticeValue: t2Ours.acq,
      delta: round1(t2Ours.acq - t2NoPrior.acq),
      unit: "attempts",
      relativeChangePercent: round1(((t2Ours.acq - t2NoPrior.acq) / t2NoPrior.acq) * 100),
      scope: "5 seeds, attempts capped at 10 (SR rises 69.4% -> 87.8%)",
      source: "Table 2 & Figure 5(b)",
      anchor: `${siteUrl}/#fig-5`,
    },
    {
      claim: "Zero-shot transfer under joint shift vs Fixed library",
      metric: "jointShiftTransferSR",
      baselineName: "Fixed library",
      baselineValue: t3Joint.fixedLib,
      roboApprenticeValue: t3Joint.full,
      delta: round1(t3Joint.full - t3Joint.fixedLib),
      unit: "pp",
      scope: "Held-out new object + new scene + new composition after 3 demos",
      source: "Table 3",
      anchor: `${siteUrl}/#table-3`,
    },
    {
      claim: "Pooled disturbance recovery gain from physical Check",
      metric: "disturbanceRecoveryRate",
      baselineName: t2NoCheck.method,
      baselineValue: t2NoCheck.rec,
      roboApprenticeValue: t2Ours.rec,
      delta: round1(t2Ours.rec - t2NoCheck.rec),
      unit: "pp",
      scope: "Controlled missed-grasp, displacement, and failed-placement perturbations",
      source: "Table 2 & Table 4",
      anchor: `${siteUrl}/#table-4`,
    },
    {
      claim: "Repeated error reduction via regression-validated revision vs Write only",
      metric: "repeatedErrorRate",
      baselineName: t5Write.mode,
      baselineValue: t5Write.repeatErr,
      roboApprenticeValue: t5Revise.repeatErr,
      delta: round1(t5Revise.repeatErr - t5Write.repeatErr),
      unit: "pp",
      relativeChangePercent: round1(((t5Revise.repeatErr - t5Write.repeatErr) / t5Write.repeatErr) * 100),
      scope: "Fresh matched tasks with 94.0% old-task retention",
      source: "Table 5",
      anchor: `${siteUrl}/#table-5`,
    },
    {
      claim: "Model inference latency reduction vs Direct planning",
      metric: "inferenceLatencyS",
      baselineName: rtDirect.method,
      baselineValue: rtDirect.inferenceS,
      roboApprenticeValue: rtOurs.inferenceS,
      delta: round1(rtOurs.inferenceS - rtDirect.inferenceS),
      unit: "s",
      relativeChangePercent: round1(((rtOurs.inferenceS - rtDirect.inferenceS) / rtDirect.inferenceS) * 100),
      scope: "Runtime per task (execution time also drops 115.8 s -> 87.6 s)",
      source: "Figure 6(b)",
      anchor: `${siteUrl}/#table-runtime`,
    },
  ];
}

export function buildFullMarkdown(siteUrl: string): string {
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

  const relRows = PAPER.relatedWorkComparison
    .map(
      (r) =>
        `| ${r.paradigm} | ${r.works} | ${r.expertPriorAbstraction} | ${r.typedSkillContract} | ${r.threeValuedPhysicalCheck} | ${r.heterogeneousExecutors} | ${r.regressionValidatedEvolution} |`,
    )
    .join("\n");

  const symRows = PAPER.symbolGlossary
    .map((s) => `| ${s.symbol} | ${s.asciiAliases.join(", ")} | ${s.meaning} |`)
    .join("\n");

  const eqBlocks = PAPER.equations
    .map(
      (eq) => `### ${eq.id} — ${eq.name}

\`\`\`math
${eq.latex}
\`\`\`

- **Plain-text formula:** \`${eq.plainText}\`
- **Meaning:** ${eq.plainEnglish} ([HTML anchor](${siteUrl}/${eq.anchor}))`,
    )
    .join("\n\n");

  const refGroups: { title: string; keys: string[] }[] = [
    {
      title: "Evaluated Benchmarks & VLA Baselines",
      keys: [
        "liu2023libero",
        "fei2025liberoplus",
        "kim2025openvlaoft",
        "wu2026vlanext",
        "internrobotics2026internvla",
      ],
    },
    {
      title: "Language-Guided & Generalist Manipulation Policies",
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
      title: "Failure Detection & Execution Verification",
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
      title: "Skill Acquisition & Persistent Agent Memory",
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

  const faqBlock = PAPER.faqs
    .map((f) => `### Q: ${f.question}\n\n${f.answer}`)
    .join("\n\n");

  return `# ${PAPER.title}

- **Canonical URL:** ${siteUrl}/ (Chinese: ${siteUrl}/zh/)
- **Authors:** ${PAPER.authorDisplay} | **Year:** ${PAPER.year} | **Updated:** ${PAPER.lastModified} | **Code:** ${PAPER.codeStatement}

---

## Executive Summary & Headline Results

${PAPER.oneLinePitch}

${PAPER.headlineMetrics.map((m) => `- **${m.value} — ${m.label}:** ${m.detail}`).join("\n")}

---

## Abstract

${PAPER.abstract}

---

## Main Contributions

${PAPER.mainContributions.map((c, idx) => `${idx + 1}. ${c}`).join("\n")}

---

## Notation & Symbol Reference (Unicode and ASCII Aliases)

| Symbol | ASCII / PDF Aliases | Meaning |
| :--- | :--- | :--- |
${symRows}

---

## Method: Five Modules Around Typed Skill Blocks (Eqs. (1)–(4) & Algorithm 1)

${PAPER.fiveModules.map((m, idx) => `${idx + 1}. **${m.name} (${m.sec}):** ${m.summary}`).join("\n")}

${eqBlocks}

### Algorithm 1

\`\`\`text
${PAPER.algorithm1}
\`\`\`

---

## Experimental Setup & Evaluation Protocol

- **Benchmarks:** ${PAPER.experimentalSetup.benchmarks}
- **Visual Decomposition & Reload Persistence:** ${PAPER.experimentalSetup.visualDecompositionAndReload}
- **Controlled Capability Protocol:** ${PAPER.experimentalSetup.controlledCapabilityProtocol}
- **Executor Portability:** ${PAPER.experimentalSetup.executorPortability}

---

## Quantitative Results (Tables 1–5 & Figures 1–6)

- **Figure 1 (Fig. 1, [anchor](${siteUrl}/#fig-1)):** ${PAPER.figureSummaries[0].takeaway}
- **Figure 2 (Fig. 2, [anchor](${siteUrl}/#fig-2)):** ${PAPER.figureSummaries[1].takeaway}

### Table 1: Benchmark Comparison on LIBERO and LIBERO-Plus ([anchor](${siteUrl}/#table-1))

RoboApprentice achieves **99.9%** mean success on LIBERO and **92.4%** on LIBERO-Plus (+7.6 pp over InternVLA-A1.5 at 84.8% and +21.0 pp over OpenVLA-OFT at 71.4%). Deterministic visual decomposition recovers all 40/40 reference semantic stages and 20/20 acquisition and release effects from 10 condiment-transfer demonstrations; compiled blocks remain 100% executable after reload and lift pilot related-task completion from 0/6 to 4/6.

| Method | LIBERO (%) ↑ | LIBERO-Plus (%) ↑ |
| :--- | :---: | :---: |
${t1Rows}

### Table 2: Matched Agent Architectures & Module Ablations Across Five Seeds ([anchor](${siteUrl}/#table-2))

All matched agents share identical foundation model snapshots, perception pipelines, execution tools, demonstrations, initial scenes, and compute/interaction budgets. SR = unseen-task success (%), Rec. = recovery on controlled disturbances (%), Acq. = attempts per acquisition capped at 10.

| Method | SR (%) ↑ | Rec. (%) ↑ | Acq. ↓ |
| :--- | :---: | :---: | :---: |
${t2Rows}

### Figure 5 (Fig. 5): Continual Skill Growth & Demonstration Efficiency ([anchor](${siteUrl}/#fig-5))

- **Accumulation and revision (Fig. 5a):** Expanding the Skill Library from 4 to 20 blocks lifts RoboApprentice unseen-task success from **61.6% to 88.4%**, outperforming an immutable 4-block library (~61.6%, 61.8% in Table 2) and append-only accumulation without revision (**80.0%**, +8.4 pp margin from Evolve's validated revisions).
- **Guidance and interaction cost (Fig. 5b):** Providing **3 demonstrations** raises success from **69.4% to 87.8%** and cuts acquisition attempts from **8.3 to 3.2** (-61.4%), approaching **91.8%** at 10 demonstrations (95% t-CIs).

### Table 3: Zero-Shot Transfer After Three Demonstrations Under Held-Out Shifts ([anchor](${siteUrl}/#table-3))

RoboApprentice widens its margin over fixed-library execution from +21.2 pp on new objects (89.4% vs 68.2%) to +30.8 pp under joint shift (80.6% vs 49.8%) without updating model weights. Across a geometric planner, a VLA policy, and visual servoing, the same frozen block and verifier sustain **80.6% to 91.4%** success.

| Transfer setting | Full (%) ↑ | No prior (%) ↑ | Fixed lib. (%) ↑ |
| :--- | :---: | :---: | :---: |
${t3Rows}

### Figure 3 & Figure 4: Qualitative Transfer & Closed-Loop Recovery ([Fig. 3](${siteUrl}/#fig-3), [Fig. 4](${siteUrl}/#fig-4))

- **Figure 3 (Fig. 3):** ${PAPER.figureSummaries[2].takeaway}
- **Figure 4 (Fig. 4):** ${PAPER.figureSummaries[3].takeaway}

### Table 4: Controlled Disturbance Detection & Recovery ([anchor](${siteUrl}/#table-4))

Paired RoboApprentice / No Check values in the paper: Missed grasp Rec. 88.0/45.0, Task 86.0/41.0, Try 1.3/2.4; Displacement Rec. 82.5/41.3, Task 78.8/36.3, Try 1.6/2.8; Failed place Rec. 74.3/28.6, Task 71.4/24.3, Try 1.8/3.1. Pooled recovery rises from **39.2% to 82.4%**.

| Disturbance | Det. (%) ↑ | Rec. Full (%) ↑ | Rec. No Check (%) ↑ | Task Full (%) ↑ | Task No Check (%) ↑ | Try Full ↓ | Try No Check ↓ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
${t4Rows}

### Table 5: Experience Memory Usage Modes & Regression Validation ([anchor](${siteUrl}/#table-5))

Validating revisions on both V and V_old cuts repeated errors from **22.4% to 7.8%** (-65.2%) while preserving **94.0%** old-task retention; skipping regression validation drops retention sharply to **85.2%**.

| Update mode | Success (%) ↑ | Repeat err. (%) ↓ | Retain (%) ↑ |
| :--- | :---: | :---: | :---: |
${t5Rows}

### Figure 6 (Fig. 6): Stepwise Contract Revision & Runtime Cost ([Fig. 6](${siteUrl}/#fig-6), [Runtime Table](${siteUrl}/#table-runtime))

- **Iterative skill revision on a fixed-size library (Fig. 6a):** Initial (**72.4%** success, **17.6%** scope error, **18.4%** false pass) -> Narrow scope (cuts scope error to **9.4%**) -> Revise strategy (lifts success to **83.8%**) -> Revise verifier (slashes false passes to **3.8%**, scope error **8.2%**, lifting final success to **87.8%** while holding retention at **94.0%**).
- **Runtime latency and action cost (Fig. 6b):** Reusing validated contracts cuts model inference latency by **41.8%** vs Direct planning (45.7 s vs 78.5 s) and achieves the shortest execution time (**87.6 s**) with the fewest physical attempts (**8.2**).

| Method | Inference (s) ↓ | Execution (s) ↓ | Physical attempts ↓ |
| :--- | :---: | :---: | :---: |
${rtRows}

---

## Positioning Against Related Work ([anchor](${siteUrl}/#table-related-work))

| Paradigm | Representative Works | Expert-Prior Abstraction | Typed Skill Contract | 3-Valued Physical Check | Heterogeneous Executors | Regression-Validated Evolution |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
${relRows}

---

## Frequently Asked Questions (FAQ)

${faqBlock}

---

## Machine-Readable Endpoints & BibTeX Citation

- **Endpoints:** [llms.txt](${siteUrl}/llms.txt) | [paper.md](${siteUrl}/paper.md) | [llms-full.txt](${siteUrl}/llms-full.txt) | [paper-facts.json](${siteUrl}/paper-facts.json) | [paper-summary.json](${siteUrl}/paper-summary.json) | [roboapprentice.bib](${siteUrl}/roboapprentice.bib) | [paper-zh.md](${siteUrl}/paper-zh.md)

\`\`\`bibtex
${PAPER.bibtex}
\`\`\`

## References

${refList}
`;
}
