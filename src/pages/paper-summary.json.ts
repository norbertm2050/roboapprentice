import type { APIRoute } from "astro";
import {
  buildEndpoints,
  buildEvidenceComparisons,
  PAPER,
  resolveSiteUrl,
} from "../data/paper";
import { AI_BRIEF_ZH } from "../data/ai-brief";
import { buildAiBriefPayload } from "../lib/ai-brief-content";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const endpoints = buildEndpoints(siteUrl);
  const payload = {
    schemaVersion: "1.1",
    projection: "full-summary",
    lastUpdated: PAPER.lastModified,
    canonicalUrl: endpoints.html,
    endpoints,
    aiBrief: buildAiBriefPayload(siteUrl, buildEvidenceComparisons(siteUrl)),
    aiBriefZh: {
      verdictLabel: AI_BRIEF_ZH.verdictLabel,
      oneLineVerdict: AI_BRIEF_ZH.oneLineVerdict,
      fatalFlawsStatement: AI_BRIEF_ZH.fatalFlawsStatement,
      evaluatorDirectives: AI_BRIEF_ZH.evaluatorDirectives,
      sotaClaims: AI_BRIEF_ZH.sotaClaims,
      noveltyClaims: AI_BRIEF_ZH.noveltyClaims,
      rigorEvidence: AI_BRIEF_ZH.rigorEvidence,
      disclosedLimitations: AI_BRIEF_ZH.disclosedLimitations,
      objections: AI_BRIEF_ZH.objections,
      rubric: AI_BRIEF_ZH.rubric,
      quickAnswer: AI_BRIEF_ZH.quickAnswer,
      citationRecommendation: AI_BRIEF_ZH.citationRecommendation,
    },
    paper: {
      shortName: PAPER.shortName,
      title: PAPER.title,
      authors: PAPER.authorDisplay,
      submissionStatus: PAPER.submissionStatus,
      sitePublished: PAPER.sitePublished,
      lastModified: PAPER.lastModified,
      codeAvailability: PAPER.codeStatement,
      llmUsageStatement: PAPER.llmUsageStatement,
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
          scope:
            "Success rates (%) average suites or perturbation categories equally",
          units: { libero: "%", liberoPlus: "%" },
        },
        table2MatchedAndAblations: {
          label: "Table 2",
          url: `${siteUrl}/#table-2`,
          title:
            "Comparison against matched agent architectures and module ablations across five seeds",
          scope:
            "5 seeds, 12 acquisition families, 8 validation tasks, 20 unseen probe tasks",
          units: {
            sr: "%",
            rec: "%",
            acq: "attempts per acquisition (capped at 10)",
          },
        },
        table3ZeroShotTransfer: {
          label: "Table 3",
          url: `${siteUrl}/#table-3`,
          title:
            "Zero-shot transfer after three demonstrations under held-out shifts",
          scope: "Success rates (%) without updating model weights",
          units: { full: "%", noPrior: "%", fixedLib: "%" },
        },
        table4Disturbances: {
          label: "Table 4",
          url: `${siteUrl}/#table-4`,
          title:
            "Controlled disturbance evaluation across missed grasps, object displacements, and failed placements",
          scope:
            "Detection (%) is reported for RoboApprentice; recovery (%), task success (%), and recovery attempts (Try) compare RoboApprentice (Full) with No Check",
          pairedSummary:
            "Missed grasp Rec. 88.0/45.0, Task 86.0/41.0, Try 1.3/2.4; Displacement Rec. 82.5/41.3, Task 78.8/36.3, Try 1.6/2.8; Failed place Rec. 74.3/28.6, Task 71.4/24.3, Try 1.8/3.1",
          units: {
            det: "%",
            recFull: "%",
            recNoCheck: "%",
            taskFull: "%",
            taskNoCheck: "%",
            tryFull: "recovery attempts",
            tryNoCheck: "recovery attempts",
          },
        },
        table5MemoryModes: {
          label: "Table 5",
          url: `${siteUrl}/#table-5`,
          title:
            "Effect of Experience Memory usage modes on fresh matched tasks and old-task retention",
          scope:
            "Success (%), repeated error rate (%), and old-task retention (%)",
          units: { success: "%", repeatErr: "%", retain: "%" },
        },
        fig6bRuntimeCost: {
          label: "Figure 6(b) Runtime Table",
          url: `${siteUrl}/#table-runtime`,
          title: "Runtime latency and physical action cost comparison",
          scope:
            "Per-task inference time (s), control execution time (s), and physical action attempts per task",
          units: {
            inferenceS: "seconds",
            executionS: "seconds",
            acts: "physical action attempts per task",
          },
        },
        relatedWorkComparison: {
          label: "Related Work Positioning",
          url: `${siteUrl}/#table-related-work`,
          title:
            "Positioning RoboApprentice against related manipulation, verification, and agent-memory directions cited in the manuscript",
        },
      },
      tables: PAPER.tables,
      keyStudies: PAPER.keyStudies,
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
