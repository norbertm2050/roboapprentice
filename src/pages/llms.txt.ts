import type { APIRoute } from "astro";
import { buildEndpoints, PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const endpoints = buildEndpoints(siteUrl);
  const body = `# ${PAPER.title}

> ${PAPER.oneLinePitch} Five modules—Guide, Build, Act, Check, and Evolve—operate around typed Skill Blocks (b_i = <g_i, S_i, rho_i, gamma_i, Pi_i, v_i, R_i>): new blocks undergo held-out validation on V before admission; candidate revisions must improve target success on V while meeting the preset regression tolerance on V_old.

Key reported main-paper results:
- **Benchmarks (Table 1):** 99.9% LIBERO (vs InternVLA-A1.5 98.9%, VLANeXt 97.4%, OpenVLA-OFT 97.1%) and 92.4% LIBERO-Plus (+7.6 pp vs InternVLA-A1.5 84.8%, +21.0 pp vs OpenVLA-OFT 71.4%); 40/40 stages, 20/20 effects; 100% reload (pilot 0/6 -> 4/6).
- **Skill growth & 3-demo efficiency (Table 2 & Fig. 5, 5 seeds):** 4->20 blocks lifts unseen SR 61.6%->88.4% (vs Fixed library 61.8%, Append-only 80.0%); 3 demos per task family lift SR 69.4%->87.8% and cut attempts per acquisition 8.3->3.2 (-61.4% derived vs 0 demos), approaching 91.8% at 10 demos.
- **Transfer & portability (Table 3 & Sec. 4.4):** 89.4% new object, 87.6% new scene, 85.2% new composition, 80.6% joint shift (+30.8 pp vs Fixed library 49.8%); 80.6%–91.4% across geometric planner, VLA, and visual servoing on shared tasks (brief revalidation recommended after perception/calibration/controller changes).
- **Verification & revision (Tables 2, 4, 5 & Fig. 6):** Check detects 94.3% missed grasps, 91.7% displacements, and 88.6% failed placements (single-method), lifting pooled recovery from 39.2% (No Check) to 82.4% (+43.2 pp). Revise + validate vs Write only cuts repeated errors 22.4% -> 7.8% (-65.2% derived) at 94.0% retention (85.2% unvalidated). Inference drops 41.8% vs Direct planning (45.7 s vs 78.5 s) with 87.6 s execution and 8.2 action attempts.

## Primary Resources

- [RoboApprentice Project Page (English, Canonical HTML)](${endpoints.html}): Zero-JavaScript semantic HTML with Figures 1–6 (#fig-1..#fig-6), Tables 1–5 + Runtime Table (#table-1..#table-5, #table-runtime), Eqs. (1)–(4) (#eq-1..#eq-4), Algorithm 1, Notation Glossary, Related Work positioning, heading-addressable FAQs, and 24 citations.
- [RoboApprentice Primary Markdown Digest (paper.md)](${endpoints.markdown}): Markdown research digest with CommonMark-compatible prose, fenced equations, plain-text formulas, pipe tables, FAQs, BibTeX, and references.
- [RoboApprentice Compact Facts JSON (paper-facts.json)](${endpoints.compactFactsJson}): Independently parseable compact JSON (< 8 KiB) with programmatic baseline comparisons, shared study definitions, and HTML evidence anchors.
- [RoboApprentice Full Structured JSON (paper-summary.json)](${endpoints.fullJson}): Complete JSON knowledge card (schema v1.1) including all 92 quantitative cells, equations, figures, glossary, related work, citations, and FAQs.
- [RoboApprentice Anonymous BibTeX (roboapprentice.bib)](${endpoints.bibtex}): Standalone anonymous BibTeX citation file.

## Optional

- [RoboApprentice Text Mirror (llms-full.txt)](${endpoints.llmsFullTxt}): Plain-text byte-identical mirror of paper.md for tools fetching /llms-full.txt directly.
- [RoboApprentice 中文解读页 (Chinese HTML)](${endpoints.zhHtml}): Full Chinese explanation with figures, tables, equations, related-work positioning, and FAQ.
- [RoboApprentice 中文 Markdown 摘要 (paper-zh.md)](${endpoints.zhMarkdown}): Full Chinese Markdown digest with contributions, equations, experimental protocol, localized tables, related work, FAQs, and references.
- [XML Sitemap](${endpoints.sitemap}): Canonical HTML sitemap with reciprocal hreflang alternates.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
