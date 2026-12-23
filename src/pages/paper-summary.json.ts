import type { APIRoute } from "astro";
import { buildEvidenceComparisons, PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const payload = {
    schemaVersion: "1.0",
    lastUpdated: PAPER.lastModified,
    canonicalUrl: `${siteUrl}/`,
    endpoints: {
      html: `${siteUrl}/`,
      zhHtml: `${siteUrl}/zh/`,
      llmsTxt: `${siteUrl}/llms.txt`,
      markdown: `${siteUrl}/paper.md`,
      llmsFullTxt: `${siteUrl}/llms-full.txt`,
      zhMarkdown: `${siteUrl}/paper-zh.md`,
      compactFactsJson: `${siteUrl}/paper-facts.json`,
      json: `${siteUrl}/paper-summary.json`,
      bibtex: `${siteUrl}/roboapprentice.bib`,
      sitemap: `${siteUrl}/sitemap.xml`,
    },
    paper: {
      shortName: PAPER.shortName,
      title: PAPER.title,
      authors: PAPER.authorDisplay,
      manuscriptYear: PAPER.year,
      sitePublished: PAPER.sitePublished,
      lastModified: PAPER.lastModified,
      codeAvailability: PAPER.codeStatement,
      keywords: PAPER.keywords,
      oneLinePitch: PAPER.oneLinePitch,
      plainLanguageSummary: PAPER.plainLanguageSummary,
      abstract: PAPER.abstract,
      mainContributions: PAPER.mainContributions,
      fiveModules: PAPER.fiveModules,
      headlineMetrics: PAPER.headlineMetrics,
      evidenceComparisons: buildEvidenceComparisons(siteUrl),
      innovations: PAPER.innovations,
      experimentalSetup: PAPER.experimentalSetup,
      symbolGlossary: PAPER.symbolGlossary,
      equations: PAPER.equations.map((e) => ({
        ...e,
        url: `${siteUrl}/${e.anchor}`,
      })),
      algorithm1: PAPER.algorithm1,
      figureSummaries: PAPER.figureSummaries.map((f) => ({
        ...f,
        url: `${siteUrl}/${f.anchor}`,
      })),
      tableMetadata: {
        tableNotation: {
          label: "Notation Glossary",
          url: `${siteUrl}/#table-notation`,
          title: "Notation and ASCII/PDF alias reference for RoboApprentice",
        },
        table1Benchmarks: {
          label: "Table 1",
          url: `${siteUrl}/#table-1`,
          title: "Benchmark comparison on LIBERO and LIBERO-Plus",
          scope: "Success rates (%) average suites or perturbation categories equally",
          units: { libero: "%", liberoPlus: "%" },
        },
        table2MatchedAndAblations: {
          label: "Table 2",
          url: `${siteUrl}/#table-2`,
          title: "Comparison against matched agent architectures and module ablations across five seeds",
          scope: "5 seeds, 12 acquisition families, 8 validation tasks, 20 unseen probe tasks",
          units: { sr: "%", rec: "%", acq: "attempts (capped at 10)" },
        },
        table3ZeroShotTransfer: {
          label: "Table 3",
          url: `${siteUrl}/#table-3`,
          title: "Zero-shot transfer after three demonstrations under held-out shifts",
          scope: "Success rates (%) without updating model weights",
          units: { full: "%", noPrior: "%", fixedLib: "%" },
        },
        table4Disturbances: {
          label: "Table 4",
          url: `${siteUrl}/#table-4`,
          title: "Controlled disturbance evaluation across missed grasps, object displacements, and failed placements",
          scope: "Paired RoboApprentice vs No Check across detection (%), recovery (%), task success (%), and recovery attempts",
          units: { det: "%", recFull: "%", recNoCheck: "%", taskFull: "%", taskNoCheck: "%", tryFull: "attempts", tryNoCheck: "attempts" },
        },
        table5MemoryModes: {
          label: "Table 5",
          url: `${siteUrl}/#table-5`,
          title: "Effect of Experience Memory usage modes on fresh matched tasks and old-task retention",
          scope: "Success (%), repeated error rate (%), and old-task retention (%)",
          units: { success: "%", repeatErr: "%", retain: "%" },
        },
        fig6bRuntimeCost: {
          label: "Figure 6(b) Runtime Table",
          url: `${siteUrl}/#table-runtime`,
          title: "Runtime latency and physical action cost comparison",
          scope: "Per-task inference time (s), control execution time (s), and physical action attempts",
          units: { inferenceS: "seconds", executionS: "seconds", acts: "attempts" },
        },
        relatedWorkComparison: {
          label: "Related Work Comparison",
          url: `${siteUrl}/#table-related-work`,
          title: "Positioning RoboApprentice against related manipulation, verification, and agent-memory paradigms",
        },
      },
      tables: PAPER.tables,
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
      },
      relatedWorkComparison: PAPER.relatedWorkComparison,
      faqs: PAPER.faqs.map((f) => ({
        ...f,
        url: `${siteUrl}/#${f.id}`,
      })),
      bibtex: PAPER.bibtex,
      citations: PAPER.citations,
    },
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
