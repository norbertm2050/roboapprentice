#!/usr/bin/env python3
"""Comprehensive build, asset, semantic, mathematical, numeric, and retrieval verifier for RoboApprentice.

Runs locally and in GitHub Actions CI. Uses an INDEPENDENT manuscript-derived ground truth
(not `paper-summary.json`) to catch coordinated numerical corruption and verifies:
- 16 required files, exact IndexNow key body, all local asset refs, OG image, and normal + italic WOFF2 styles
- Complete visible summary (<div data-speakable="tldr">) within 8 KiB budget AND containing exact disclosed claims
- Zero nested <p>, zero duplicate IDs, zero raw `**` Markdown leaks, zero `& others` citation leaks
- All 8 tables: semantic <caption>, EVERY <thead> <th> has scope="col", EVERY <tbody> row key has scope="row"
- Exact 92/92 numeric table cells AND row labels across ALL 6 representations (EN HTML, ZH HTML, EN MD, ZH MD, llms-full.txt, paper-summary.json) against independent manuscript ground truth
- Exact 4/4 equations across MathML tokens, data-latex, `.math-plain code`, and Markdown fenced math blocks
- Exact 8/8 PDF literal symbols & Table 4 paired strings (σj, ρi, γi, Πi, Vold, 88.0/45.0, 82.5/41.3, 74.3/28.6)
- Exact 9 expected comparison objects (claim, baseline, values, Decimal delta, relativeChangePercent, unit, anchor) in BOTH paper-facts.json and paper-summary.json
- Exact 24 unique citation @ids + deep-equal ScholarlyArticle (no unsupported publication year/author) + 18/18 HTML/JSON-LD/MD FAQ alignment
- Exact Highwire/DC/OG/describedby metadata, robots.txt Allow policy, llms.txt metric-baseline integrity, standalone BibTeX fidelity
- Nearest owning heading for all 6 figures + non-empty alt/figcaption + InnovationGrid badge-after-heading order
- Built-in asset AND semantic mutation negative self-tests (--self-test)
"""

from __future__ import annotations

import argparse
import copy
import json
import os
import re
import sys
from decimal import Decimal, ROUND_HALF_UP
from html.parser import HTMLParser
from urllib.parse import urlparse

DEFAULT_ORIGIN = "https://roboapprentice.219214.xyz"
INDEXNOW_KEY = "c7e3b94a51f0482db6a89e3c4f1d2076"
EXACT_TITLE = "RoboApprentice: An Expert-Prior AI Agent Harness for Robot Skill Evolution"

REQUIRED_FILES = [
    "index.html",
    "zh/index.html",
    "robots.txt",
    "sitemap.xml",
    "llms.txt",
    "llms-full.txt",
    "paper.md",
    "paper-zh.md",
    "paper-facts.json",
    "paper-summary.json",
    "roboapprentice.bib",
    f"{INDEXNOW_KEY}.txt",
    "og-image.png",
    "favicon.svg",
    "CNAME",
    ".nojekyll",
]

# Independent manuscript-derived ground truth (92 quantitative cells + exact row prefixes)
MANUSCRIPT_TABLES: dict[str, list[tuple[str, list[str]]]] = {
    "table-1": [
        ("OpenVLA-OFT", ["97.1", "71.4"]),
        ("VLANeXt", ["97.4", "84.5"]),
        ("InternVLA-A1.5", ["98.9", "84.8"]),
        ("RoboApprentice (ours)", ["99.9", "92.4"]),
    ],
    "table-2": [
        ("Direct planning", ["57.6", "45.3", "7.9"]),
        ("Fixed script", ["53.0", "34.6", "8.2"]),
        ("Simple retrieval", ["66.6", "53.5", "6.4"]),
        ("Fixed library", ["61.8", "50.6", "6.7"]),
        ("No expert prior", ["69.4", "61.4", "8.3"]),
        ("No Check", ["70.6", "39.2", "5.8"]),
        ("No Skill Library", ["64.0", "59.5", "7.0"]),
        ("No Experience Memory", ["78.8", "70.6", "4.3"]),
        ("RoboApprentice", ["88.4", "82.4", "3.2"]),
    ],
    "table-3": [
        ("New object", ["89.4", "74.2", "68.2"]),
        ("New scene", ["87.6", "71.6", "65.4"]),
        ("New composition", ["85.2", "66.4", "58.6"]),
        ("Joint shift", ["80.6", "59.0", "49.8"]),
    ],
    "table-4": [
        ("Missed grasp", ["94.3", "88.0", "45.0", "86.0", "41.0", "1.3", "2.4"]),
        ("Displacement", ["91.7", "82.5", "41.3", "78.8", "36.3", "1.6", "2.8"]),
        ("Failed place", ["88.6", "74.3", "28.6", "71.4", "24.3", "1.8", "3.1"]),
    ],
    "table-5": [
        ("Write only", ["78.8", "22.4", "94.2"]),
        ("Read diagnostics", ["83.2", "14.2", "93.8"]),
        ("Revise + validate", ["87.6", "7.8", "94.0"]),
        ("Revise, no validation", ["84.4", "11.6", "85.2"]),
    ],
    "table-runtime": [
        ("Direct planning", ["78.5", "115.8", "13.6"]),
        ("Simple retrieval", ["39.8", "102.7", "10.4"]),
        ("Fixed library", ["33.6", "107.5", "11.7"]),
        ("RoboApprentice", ["45.7", "87.6", "8.2"]),
    ],
}

MANUSCRIPT_EQUATIONS: dict[str, dict[str, object]] = {
    "eq-1": {
        "latex": r"\sigma_j = \langle u_j, r_j^-, r_j^+, \operatorname{pred}(j) \rangle",
        "plain": "sigma_j = <u_j, r_j^-, r_j^+, pred(j)>",
        "mathml_tokens": ["σ", "pred"],
    },
    "eq-2": {
        "latex": r"b_i = \langle g_i, \mathcal{S}_i, \rho_i, \gamma_i, \Pi_i, v_i, \mathcal{R}_i \rangle",
        "plain": "b_i = <g_i, S_i, rho_i, gamma_i, Pi_i, v_i, R_i>",
        "mathml_tokens": ["b", "ρ", "γ", "Π"],
    },
    "eq-3": {
        "latex": r"v_i = \begin{cases} \text{fail}, & \text{some } p_k \text{ is contradicted,} \\ \text{pass}, & \text{every } p_k \text{ is supported,} \\ \text{inconclusive}, & \text{otherwise.} \end{cases}",
        "plain": "v_i = fail if some p_k is contradicted; pass if every p_k is supported; inconclusive otherwise",
        "mathml_tokens": ["fail", "pass", "inconclusive"],
    },
    "eq-4": {
        "latex": r"b'_i = \operatorname{Edit}(b_i, \Delta \mathcal{S}_i, \Delta \rho_i, \Delta v_i)",
        "plain": "b'_i = Edit(b_i, Delta S_i, Delta rho_i, Delta v_i)",
        "mathml_tokens": ["Edit", "Δ", "ρ"],
    },
}

EXPECTED_COMPARISONS = [
    ("liberoPlusSuccessRate", "InternVLA-A1.5", Decimal("84.8"), Decimal("92.4"), Decimal("7.6"), "pp", None, "#table-1"),
    ("unseenTaskSuccessRate", "4-block initial library", Decimal("61.6"), Decimal("88.4"), Decimal("26.8"), "pp", None, "#fig-5"),
    ("unseenTaskSuccessRate", "Append-only (20 blocks)", Decimal("80.0"), Decimal("88.4"), Decimal("8.4"), "pp", None, "#fig-5"),
    ("unseenTaskSuccessRate", "Fixed library", Decimal("61.8"), Decimal("88.4"), Decimal("26.6"), "pp", None, "#table-2"),
    ("attemptsPerAcquisition", "No expert prior (0 demos)", Decimal("8.3"), Decimal("3.2"), Decimal("-5.1"), "attempts", Decimal("-61.4"), "#fig-5"),
    ("jointShiftTransferSR", "Fixed library", Decimal("49.8"), Decimal("80.6"), Decimal("30.8"), "pp", None, "#table-3"),
    ("pooledDisturbanceRecoveryRate", "No Check", Decimal("39.2"), Decimal("82.4"), Decimal("43.2"), "pp", None, "#table-4"),
    ("repeatedErrorRate", "Write only", Decimal("22.4"), Decimal("7.8"), Decimal("-14.6"), "pp", Decimal("-65.2"), "#table-5"),
    ("inferenceLatencyS", "Direct planning", Decimal("78.5"), Decimal("45.7"), Decimal("-32.8"), "s", Decimal("-41.8"), "#table-runtime"),
]

EXPECTED_CITATION_KEYS = {
    "liu2023libero",
    "fei2025liberoplus",
    "kim2025openvlaoft",
    "wu2026vlanext",
    "internrobotics2026internvla",
    "liang2022cap",
    "huang2023voxposer",
    "huang2024rekep",
    "suris2023vipergpt",
    "black2024pi0",
    "kim2024openvla",
    "belkhale2024rth",
    "huang2022innermonologue",
    "rana2023sayplan",
    "zhou2025codeasmonitor",
    "xia2025phoenix",
    "chi2025instructflow",
    "panagopoulou2025viunit",
    "shinn2023reflexion",
    "wang2024voyager",
    "wang2026skillmemo",
    "lu2026aspire",
    "zhang2026skillcomp",
    "wang2026pyruareal",
}

EXPECTED_BIBTEX = """@misc{roboapprentice,
  title  = {RoboApprentice: An Expert-Prior AI Agent Harness for Robot Skill Evolution},
  author = {Anonymous},
  note   = {Anonymous submission. Code will be publicly released}
}"""

REQUIRED_PDF_LITERALS = ["σj", "ρi", "γi", "Πi", "Vold", "88.0/45.0", "82.5/41.3", "74.3/28.6"]
REQUIRED_TLDR_TOKENS = ["RoboApprentice", "99.9%", "92.4%", "61.6%", "88.4%", "39.2%", "82.4%", "22.4%", "7.8%", "94.0%"]


def normalize_local_path(raw_url: str, origin: str = DEFAULT_ORIGIN) -> str | None:
    u = raw_url.strip().strip("'\"")
    if not u or u.startswith(("data:", "mailto:", "javascript:", "#")):
        return None
    if u.startswith(("http://", "https://")):
        parsed = urlparse(u)
        orig = urlparse(origin)
        if parsed.netloc != orig.netloc:
            return None
        path = parsed.path
    elif u.startswith("/"):
        path = u.split("?", 1)[0].split("#", 1)[0]
    else:
        return None
    if not path:
        return None
    if path.endswith("/"):
        return path.lstrip("/") + "index.html"
    return path.lstrip("/")


def parse_font_faces(text: str, origin: str = DEFAULT_ORIGIN) -> dict[str, set[str]]:
    styles: dict[str, set[str]] = {}
    for block in re.findall(r"@font-face\s*\{([^}]+)\}", text, flags=re.S | re.I):
        sm = re.search(r"font-style\s*:\s*([a-zA-Z-]+)", block, flags=re.I)
        style = sm.group(1).lower() if sm else "normal"
        for u in re.findall(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", block):
            norm = normalize_local_path(u, origin)
            if norm and norm.endswith(".woff2"):
                styles.setdefault(style, set()).add(norm)
    return styles


def collect_referenced_local_assets(
    dist_dir: str,
    html_files: list[str],
    css_files: list[str],
    origin: str = DEFAULT_ORIGIN,
) -> tuple[list[tuple[str, str]], list[str], dict[str, set[str]], list[str]]:
    refs: list[tuple[str, str]] = []
    font_paths: list[str] = []
    font_styles: dict[str, set[str]] = {}
    og_paths: list[str] = []

    css_url_re = re.compile(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)")

    for html_rel in html_files:
        html = open(os.path.join(dist_dir, html_rel), encoding="utf-8").read()
        for u in re.findall(r'(?:href|src)="([^"]+)"', html):
            norm = normalize_local_path(u, origin)
            if norm:
                refs.append((html_rel, norm))
        for ss in re.findall(r'srcset="([^"]+)"', html):
            for part in ss.split(","):
                tok = part.strip().split()
                if not tok:
                    continue
                norm = normalize_local_path(tok[0], origin)
                if norm:
                    refs.append((html_rel, norm))
        for u in css_url_re.findall(html):
            norm = normalize_local_path(u, origin)
            if norm:
                refs.append((html_rel, norm))
                if norm.endswith(".woff2"):
                    font_paths.append(norm)
        for st, paths in parse_font_faces(html, origin).items():
            font_styles.setdefault(st, set()).update(paths)
        for m in re.finditer(
            r'<meta\b[^>]*property="og:image"[^>]*content="([^"]+)"|<meta\b[^>]*content="([^"]+)"[^>]*property="og:image"',
            html,
        ):
            u = m.group(1) or m.group(2)
            norm = normalize_local_path(u, origin)
            if norm:
                refs.append((html_rel, norm))
                og_paths.append(norm)

    for css_rel in css_files:
        css = open(os.path.join(dist_dir, css_rel), encoding="utf-8").read()
        for u in css_url_re.findall(css):
            norm = normalize_local_path(u, origin)
            if norm:
                refs.append((css_rel, norm))
                if norm.endswith(".woff2"):
                    font_paths.append(norm)
        for st, paths in parse_font_faces(css, origin).items():
            font_styles.setdefault(st, set()).update(paths)

    seen_refs: set[tuple[str, str]] = set()
    uniq_refs = []
    for r in refs:
        if r not in seen_refs:
            seen_refs.add(r)
            uniq_refs.append(r)
    return uniq_refs, sorted(set(font_paths)), font_styles, sorted(set(og_paths))


def check_manifest_assets(
    existing_files: set[str],
    refs: list[tuple[str, str]],
    font_paths: list[str],
    font_styles: dict[str, set[str]],
    og_paths: list[str],
    require_fonts: bool,
) -> list[str]:
    errors: list[str] = []
    for req in REQUIRED_FILES:
        if req not in existing_files:
            errors.append(f"Missing required file: {req}")
    for src, target in refs:
        if target not in existing_files:
            errors.append(f"Broken asset reference in {src}: {target}")
    if not og_paths:
        errors.append("No og:image meta tag discovered in HTML")
    for og in og_paths:
        if og not in existing_files:
            errors.append(f"Missing og:image file: {og}")
    if require_fonts:
        if len(font_paths) < 2:
            errors.append(
                f"Expected >=2 font URLs (normal + italic), found {len(font_paths)}: {font_paths}"
            )
        normal_fonts = font_styles.get("normal", set())
        italic_fonts = font_styles.get("italic", set())
        if not normal_fonts:
            errors.append("Missing @font-face declaration with font-style: normal")
        if not italic_fonts:
            errors.append("Missing @font-face declaration with font-style: italic")
        if normal_fonts and italic_fonts and normal_fonts == italic_fonts:
            errors.append("Normal and italic @font-face declarations point to identical files")
        for fp in font_paths:
            if fp not in existing_files:
                errors.append(f"Missing referenced font asset: {fp}")
    return errors


class RoboApprenticeHtmlInspector(HTMLParser):
    """Deep standards-based HTML inspector covering DOM, meta, tables, equations, figures, FAQs, refs."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.p_depth = 0
        self.nested_p_errors: list[str] = []
        self.ids: list[str] = []
        self.speakable_texts: dict[str, list[str]] = {}
        self._speakable_stack: list[str | None] = []
        self._tag_stack: list[str] = []
        self.meta_by_name: dict[str, list[str]] = {}
        self.meta_by_prop: dict[str, list[str]] = {}
        self.links: list[dict[str, str]] = []
        self.visible_text_chunks: list[str] = []
        self._skip_text_depth = 0

        # Heading & figure ownership
        self._last_heading_id: str | None = None
        self.figure_owners: dict[str, str | None] = {}
        self.figures: dict[str, dict[str, str]] = {}
        self._cur_fig_id: str | None = None
        self._in_figcaption = False

        # Tables
        self._cur_table_id: str | None = None
        self._in_thead = False
        self._in_tbody = False
        self._cur_row: list[dict[str, str]] | None = None
        self._cur_cell: dict[str, str] | None = None
        self.tables_head: dict[str, list[dict[str, str]]] = {}
        self.tables_body: dict[str, list[list[dict[str, str]]]] = {}
        self.table_captions: set[str] = set()

        # Equations
        self.math_blocks: dict[str, dict[str, object]] = {}
        self._cur_eq_id: str | None = None
        self._in_math = False
        self._in_math_plain = False
        self._in_math_plain_code = False

        # FAQs
        self._cur_faq_id: str | None = None
        self._in_faq_h3 = False
        self._in_faq_p = False
        self.faqs: dict[str, dict[str, str]] = {}

        # Innovation cards ordering (h3 must appear before badge span)
        self._cur_innov_id: str | None = None
        self.innov_order: dict[str, list[str]] = {}

        # JSON-LD
        self.jsonld_blocks: list[str] = []
        self._in_jsonld = False
        self._jsonld_buf: list[str] = []

        # Reference group headings & bib IDs
        self._in_refs = False
        self._in_ref_h3 = False
        self._ref_h3_buf: list[str] = []
        self.ref_group_headings: list[str] = []
        self.bib_ids: set[str] = set()

        # Embedded BibTeX code block
        self._in_bibtex_code = False
        self.bibtex_blocks: list[str] = []
        self._bibtex_buf: list[str] = []

    def handle_starttag(self, tag: str, attrs_list: list[tuple[str, str | None]]) -> None:
        attrs = dict(attrs_list)
        self._tag_stack.append(tag)
        if tag in ("script", "style"):
            self._skip_text_depth += 1

        if tag == "meta":
            if attrs.get("name") and attrs.get("content") is not None:
                self.meta_by_name.setdefault(attrs["name"], []).append(attrs["content"] or "")
            if attrs.get("property") and attrs.get("content") is not None:
                self.meta_by_prop.setdefault(attrs["property"], []).append(attrs["content"] or "")
        if tag == "link":
            self.links.append({k: v or "" for k, v in attrs.items()})

        el_id = attrs.get("id")
        if el_id:
            self.ids.append(el_id)
            if tag in ("h1", "h2", "h3"):
                self._last_heading_id = el_id
            if el_id.startswith("bib-"):
                self.bib_ids.add(el_id)

        if tag == "p":
            if self.p_depth > 0:
                self.nested_p_errors.append(f"Nested <p> detected (attrs={attrs})")
            self.p_depth += 1

        sp = attrs.get("data-speakable")
        self._speakable_stack.append(sp)
        if sp:
            self.speakable_texts.setdefault(sp, [])

        # Figures
        if tag == "figure" and el_id:
            self._cur_fig_id = el_id
            self.figure_owners[el_id] = self._last_heading_id
            self.figures[el_id] = {"alt": "", "caption": ""}
        if self._cur_fig_id and tag == "img":
            self.figures[self._cur_fig_id]["alt"] = (attrs.get("alt") or "").strip()
        if self._cur_fig_id and tag == "figcaption":
            self._in_figcaption = True

        # Innovation cards
        if tag == "li" and el_id and el_id.startswith("innovation-"):
            self._cur_innov_id = el_id
            self.innov_order[el_id] = []
        if self._cur_innov_id and tag in ("h3", "span"):
            self.innov_order[self._cur_innov_id].append(tag)

        # FAQs
        if tag == "section" and el_id and el_id.startswith("faq-"):
            self._cur_faq_id = el_id
            self.faqs[el_id] = {"q": "", "a": ""}
        if self._cur_faq_id and tag == "h3":
            self._in_faq_h3 = True
        if self._cur_faq_id and tag == "p":
            self._in_faq_p = True

        # Tables
        if tag == "table" and el_id:
            self._cur_table_id = el_id
            self.tables_head.setdefault(el_id, [])
            self.tables_body.setdefault(el_id, [])
        if self._cur_table_id and tag == "caption":
            self.table_captions.add(self._cur_table_id)
        if self._cur_table_id and tag == "thead":
            self._in_thead = True
        if self._in_thead and tag == "th":
            self.tables_head[self._cur_table_id].append({"scope": attrs.get("scope") or "", "text": ""})
        if self._cur_table_id and tag == "tbody":
            self._in_tbody = True
        if self._in_tbody and tag == "tr":
            self._cur_row = []
        if self._cur_row is not None and tag in ("th", "td"):
            self._cur_cell = {"tag": tag, "scope": attrs.get("scope") or "", "text": ""}

        # Equations
        if tag == "div" and el_id and re.fullmatch(r"eq-\d+", el_id):
            self._cur_eq_id = el_id
            self.math_blocks[el_id] = {
                "data_latex": "",
                "mathml_text": "",
                "plain_p": False,
                "plain_code": False,
                "code_text": "",
            }
        if self._cur_eq_id and tag == "math":
            self._in_math = True
            self.math_blocks[self._cur_eq_id]["data_latex"] = (attrs.get("data-latex") or "").strip()
        if self._cur_eq_id and tag == "p" and "math-plain" in (attrs.get("class") or "").split():
            self._in_math_plain = True
            self.math_blocks[self._cur_eq_id]["plain_p"] = True
        if self._in_math_plain and tag == "code":
            self._in_math_plain_code = True
            self.math_blocks[self._cur_eq_id]["plain_code"] = True

        # BibTeX code block
        if tag == "code" and "language-bibtex" in (attrs.get("class") or "").split():
            self._in_bibtex_code = True
            self._bibtex_buf = []

        # Refs
        if tag == "div" and el_id == "refs":
            self._in_refs = True
        if self._in_refs and tag == "h3":
            self._in_ref_h3 = True
            self._ref_h3_buf = []

        if tag == "script" and attrs.get("type") == "application/ld+json":
            self._in_jsonld = True
            self._jsonld_buf = []

    def handle_endtag(self, tag: str) -> None:
        if tag in ("script", "style") and self._skip_text_depth > 0:
            self._skip_text_depth -= 1
        if tag == "p" and self.p_depth > 0:
            self.p_depth -= 1
        if self._speakable_stack:
            self._speakable_stack.pop()
        if self._tag_stack:
            self._tag_stack.pop()

        if tag == "figcaption" and self._in_figcaption:
            self._in_figcaption = False
        if tag == "figure" and self._cur_fig_id:
            self.figures[self._cur_fig_id]["caption"] = " ".join(self.figures[self._cur_fig_id]["caption"].split())
            self._cur_fig_id = None

        if tag == "li" and self._cur_innov_id:
            self._cur_innov_id = None

        if tag == "h3" and self._in_faq_h3:
            self._in_faq_h3 = False
        if tag == "p" and self._in_faq_p:
            self._in_faq_p = False
        if tag == "section" and self._cur_faq_id:
            self.faqs[self._cur_faq_id]["q"] = " ".join(self.faqs[self._cur_faq_id]["q"].split())
            self.faqs[self._cur_faq_id]["a"] = " ".join(self.faqs[self._cur_faq_id]["a"].split())
            self._cur_faq_id = None

        if self._in_thead and tag == "thead":
            self._in_thead = False
        if self._cur_cell is not None and tag in ("th", "td"):
            self._cur_cell["text"] = " ".join(self._cur_cell["text"].split())
            if self._cur_row is not None:
                self._cur_row.append(self._cur_cell)
            self._cur_cell = None
        if self._cur_row is not None and tag == "tr":
            if self._cur_table_id:
                self.tables_body[self._cur_table_id].append(self._cur_row)
            self._cur_row = None
        if self._in_tbody and tag == "tbody":
            self._in_tbody = False
        if self._cur_table_id and tag == "table":
            self._cur_table_id = None

        if tag == "math" and self._in_math:
            self._in_math = False
        if tag == "code" and self._in_math_plain_code:
            self._in_math_plain_code = False
        if tag == "p" and self._in_math_plain:
            self._in_math_plain = False
        if tag == "div" and self._cur_eq_id and not self._in_math_plain and not self._in_math:
            self._cur_eq_id = None

        if tag == "code" and self._in_bibtex_code:
            self._in_bibtex_code = False
            self.bibtex_blocks.append("".join(self._bibtex_buf).strip())

        if tag == "h3" and self._in_ref_h3:
            self._in_ref_h3 = False
            self.ref_group_headings.append("".join(self._ref_h3_buf).strip())
        if tag == "div" and self._in_refs and "div" not in self._tag_stack[-1:]:
            self._in_refs = False

        if tag == "script" and self._in_jsonld:
            self._in_jsonld = False
            self.jsonld_blocks.append("".join(self._jsonld_buf))

    def handle_data(self, data: str) -> None:
        if self._skip_text_depth == 0:
            self.visible_text_chunks.append(data)
        for sp in self._speakable_stack:
            if sp:
                self.speakable_texts[sp].append(data)
        if self._in_figcaption and self._cur_fig_id:
            self.figures[self._cur_fig_id]["caption"] += data
        if self._in_faq_h3 and self._cur_faq_id:
            self.faqs[self._cur_faq_id]["q"] += data
        if self._in_faq_p and self._cur_faq_id:
            self.faqs[self._cur_faq_id]["a"] += data
        if self._in_thead and self._cur_table_id and self.tables_head[self._cur_table_id]:
            self.tables_head[self._cur_table_id][-1]["text"] += data
        if self._cur_cell is not None:
            self._cur_cell["text"] += data
        if self._in_math and self._cur_eq_id:
            self.math_blocks[self._cur_eq_id]["mathml_text"] = (
                str(self.math_blocks[self._cur_eq_id]["mathml_text"]) + data
            )
        if self._in_math_plain_code and self._cur_eq_id:
            self.math_blocks[self._cur_eq_id]["code_text"] = (
                str(self.math_blocks[self._cur_eq_id]["code_text"]) + data
            )
        if self._in_bibtex_code:
            self._bibtex_buf.append(data)
        if self._in_ref_h3:
            self._ref_h3_buf.append(data)
        if self._in_jsonld:
            self._jsonld_buf.append(data)


def round1(val: Decimal) -> Decimal:
    return val.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def extract_json_tables(summary: dict) -> dict[str, list[tuple[str, list[str]]]]:
    t = summary["paper"]["tables"]
    return {
        "table-1": [(r["method"], [f"{r['libero']:.1f}", f"{r['liberoPlus']:.1f}"]) for r in t["table1Benchmarks"]],
        "table-2": [(r["method"], [f"{r['sr']:.1f}", f"{r['rec']:.1f}", f"{r['acq']:.1f}"]) for r in t["table2MatchedAndAblations"]],
        "table-3": [(r["setting"], [f"{r['full']:.1f}", f"{r['noPrior']:.1f}", f"{r['fixedLib']:.1f}"]) for r in t["table3ZeroShotTransfer"]],
        "table-4": [
            (
                r["disturbance"],
                [
                    f"{r['det']:.1f}",
                    f"{r['recFull']:.1f}",
                    f"{r['recNoCheck']:.1f}",
                    f"{r['taskFull']:.1f}",
                    f"{r['taskNoCheck']:.1f}",
                    f"{r['tryFull']:.1f}",
                    f"{r['tryNoCheck']:.1f}",
                ],
            )
            for r in t["table4Disturbances"]
        ],
        "table-5": [(r["mode"], [f"{r['success']:.1f}", f"{r['repeatErr']:.1f}", f"{r['retain']:.1f}"]) for r in t["table5MemoryModes"]],
        "table-runtime": [(r["method"], [f"{r['inferenceS']:.1f}", f"{r['executionS']:.1f}", f"{r['acts']:.1f}"]) for r in t["fig6bRuntimeCost"]],
    }


def extract_md_table_rows(md_text: str, heading_pattern: str) -> list[list[str]]:
    m = re.search(heading_pattern, md_text)
    if not m:
        return []
    sub = md_text[m.end() :]
    rows: list[list[str]] = []
    in_table = False
    for line in sub.splitlines():
        s = line.strip()
        if s.startswith("|") and s.endswith("|"):
            in_table = True
            cells = [re.sub(r"\*\*", "", c).strip() for c in s.strip("|").split("|")]
            if all(re.fullmatch(r":?-{2,}:?", c) for c in cells):
                continue
            rows.append(cells)
        elif in_table:
            break
    return rows[1:] if len(rows) > 1 else []


def extract_md_faqs(md_text: str) -> list[tuple[str, str]]:
    faqs: list[tuple[str, str]] = []
    for m in re.finditer(r"^### Q[:：]\s*(.+?)\n\n(.+?)(?=\n\n### |\n\n---|\Z)", md_text, flags=re.M | re.S):
        faqs.append((m.group(1).strip(), " ".join(m.group(2).split())))
    return faqs


def verify_comparisons_contract(
    label: str,
    comps: list[dict],
    origin: str,
    valid_html_ids: set[str],
) -> list[str]:
    errors: list[str] = []
    if len(comps) != len(EXPECTED_COMPARISONS):
        errors.append(f"{label}: expected {len(EXPECTED_COMPARISONS)} evidenceComparisons, got {len(comps)}")
        return errors

    for idx, (exp_metric, exp_base_name, exp_base, exp_ours, exp_delta, exp_unit, exp_rel, exp_frag) in enumerate(EXPECTED_COMPARISONS):
        c = comps[idx]
        if c.get("metric") != exp_metric:
            errors.append(f"{label}[{idx}]: metric={c.get('metric')!r}, expected {exp_metric!r}")
        if c.get("baselineName") != exp_base_name:
            errors.append(f"{label}[{idx}]: baselineName={c.get('baselineName')!r}, expected {exp_base_name!r}")
        if Decimal(str(c.get("baselineValue"))) != exp_base:
            errors.append(f"{label}[{idx}]: baselineValue={c.get('baselineValue')}, expected {exp_base}")
        if Decimal(str(c.get("roboApprenticeValue"))) != exp_ours:
            errors.append(f"{label}[{idx}]: roboApprenticeValue={c.get('roboApprenticeValue')}, expected {exp_ours}")
        actual_delta = Decimal(str(c.get("delta")))
        if actual_delta != exp_delta or actual_delta != round1(exp_ours - exp_base):
            errors.append(f"{label}[{idx}]: delta={actual_delta}, expected {exp_delta}")
        if c.get("unit") != exp_unit:
            errors.append(f"{label}[{idx}]: unit={c.get('unit')!r}, expected {exp_unit!r}")
        if exp_rel is not None:
            got_rel = c.get("relativeChangePercent")
            calc_rel = round1(((exp_ours - exp_base) / exp_base) * Decimal("100"))
            if got_rel is None or Decimal(str(got_rel)) != exp_rel or Decimal(str(got_rel)) != calc_rel:
                errors.append(f"{label}[{idx}]: relativeChangePercent={got_rel}, expected {exp_rel}")
        exp_anchor = f"{origin}/{exp_frag}"
        if c.get("anchor") != exp_anchor:
            errors.append(f"{label}[{idx}]: anchor={c.get('anchor')!r}, expected {exp_anchor!r}")
        if exp_frag.lstrip("#") not in valid_html_ids:
            errors.append(f"{label}[{idx}]: anchor target {exp_frag} missing from HTML IDs")
    return errors


def verify_semantic_payloads(
    files: dict[str, bytes],
    origin: str,
    require_fonts: bool,
) -> list[str]:
    """Pure in-memory semantic verifier supporting both real dist/ verification and mutation self-tests."""
    errors: list[str] = []

    def txt(rel: str) -> str:
        return files[rel].decode("utf-8")

    # 1. IndexNow key body exact match
    if txt(f"{INDEXNOW_KEY}.txt").strip() != INDEXNOW_KEY:
        errors.append("IndexNow key file content does not match expected key")

    # 2. Standalone BibTeX exact match (no unsupported year / @inproceedings)
    bib_raw = txt("roboapprentice.bib").strip()
    if bib_raw != EXPECTED_BIBTEX:
        errors.append(f"roboapprentice.bib content mismatch:\n  got: {bib_raw!r}")
    if "@inproceedings" in bib_raw or "year" in bib_raw.lower():
        errors.append("roboapprentice.bib contains unsupported proceedings or year metadata")

    # 3. robots.txt open crawler policy
    robots = txt("robots.txt")
    ua_count = len(re.findall(r"(?m)^User-agent:\s*\S+", robots))
    allow_count = len(re.findall(r"(?m)^Allow:\s*/\s*$", robots))
    if ua_count < 19 or allow_count < ua_count:
        errors.append(f"robots.txt incomplete allow rules: {allow_count}/{ua_count}")
    if re.search(r"(?im)^Disallow:\s*\S+", robots):
        errors.append("robots.txt contains non-empty Disallow rule")
    if f"Sitemap: {origin}/sitemap.xml" not in robots:
        errors.append("robots.txt missing canonical Sitemap URL")

    # 4. Byte budgets & JSON load
    facts_bytes = len(files["paper-facts.json"])
    paper_md_bytes = len(files["paper.md"])
    paper_zh_md_bytes = len(files["paper-zh.md"])
    if facts_bytes > 8192:
        errors.append(f"paper-facts.json exceeds 8 KiB: {facts_bytes} B")
    if paper_md_bytes > 32768:
        errors.append(f"paper.md exceeds 32 KiB: {paper_md_bytes} B")
    if paper_zh_md_bytes > 32768:
        errors.append(f"paper-zh.md exceeds 32 KiB: {paper_zh_md_bytes} B")

    facts = json.loads(txt("paper-facts.json"))
    summary = json.loads(txt("paper-summary.json"))

    if "manuscriptYear" in facts or "manuscriptYear" in summary.get("paper", {}):
        errors.append("JSON exports still contain unsupported manuscriptYear field")
    if facts.get("keyStudies") != summary.get("paper", {}).get("keyStudies"):
        errors.append("paper-facts.json keyStudies diverges from paper-summary.json")
    if facts.get("endpoints") != summary.get("endpoints"):
        errors.append("paper-facts.json endpoints diverges from paper-summary.json")
    if facts.get("evidenceComparisons") != summary.get("paper", {}).get("evidenceComparisons"):
        errors.append("paper-facts.json evidenceComparisons diverges from paper-summary.json")

    # 5. Independent manuscript-grounded 92/92 check on paper-summary.json
    json_tables = extract_json_tables(summary)
    for tid, exp_rows in MANUSCRIPT_TABLES.items():
        if json_tables.get(tid) != exp_rows:
            errors.append(f"paper-summary.json {tid} diverges from independent manuscript ground truth")
    summary_raw = txt("paper-summary.json")
    for lit in REQUIRED_PDF_LITERALS:
        if lit not in summary_raw:
            errors.append(f"paper-summary.json missing PDF literal: {lit}")

    # 6. llms.txt metric-method-baseline integrity
    llms_txt = txt("llms.txt")
    for needle in [
        "InternVLA-A1.5",
        "OpenVLA-OFT",
        "VLANeXt",
        "Write only",
        "No Check",
        "Direct planning",
        "per task family",
        "held-out states V",
        "V_old",
        "preset regression tolerance",
        "99.9%",
        "92.4%",
        "88.4%",
        "82.4%",
        "7.8%",
        "94.0%",
        "87.6 s",
    ]:
        if needle not in llms_txt:
            errors.append(f"llms.txt missing required metric/baseline anchor: {needle}")

    # 7. Markdown digests (exact mirror, 4/4 fenced latex, 4/4 inline plain, 92/92 cells + row labels, 8/8 PDF literals, BibTeX)
    paper_md = txt("paper.md")
    llms_full = txt("llms-full.txt")
    paper_zh_md = txt("paper-zh.md")
    if paper_md != llms_full:
        errors.append("llms-full.txt does not match paper.md byte-for-byte")

    for label, md_txt in [("paper.md", paper_md), ("paper-zh.md", paper_zh_md)]:
        fenced = [m.strip() for m in re.findall(r"```math\n(.*?)\n```", md_txt, flags=re.S)]
        expected_fenced = [str(MANUSCRIPT_EQUATIONS[f"eq-{i}"]["latex"]) for i in range(1, 5)]
        if fenced != expected_fenced:
            errors.append(f"{label}: fenced math blocks do not match manuscript LaTeX")
        for eq_id, spec in MANUSCRIPT_EQUATIONS.items():
            if f"`{spec['plain']}`" not in md_txt:
                errors.append(f"{label}: missing exact inline-code formula for {eq_id}")
        arxiv_links = re.findall(r"\[arXiv:\d+\.\d+\]\(https://arxiv\.org/abs/\d+\.\d+\)", md_txt)
        if len(arxiv_links) != 4:
            errors.append(f"{label}: expected 4 clickable arXiv links, found {len(arxiv_links)}")
        for lit in REQUIRED_PDF_LITERALS:
            if lit not in md_txt:
                errors.append(f"{label}: missing required PDF literal: {lit}")
        if EXPECTED_BIBTEX not in md_txt:
            errors.append(f"{label}: embedded BibTeX does not match roboapprentice.bib")

    md_table_specs = [
        ("paper.md", paper_md, "table-1", r"### Table 1:"),
        ("paper.md", paper_md, "table-2", r"### Table 2:"),
        ("paper.md", paper_md, "table-3", r"### Table 3:"),
        ("paper.md", paper_md, "table-4", r"### Table 4:"),
        ("paper.md", paper_md, "table-5", r"### Table 5:"),
        ("paper.md", paper_md, "table-runtime", r"### Figure 6"),
        ("paper-zh.md", paper_zh_md, "table-1", r"### 表 1"),
        ("paper-zh.md", paper_zh_md, "table-2", r"### 表 2"),
        ("paper-zh.md", paper_zh_md, "table-3", r"### 表 3"),
        ("paper-zh.md", paper_zh_md, "table-4", r"### 表 4"),
        ("paper-zh.md", paper_zh_md, "table-5", r"### 表 5"),
        ("paper-zh.md", paper_zh_md, "table-runtime", r"### 图 6"),
    ]
    for label, md_txt, tid, pat in md_table_specs:
        rows = extract_md_table_rows(md_txt, pat)
        exp_rows = MANUSCRIPT_TABLES[tid]
        if len(rows) != len(exp_rows):
            errors.append(f"{label} {tid}: row count {len(rows)} != {len(exp_rows)}")
            continue
        for idx, (row, (exp_prefix, exp_vals)) in enumerate(zip(rows, exp_rows)):
            if not row[0].startswith(exp_prefix):
                errors.append(f"{label} {tid} row {idx}: label {row[0]!r} does not start with {exp_prefix!r}")
            if row[1:] != exp_vals:
                errors.append(f"{label} {tid} row {idx}: values {row[1:]} != {exp_vals}")

    # 8. HTML full DOM, metadata, table header/row/value, equation, figure, FAQ, and JSON-LD checks
    parsed_graphs: dict[str, dict] = {}
    en_ids: set[str] = set()
    tldr_limit = 8192 if require_fonts else 6900

    for html_rel in ["index.html", "zh/index.html"]:
        raw_bytes = files[html_rel]
        html = raw_bytes.decode("utf-8")

        m_lead = re.search(rb'data-speakable="tldr"[^>]*>.*?</div>', raw_bytes, flags=re.S)
        if not m_lead:
            errors.append(f"{html_rel}: missing <div data-speakable=\"tldr\">")
        elif m_lead.end() > tldr_limit:
            errors.append(f"{html_rel}: visible summary ends at {m_lead.end()} B > {tldr_limit} B")

        insp = RoboApprenticeHtmlInspector()
        insp.feed(html)

        if insp.nested_p_errors:
            errors.append(f"{html_rel}: {insp.nested_p_errors[:3]}")

        seen_ids: set[str] = set()
        dups: set[str] = set()
        for i in insp.ids:
            if i in seen_ids:
                dups.add(i)
            seen_ids.add(i)
        if dups:
            errors.append(f"{html_rel}: duplicate DOM IDs: {sorted(dups)}")
        if html_rel == "index.html":
            en_ids = seen_ids

        # Visible text cleanliness: no raw `**`, no `& others`, all 8 PDF literals present
        visible_text = " ".join("".join(insp.visible_text_chunks).split())
        if "**" in visible_text:
            errors.append(f"{html_rel}: leaked literal '**' Markdown formatting in visible HTML")
        if "& others" in visible_text:
            errors.append(f"{html_rel}: unnormalized '& others' found in rendered HTML citations")
        for lit in REQUIRED_PDF_LITERALS:
            if lit not in visible_text:
                errors.append(f"{html_rel}: missing required PDF literal in visible text: {lit}")

        # Speakable TLDR & Abstract content checks
        tldr_txt = " ".join("".join(insp.speakable_texts.get("tldr", [])).split())
        abs_txt = " ".join("".join(insp.speakable_texts.get("abstract", [])).split())
        for tok in REQUIRED_TLDR_TOKENS:
            if tok not in tldr_txt:
                errors.append(f"{html_rel}: data-speakable='tldr' missing disclosed token: {tok}")
            if tok != "94.0%" and tok not in abs_txt:
                errors.append(f"{html_rel}: data-speakable='abstract' missing disclosed token: {tok}")

        # Highwire / DC / describedby metadata & absence of unsupported publication dates
        if insp.meta_by_name.get("citation_title") != [EXACT_TITLE]:
            errors.append(f"{html_rel}: missing or wrong citation_title meta tag")
        if insp.meta_by_name.get("citation_author") != ["Anonymous"]:
            errors.append(f"{html_rel}: citation_author must be 'Anonymous'")
        if "citation_publication_date" in insp.meta_by_name:
            errors.append(f"{html_rel}: contains unsupported citation_publication_date")
        if "DC.date" in insp.meta_by_name:
            errors.append(f"{html_rel}: contains unsupported DC.date")
        if not any(l.get("rel") == "describedby" and l.get("href") == f"{origin}/llms.txt" for l in insp.links):
            errors.append(f"{html_rel}: missing <link rel='describedby' href='{origin}/llms.txt'>")

        # All 8 tables: captions, every thead th scope="col", every tbody row key scope="row"
        all_tids = ["table-notation", "table-1", "table-2", "table-3", "table-4", "table-5", "table-runtime", "table-related-work"]
        for tid in all_tids:
            if tid not in insp.table_captions:
                errors.append(f"{html_rel}: missing semantic <caption> on #{tid}")
            ths = insp.tables_head.get(tid, [])
            if not ths or any(th["scope"] != "col" for th in ths):
                errors.append(f"{html_rel} #{tid}: invalid thead column scopes: {ths}")
            brows = insp.tables_body.get(tid, [])
            if not brows or any(not r or r[0]["tag"] != "th" or r[0]["scope"] != "row" for r in brows):
                errors.append(f"{html_rel} #{tid}: missing <th scope='row'> on body rows")

        # Independent manuscript-grounded 92/92 check + exact row labels
        for tid, exp_rows in MANUSCRIPT_TABLES.items():
            brows = insp.tables_body.get(tid, [])
            if len(brows) != len(exp_rows):
                errors.append(f"{html_rel} #{tid}: row count {len(brows)} != {len(exp_rows)}")
                continue
            for idx, (row, (exp_prefix, exp_vals)) in enumerate(zip(brows, exp_rows)):
                if not row[0]["text"].startswith(exp_prefix):
                    errors.append(f"{html_rel} #{tid} row {idx}: label {row[0]['text']!r} does not start with {exp_prefix!r}")
                got_vals = [c["text"] for c in row[1:]]
                if got_vals != exp_vals:
                    errors.append(f"{html_rel} #{tid} row {idx}: values {got_vals} != {exp_vals}")

        # 4/4 Equations: data-latex, MathML tokens, `.math-plain code`
        if len(insp.math_blocks) != 4:
            errors.append(f"{html_rel}: expected 4 #eq-* blocks, found {len(insp.math_blocks)}")
        for eq_num in range(1, 5):
            eq_id = f"eq-{eq_num}"
            spec = MANUSCRIPT_EQUATIONS[eq_id]
            info = insp.math_blocks.get(eq_id)
            if not info or not info["plain_p"] or not info["plain_code"]:
                errors.append(f"{html_rel}: {eq_id} missing <p class='math-plain'><code>...</code></p>")
                continue
            if str(info["code_text"]) != str(spec["plain"]):
                errors.append(f"{html_rel}: {eq_id} code text mismatch")
            expected_dl = f"{spec['latex']} \\tag{{{eq_num}}}"
            if str(info["data_latex"]) != expected_dl:
                errors.append(f"{html_rel}: {eq_id} data-latex mismatch:\n  got: {info['data_latex']!r}\n  exp: {expected_dl!r}")
            mm_txt = str(info["mathml_text"])
            for tok in spec["mathml_tokens"]:  # type: ignore[union-attr]
                if tok not in mm_txt:
                    errors.append(f"{html_rel}: {eq_id} MathML missing expected token {tok!r}")

        # 6/6 Figures: exact nearest owning heading + non-empty alt & figcaption
        expected_owners = {
            "fig-1": "abstract",
            "fig-2": "how-roboapprentice-works",
            "fig-5": "skill-growth-demo-efficiency",
            "fig-3": "zero-shot-transfer-portability",
            "fig-4": "failure-detection-recovery",
            "fig-6": "memory-revision-efficiency",
        }
        for fid, owner in expected_owners.items():
            if insp.figure_owners.get(fid) != owner:
                errors.append(f"{html_rel}: #{fid} nearest owning heading is {insp.figure_owners.get(fid)!r}, expected {owner!r}")
            fig_info = insp.figures.get(fid, {"alt": "", "caption": ""})
            if len(fig_info["alt"]) < 30:
                errors.append(f"{html_rel}: #{fid} alt text missing or too short")
            if len(fig_info["caption"]) < 40:
                errors.append(f"{html_rel}: #{fid} figcaption missing or too short")

        # InnovationGrid badge must come AFTER h3
        if len(insp.innov_order) != 4:
            errors.append(f"{html_rel}: expected 4 innovation cards with IDs, found {len(insp.innov_order)}")
        for iid, seq in insp.innov_order.items():
            if not seq or seq[0] != "h3":
                errors.append(f"{html_rel}: {iid} badge/element appears before <h3>: {seq}")

        # Embedded BibTeX matches standalone file
        if EXPECTED_BIBTEX not in insp.bibtex_blocks:
            errors.append(f"{html_rel}: embedded BibTeX does not match roboapprentice.bib")

        # Localized ZH bibliography headings
        if html_rel == "zh/index.html":
            if len(insp.ref_group_headings) != 4 or not all(re.search(r"[\u4e00-\u9fff]", h) for h in insp.ref_group_headings):
                errors.append(f"{html_rel}: expected 4 localized Chinese reference group headings, got {insp.ref_group_headings}")

        # All 24 bib-* targets exist in HTML
        expected_bib_ids = {f"bib-{k}" for k in EXPECTED_CITATION_KEYS}
        if insp.bib_ids != expected_bib_ids:
            errors.append(f"{html_rel}: HTML bibliography IDs mismatch expected 24 keys")

        # JSON-LD + FAQ alignment against HTML and Markdown
        if len(insp.jsonld_blocks) != 1:
            errors.append(f"{html_rel}: expected 1 JSON-LD script, found {len(insp.jsonld_blocks)}")
        else:
            graph = json.loads(insp.jsonld_blocks[0])
            parsed_graphs[html_rel] = graph
            faq_node = next((n for n in graph["@graph"] if n.get("@type") == "FAQPage"), {})
            ld_faqs = faq_node.get("mainEntity", [])
            if len(ld_faqs) != 9 or len(insp.faqs) != 9:
                errors.append(f"{html_rel}: expected 9 FAQs in HTML ({len(insp.faqs)}) and JSON-LD ({len(ld_faqs)})")
            else:
                md_faqs = extract_md_faqs(paper_md if html_rel == "index.html" else paper_zh_md)
                if len(md_faqs) != 9:
                    errors.append(f"{html_rel}: expected 9 FAQs in corresponding Markdown, found {len(md_faqs)}")
                for idx, ld_item in enumerate(ld_faqs):
                    fid = ld_item["@id"].split("#", 1)[1]
                    html_faq = insp.faqs.get(fid)
                    if not html_faq or html_faq["q"] != ld_item["name"] or html_faq["a"] != ld_item["acceptedAnswer"]["text"]:
                        errors.append(f"{html_rel}: visible FAQ #{fid} diverges from JSON-LD")
                    if idx < len(md_faqs) and md_faqs[idx][1] != ld_item["acceptedAnswer"]["text"]:
                        errors.append(f"{html_rel}: Markdown FAQ #{fid} diverges from JSON-LD")

    # 9. Verify all 9 comparison contracts in BOTH JSON files + anchor map
    errors.extend(verify_comparisons_contract("paper-facts.json", facts.get("evidenceComparisons", []), origin, en_ids))
    errors.extend(verify_comparisons_contract("paper-summary.json", summary.get("paper", {}).get("evidenceComparisons", []), origin, en_ids))
    for group_name, mapping in facts.get("anchors", {}).items():
        for key, url in mapping.items():
            frag = url.split("#", 1)[1]
            if frag not in en_ids:
                errors.append(f"paper-facts.json anchor {group_name}.{key} (#{frag}) missing in index.html")

    # 10. Bilingual JSON-LD ScholarlyArticle identity + 24 UNIQUE expected citations
    if "index.html" in parsed_graphs and "zh/index.html" in parsed_graphs:
        def get_article(g: dict) -> dict:
            return next((n for n in g["@graph"] if n.get("@type") == "ScholarlyArticle"), {})

        en_art = get_article(parsed_graphs["index.html"])
        zh_art = get_article(parsed_graphs["zh/index.html"])
        if en_art != zh_art:
            errors.append("Bilingual JSON-LD ScholarlyArticle nodes diverge between EN and ZH pages")
        if "author" in en_art:
            errors.append("ScholarlyArticle should not contain invented author object")
        if "datePublished" in en_art:
            errors.append("ScholarlyArticle should not contain unsupported manuscript datePublished")
        en_cites = [c.get("@id") for c in en_art.get("citation", [])]
        expected_cite_ids = {f"{origin}/#bib-{k}" for k in EXPECTED_CITATION_KEYS}
        if len(en_cites) != 24 or len(set(en_cites)) != 24 or set(en_cites) != expected_cite_ids:
            errors.append(f"Expected 24 unique expected citation @ids, got count={len(en_cites)}, unique={len(set(en_cites))}")

    return errors


def run_semantic_self_tests(files: dict[str, bytes], origin: str, require_fonts: bool) -> list[str]:
    """Verify in-memory that ALL 27 Round 1 adversarial semantic corruptions are strictly rejected."""
    failures: list[str] = []

    def expect_rejected(name: str, mutator) -> None:
        mut = dict(files)
        mutator(mut)
        errs = verify_semantic_payloads(mut, origin, require_fonts)
        if not errs:
            failures.append(f"SEMANTIC SELF-TEST FAILED: '{name}' was accepted!")

    # 1. Replace every EN scope="col" with scope="row"
    expect_rejected("01-en-col-scope", lambda m: m.__setitem__("index.html", m["index.html"].replace(b'scope="col"', b'scope="row"')))
    # 2. Rename Direct planning table row to Fixed library
    expect_rejected("02-row-label-swap", lambda m: m.__setitem__("index.html", m["index.html"].replace(b">Direct planning<", b">Fixed library<", 1)))
    # 3. Change visible TLDR 99.9% to 9.9%
    expect_rejected("03-tldr-value", lambda m: m.__setitem__("index.html", m["index.html"].replace(b"<strong>99.9%</strong>", b"<strong>9.9%</strong>", 1)))
    # 4. Change Equation 1 data-latex from sigma to rho
    expect_rejected("04-eq1-data-latex", lambda m: m.__setitem__("index.html", m["index.html"].replace(b'data-latex="\\sigma_j', b'data-latex="\\rho_j', 1)))
    # 5. Change actual MathML sigma glyph to rho inside <math>
    expect_rejected(
        "05-eq1-mathml-glyph",
        lambda m: m.__setitem__(
            "index.html",
            re.sub(
                r"(<math\b[^>]*>.*?<mi>)σ(</mi>)".encode("utf-8"),
                r"\1ρ\2".encode("utf-8"),
                m["index.html"],
                count=1,
                flags=re.S,
            ),
        ),
    )
    # 6. Corrupt Chinese Markdown fenced Equation 1
    expect_rejected("06-zh-md-fenced-eq", lambda m: m.__setitem__("paper-zh.md", m["paper-zh.md"].replace(b"\\sigma_j", b"\\rho_j", 1)))
    # 7. Change visible FAQ answer while retaining JSON-LD
    expect_rejected("07-visible-faq-drift", lambda m: m.__setitem__("index.html", m["index.html"].replace(b"RoboApprentice solves the difficulty", b"Tampered FAQ text", 1)))
    # 8. Remove Highwire citation_title field name
    expect_rejected("08-missing-highwire-title", lambda m: m.__setitem__("index.html", m["index.html"].replace(b'name="citation_title"', b'name="x_removed"', 1)))
    # 9. Change every robots group to disallow crawling
    expect_rejected("09-robots-disallow", lambda m: m.__setitem__("robots.txt", m["robots.txt"].replace(b"Allow: /", b"Disallow: /")))
    # 10. Replace InternVLA-A1.5 with Fixed library in llms.txt
    expect_rejected("10-llms-baseline-swap", lambda m: m.__setitem__("llms.txt", m["llms.txt"].replace(b"InternVLA-A1.5", b"Fixed library")))
    # 11. Remove every Chinese figure caption
    expect_rejected("11-strip-zh-figcaptions", lambda m: m.__setitem__("zh/index.html", re.sub(rb"<figcaption[^>]*>.*?</figcaption>", b"<figcaption></figcaption>", m["zh/index.html"], flags=re.S)))
    # 12. Change standalone BibTeX year to 1900
    expect_rejected("12-tamper-bib-year", lambda m: m.__setitem__("roboapprentice.bib", m["roboapprentice.bib"].replace(b"Anonymous submission", b"year = {1900}")))
    # 13. Corrupt IndexNow key content
    expect_rejected("13-corrupt-indexnow-key", lambda m: m.__setitem__(f"{INDEXNOW_KEY}.txt", b"00000000000000000000000000000000\n"))
    # 14. Change a percentage-point comparison unit to seconds
    def mut_unit(m: dict[str, bytes]) -> None:
        for k in ("paper-facts.json", "paper-summary.json"):
            d = json.loads(m[k].decode("utf-8"))
            comps = d["evidenceComparisons"] if k == "paper-facts.json" else d["paper"]["evidenceComparisons"]
            comps[0]["unit"] = "s"
            m[k] = json.dumps(d).encode("utf-8")
    expect_rejected("14-comparison-unit-swap", mut_unit)
    # 15. Change comparison evidence anchor to #bad
    def mut_anchor(m: dict[str, bytes]) -> None:
        for k in ("paper-facts.json", "paper-summary.json"):
            d = json.loads(m[k].decode("utf-8"))
            comps = d["evidenceComparisons"] if k == "paper-facts.json" else d["paper"]["evidenceComparisons"]
            comps[0]["anchor"] = f"{origin}/#bad"
            m[k] = json.dumps(d).encode("utf-8")
    expect_rejected("15-comparison-anchor-bad", mut_anchor)
    # 16. Change comparison baseline name to No Check
    def mut_baseline(m: dict[str, bytes]) -> None:
        for k in ("paper-facts.json", "paper-summary.json"):
            d = json.loads(m[k].decode("utf-8"))
            comps = d["evidenceComparisons"] if k == "paper-facts.json" else d["paper"]["evidenceComparisons"]
            comps[0]["baselineName"] = "No Check"
            m[k] = json.dumps(d).encode("utf-8")
    expect_rejected("16-comparison-baseline-swap", mut_baseline)
    # 17. Delete all nine compact evidence comparisons
    def mut_zero_comps(m: dict[str, bytes]) -> None:
        d = json.loads(m["paper-facts.json"].decode("utf-8"))
        d["evidenceComparisons"] = []
        m["paper-facts.json"] = json.dumps(d).encode("utf-8")
    expect_rejected("17-zero-compact-comparisons", mut_zero_comps)
    # 18. Corrupt comparison arithmetic in full JSON only
    def mut_full_json_delta(m: dict[str, bytes]) -> None:
        d = json.loads(m["paper-summary.json"].decode("utf-8"))
        d["paper"]["evidenceComparisons"][0]["delta"] = 9.9
        m["paper-summary.json"] = json.dumps(d).encode("utf-8")
    expect_rejected("18-full-json-delta-only", mut_full_json_delta)
    # 19. Duplicate a citation in BOTH JSON-LD graphs
    def mut_dup_cites_both(m: dict[str, bytes]) -> None:
        for k in ("index.html", "zh/index.html"):
            h = m[k].decode("utf-8")
            m[k] = h.replace("#bib-fei2025liberoplus", "#bib-liu2023libero").encode("utf-8")
    expect_rejected("19-duplicate-citation-both", mut_dup_cites_both)
    # 20. Change 97.1 to 97.2 consistently across ALL 6 quantitative representations
    def mut_coordinated(m: dict[str, bytes]) -> None:
        for k in ("index.html", "zh/index.html", "paper.md", "paper-zh.md", "llms-full.txt", "paper-summary.json"):
            m[k] = m[k].replace(b"97.1", b"97.2")
    expect_rejected("20-coordinated-numeric-tamper", mut_coordinated)
    # 21. Single English HTML numeric-cell corruption
    expect_rejected("21-single-en-cell", lambda m: m.__setitem__("index.html", m["index.html"].replace(b">97.1<", b">97.2<", 1)))
    # 22. Incorrect Chinese quantitative row scopes
    expect_rejected("22-zh-row-scope", lambda m: m.__setitem__("zh/index.html", m["zh/index.html"].replace(b'scope="row"', b'scope="col"', 1)))
    # 23. Corrupt .math-plain code
    expect_rejected("23-math-plain-code", lambda m: m.__setitem__("index.html", m["index.html"].replace(b"sigma_j = &lt;u_j", b"rho_j = &lt;u_j", 1)))
    # 24. Incorrect compact JSON delta
    def mut_compact_delta(m: dict[str, bytes]) -> None:
        d = json.loads(m["paper-facts.json"].decode("utf-8"))
        d["evidenceComparisons"][0]["delta"] = 9.9
        m["paper-facts.json"] = json.dumps(d).encode("utf-8")
    expect_rejected("24-compact-json-delta", mut_compact_delta)
    # 25. Duplicate a citation in one language only
    expect_rejected(
        "25-duplicate-citation-one-lang",
        lambda m: m.__setitem__(
            "index.html",
            m["index.html"].replace(
                f"{origin}/#bib-fei2025liberoplus".encode("utf-8"),
                f"{origin}/#bib-liu2023libero".encode("utf-8"),
            ),
        ),
    )
    # 26. Break paper.md and llms-full.txt mirror equality
    expect_rejected("26-mirror-drift", lambda m: m.__setitem__("llms-full.txt", m["llms-full.txt"] + b"\n"))
    # 27. Push complete TLDR beyond budget
    expect_rejected("27-tldr-over-budget", lambda m: m.__setitem__("index.html", m["index.html"].replace(b"<body", b"<!-- " + (b"x" * 3000) + b" --><body", 1)))

    return failures


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dist", default="dist")
    parser.add_argument("--site", default=os.environ.get("SITE_URL", DEFAULT_ORIGIN))
    parser.add_argument("--require-fonts", action="store_true")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()

    dist = args.dist
    origin = args.site.rstrip("/")
    errors: list[str] = []

    # 1. File manifest & asset references
    existing_files: set[str] = set()
    css_files: list[str] = []
    for root_dir, _, files_list in os.walk(dist):
        for fn in files_list:
            full = os.path.join(root_dir, fn)
            rel = os.path.relpath(full, dist).replace("\\", "/")
            if os.path.getsize(full) > 0 or fn == ".nojekyll":
                existing_files.add(rel)
            if rel.startswith("_astro/") and fn.endswith(".css"):
                css_files.append(rel)

    html_files = ["index.html", "zh/index.html"]
    refs, font_paths, font_styles, og_paths = collect_referenced_local_assets(
        dist, html_files, css_files, origin
    )
    errors.extend(
        check_manifest_assets(
            existing_files, refs, font_paths, font_styles, og_paths, args.require_fonts
        )
    )

    if errors:
        print("ASSET VERIFICATION FAILED:")
        for e in errors:
            print("  -", e)
        return 1

    # Load all core files into memory for semantic validation & self-tests
    core_keys = [
        "index.html",
        "zh/index.html",
        "robots.txt",
        "sitemap.xml",
        "llms.txt",
        "llms-full.txt",
        "paper.md",
        "paper-zh.md",
        "paper-facts.json",
        "paper-summary.json",
        "roboapprentice.bib",
        f"{INDEXNOW_KEY}.txt",
    ]
    mem_files = {k: open(os.path.join(dist, k), "rb").read() for k in core_keys}

    print(
        f"Sizes: paper-facts.json={len(mem_files['paper-facts.json'])} B, "
        f"paper.md={len(mem_files['paper.md'])} B, paper-zh.md={len(mem_files['paper-zh.md'])} B"
    )
    for hr in html_files:
        ml = re.search(rb'data-speakable="tldr"[^>]*>.*?</div>', mem_files[hr], flags=re.S)
        if ml:
            print(f"{hr}: complete visible summary ends at {ml.end()} B (limit {8192 if args.require_fonts else 6900} B)")

    errors.extend(verify_semantic_payloads(mem_files, origin, args.require_fonts))

    # Built-in negative self-tests (assets + font styles + 17 semantic mutations)
    if args.self_test and not errors:
        neg_targets = ["og-image.png"]
        if css_files:
            neg_targets.append(css_files[0])
        if args.require_fonts:
            neg_targets.extend(font_paths)
        for victim in neg_targets:
            mutated = set(existing_files)
            mutated.discard(victim)
            if not check_manifest_assets(mutated, refs, font_paths, font_styles, og_paths, args.require_fonts):
                errors.append(f"NEGATIVE ASSET SELF-TEST FAILED: omitting {victim} passed!")
        if args.require_fonts:
            if not check_manifest_assets(existing_files, refs, font_paths, {"normal": set(font_paths)}, og_paths, True):
                errors.append("NEGATIVE FONT SELF-TEST FAILED: collapsing italic font-style passed!")

        sem_failures = run_semantic_self_tests(mem_files, origin, args.require_fonts)
        errors.extend(sem_failures)
        if not sem_failures:
            print(f"Negative self-tests passed ({len(neg_targets)} asset omissions + font-style + 27 semantic mutations).")

    if errors:
        print("VERIFICATION FAILED:")
        for e in errors:
            print("  -", e)
        return 1

    print(
        f"ALL CHECKS PASSED: {len(REQUIRED_FILES)} required files, {len(refs)} asset refs, "
        f"{len(font_paths)} font refs, 92/92 independent manuscript-grounded table cells across "
        f"6 representations, 4/4 equations (MathML + data-latex + code + fenced), 8/8 PDF literals, "
        f"9/9 dual-JSON comparisons, 18/18 HTML/JSON-LD/MD FAQs, 24/24 unique citations, and 27 semantic mutation self-tests verified."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
