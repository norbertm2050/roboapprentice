import type { APIRoute } from "astro";
import { buildEvidenceComparisons, PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const payload = {
    schemaVersion: "1.0",
    canonicalUrl: `${siteUrl}/`,
    lastModified: PAPER.lastModified,
    title: PAPER.title,
    shortName: PAPER.shortName,
    manuscriptYear: PAPER.year,
    authors: PAPER.authorDisplay,
    codeAvailability: PAPER.codeStatement,
    oneLinePitch: PAPER.oneLinePitch,
    fiveModules: PAPER.fiveModules.map((m) => `${m.name} (${m.sec})`),
    evidenceComparisons: buildEvidenceComparisons(siteUrl),
    keyStudies: {
      visualDecomposition: {
        demos: 10,
        recoveredSemanticStages: "40/40",
        recoveredAcquisitionReleaseEffects: "20/20",
      },
      reloadPersistence: {
        executableAfterReloadPercent: 100.0,
        pilotRelatedTaskCompletion: { before: "0/6", after: "4/6" },
      },
      skillGrowth4To20Blocks: {
        roboApprenticeStartPercent: 61.6,
        roboApprenticeEndPercent: 88.4,
        appendOnlyEndPercent: 80.0,
        fixedLibraryPercent: 61.8,
      },
      demoEfficiency: {
        zeroDemos: { srPercent: 69.4, attempts: 8.3 },
        threeDemos: { srPercent: 87.8, attempts: 3.2 },
        tenDemosSrPercent: 91.8,
      },
      executorPortabilityRangePercent: {
        min: 80.6,
        max: 91.4,
        backends: ["geometric planner", "VLA policy", "visual servoing"],
      },
      fixedLibraryStepwiseRevision: {
        initialSrPercent: 72.4,
        reviseStrategySrPercent: 83.8,
        finalSrPercent: 87.8,
        oldTaskRetentionPercent: 94.0,
        scopeErrorPercent: { initial: 17.6, afterNarrowScope: 9.4, final: 8.2 },
        falsePassPercent: { initial: 18.4, final: 3.8 },
      },
      qualitativeRollouts: ["Object-00 (Can into basket)", "Spatial-00 (Bowl onto plate)", "Spatial-09 (Closed-loop empty-lift recovery)"],
    },
    anchors: {
      figures: Object.fromEntries(PAPER.figureSummaries.map((f) => [f.id, `${siteUrl}/${f.anchor}`])),
      tables: {
        notation: `${siteUrl}/#table-notation`,
        table1: `${siteUrl}/#table-1`,
        table2: `${siteUrl}/#table-2`,
        table3: `${siteUrl}/#table-3`,
        table4: `${siteUrl}/#table-4`,
        table5: `${siteUrl}/#table-5`,
        runtime: `${siteUrl}/#table-runtime`,
        relatedWork: `${siteUrl}/#table-related-work`,
      },
      equations: Object.fromEntries(PAPER.equations.map((e) => [e.id, `${siteUrl}/${e.anchor}`])),
      faqs: Object.fromEntries(PAPER.faqs.map((f) => [f.id, `${siteUrl}/#${f.id}`])),
    },
    endpoints: {
      html: `${siteUrl}/`,
      zhHtml: `${siteUrl}/zh/`,
      markdown: `${siteUrl}/paper.md`,
      zhMarkdown: `${siteUrl}/paper-zh.md`,
      fullJson: `${siteUrl}/paper-summary.json`,
      bibtex: `${siteUrl}/roboapprentice.bib`,
      llmsTxt: `${siteUrl}/llms.txt`,
    },
  };

  return new Response(JSON.stringify(payload), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
