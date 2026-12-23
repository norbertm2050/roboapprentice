import type { APIRoute } from "astro";
import { PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const body = `# ${PAPER.title}

> ${PAPER.oneLinePitch} Five modules—Guide, Build, Act, Check, and Evolve—operate around typed Skill Blocks (b_i = <g_i, S_i, rho_i, gamma_i, Pi_i, v_i, R_i>) validated on held-out states V and regression set V_old without updating underlying foundation model weights.

Key reported results:
- **Standard benchmarks (Table 1):** RoboApprentice achieves **99.9%** mean success on LIBERO (vs InternVLA-A1.5 98.9%, VLANeXt 97.4%, OpenVLA-OFT 97.1%) and **92.4%** on LIBERO-Plus across 7 visual and physical perturbations (+7.6 pp over InternVLA-A1.5 at 84.8% and +21.0 pp over OpenVLA-OFT at 71.4%). Deterministic visual decomposition recovers all 40/40 reference stages and 20/20 acquisition/release effects from 10 condiment-transfer demos; blocks stay 100% executable after reload (pilot completion 0/6 -> 4/6).
- **Continual skill accumulation & 3-demo efficiency (Table 2 & Fig. 5, 5 seeds):** Growing the Skill Library from 4 to 20 blocks lifts unseen-task success from **61.6% to 88.4%**, beating Fixed library (61.8%, +26.6 pp) and Append-only without revision (80.0%, +8.4 pp). Just **3 expert demonstrations** raise success from **69.4% to 87.8%** and cut acquisition attempts from **8.3 to 3.2** (-61.4%), approaching **91.8%** at 10 demos.
- **Zero-shot transfer & executor portability (Table 3 & Sec. 4.4):** After 3 demos, RoboApprentice achieves **89.4%** (new object), **87.6%** (new scene), **85.2%** (new composition), and **80.6%** (joint shift, +30.8 pp over fixed library 49.8%). The same frozen block and verifier sustain **80.6%–91.4%** across a geometric planner, a VLA policy, and visual servoing.
- **Three-valued physical verification & recovery (Table 4 & Fig. 4):** Check detects **94.3%** missed grasps, **91.7%** displacements, and **88.6%** failed placements, lifting pooled recovery from **39.2% to 82.4%** (+43.2 pp) and cutting recovery attempts (2.4 -> 1.3 missed grasps; 3.1 -> 1.8 failed placements).
- **Regression-validated revision & runtime efficiency (Table 5 & Fig. 6):** Validated Experience Memory revision cuts repeated errors from **22.4% to 7.8%** (-65.2%) while preserving **94.0%** old-task retention (vs 85.2% without validation). Fixed-library stepwise edits lift success from **72.4% to 87.8%** and cut false passes from **18.4% to 3.8%**. Runtime inference drops **41.8%** vs Direct planning (45.7 s vs 78.5 s) with shortest physical execution (**87.6 s**) and fewest attempts (**8.2**).

## Primary Resources

- [RoboApprentice Project Page (English, Canonical HTML)](${siteUrl}/): Zero-JavaScript semantic HTML page with Figures 1–6 (#fig-1..#fig-6), Tables 1–5 + Runtime Table (#table-1..#table-5, #table-runtime), Eqs. (1)–(4) (#eq-1..#eq-4), Algorithm 1, Notation Glossary, Related Work comparison, heading-addressable FAQs, and citations.
- [RoboApprentice Primary Markdown Digest (paper.md)](${siteUrl}/paper.md): Complete CommonMark-safe Markdown digest with fenced math blocks, plain-text formulas, all tables, ablations, FAQs, BibTeX, and references.
- [RoboApprentice Compact Facts JSON (paper-facts.json)](${siteUrl}/paper-facts.json): Independently parseable compact JSON (< 8 KiB) with programmatic baseline comparisons, key studies, and exact HTML evidence fragment URLs.
- [RoboApprentice Full Structured JSON (paper-summary.json)](${siteUrl}/paper-summary.json): Complete JSON knowledge card (schema v1.0) including all tables, equations, figures, glossary, related work, citations, and FAQs.
- [RoboApprentice Anonymous BibTeX (roboapprentice.bib)](${siteUrl}/roboapprentice.bib): Standalone BibTeX citation file.

## Optional

- [RoboApprentice Text Mirror (llms-full.txt)](${siteUrl}/llms-full.txt): Plain-text mirror of paper.md for tools that fetch /llms-full.txt directly.
- [RoboApprentice 中文解读页 (Chinese HTML)](${siteUrl}/zh/): Full Chinese explanation with figures, tables, equations, related-work comparison, and FAQ.
- [RoboApprentice 中文 Markdown 摘要 (paper-zh.md)](${siteUrl}/paper-zh.md): Full Chinese Markdown digest with equations, experimental protocol, tables, related work, FAQs, and references.
- [XML Sitemap](${siteUrl}/sitemap.xml): Canonical HTML sitemap with reciprocal hreflang alternates.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
