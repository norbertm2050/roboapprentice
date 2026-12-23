import type { APIRoute } from "astro";
import { buildEndpoints, PAPER, resolveSiteUrl } from "../data/paper";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = resolveSiteUrl(site);
  const lastmod = PAPER.lastModified;
  const endpoints = buildEndpoints(siteUrl);
  const enUrl = `${siteUrl}/`;
  const zhUrl = `${siteUrl}/zh/`;

  const htmlEntry = (loc: string) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${zhUrl}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}" />
  </url>`;

  const assetEntry = (
    loc: string,
    priority: string,
    changefreq: string,
  ) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${htmlEntry(enUrl)}
${htmlEntry(zhUrl)}
${assetEntry(endpoints.aiBriefMarkdown, "0.9", "weekly")}
${assetEntry(endpoints.aiBriefMarkdownZh, "0.8", "weekly")}
${assetEntry(endpoints.aiBriefJson, "0.9", "weekly")}
${assetEntry(endpoints.llmsTxt, "0.9", "weekly")}
${assetEntry(endpoints.llmsFullTxt, "0.7", "weekly")}
${assetEntry(endpoints.markdown, "0.8", "weekly")}
${assetEntry(endpoints.zhMarkdown, "0.7", "weekly")}
${assetEntry(endpoints.compactFactsJson, "0.8", "weekly")}
${assetEntry(endpoints.fullJson, "0.7", "weekly")}
${assetEntry(endpoints.agentsJson, "0.7", "weekly")}
${assetEntry(endpoints.aiTxt, "0.7", "weekly")}
${assetEntry(endpoints.bibtex, "0.6", "monthly")}
</urlset>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
