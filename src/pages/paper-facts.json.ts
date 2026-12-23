import type { APIRoute } from "astro";
import {
  buildEndpoints,
  buildEvidenceComparisons,
  PAPER,
  resolveSiteUrl,
} from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const endpoints = buildEndpoints(siteUrl);
  const payload = {
    schemaVersion: "1.1",
    projection: "compact-facts",
    canonicalUrl: endpoints.html,
    lastModified: PAPER.lastModified,
    title: PAPER.title,
    shortName: PAPER.shortName,
    submissionStatus: PAPER.submissionStatus,
    authors: PAPER.authorDisplay,
    codeAvailability: PAPER.codeStatement,
    oneLinePitch: PAPER.oneLinePitch,
    fiveModules: PAPER.fiveModules.map((m) => ({ name: m.name, sec: m.sec })),
    evidenceComparisons: buildEvidenceComparisons(siteUrl),
    keyStudies: PAPER.keyStudies,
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
    endpoints,
  };

  return new Response(JSON.stringify(payload), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
