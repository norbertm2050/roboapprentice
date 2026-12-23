#!/usr/bin/env python3
"""Comprehensive build, asset, semantic, mathematical, numeric, and retrieval verifier for RoboApprentice.

Runs both locally and in GitHub Actions CI. Includes negative in-memory manifest tests
for missing fonts (normal + italic), missing og-image.png, missing CSS, AND strict semantic
validation of:
- @font-face font-style coverage (both normal and italic pointing to distinct existing WOFF2s)
- Complete visible summary (<div data-speakable="tldr">) within 8 KiB budget
- Zero nested <p> tags and duplicate DOM IDs
- Exact equation `.math-plain code` equality against `paper-summary.json` (4/4)
- Exact 91/91 numeric table cell equality across EN HTML, ZH HTML, EN MD, ZH MD, llms-full.txt, and JSON
- Decimal arithmetic verification on all evidenceComparisons
- Bilingual JSON-LD ScholarlyArticle identity + 24/24 shared citation @ids
- Localized Chinese HTML bibliography group headings (4/4)
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from decimal import Decimal, ROUND_HALF_UP
from html.parser import HTMLParser
from urllib.parse import urlparse

DEFAULT_ORIGIN = "https://roboapprentice.219214.xyz"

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
    "c7e3b94a51f0482db6a89e3c4f1d2076.txt",
    "og-image.png",
    "favicon.svg",
    "CNAME",
    ".nojekyll",
]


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
    """Standards-based HTML parser checking nested <p>, IDs, speakable slots, tables, math-plain, refs."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.p_depth = 0
        self.nested_p_errors: list[str] = []
        self.ids: list[str] = []
        self.speakable_texts: dict[str, list[str]] = {}
        self._speakable_stack: list[str | None] = []
        self._tag_stack: list[str] = []
        self.element_order_ids: list[str] = []

        self._cur_table_id: str | None = None
        self._in_tbody = False
        self._cur_row: list[dict[str, str]] | None = None
        self._cur_cell: dict[str, str] | None = None
        self.tables_body: dict[str, list[list[dict[str, str]]]] = {}
        self.table_captions: set[str] = set()

        self.math_blocks: dict[str, dict[str, object]] = {}
        self._cur_eq_id: str | None = None
        self._in_math_plain = False
        self._in_math_plain_code = False

        self.jsonld_blocks: list[str] = []
        self._in_jsonld = False
        self._jsonld_buf: list[str] = []

        self._in_refs = False
        self._in_ref_h3 = False
        self._ref_h3_buf: list[str] = []
        self.ref_group_headings: list[str] = []

    def handle_starttag(self, tag: str, attrs_list: list[tuple[str, str | None]]) -> None:
        attrs = dict(attrs_list)
        self._tag_stack.append(tag)

        el_id = attrs.get("id")
        if el_id:
            self.ids.append(el_id)
            self.element_order_ids.append(el_id)

        if tag == "p":
            if self.p_depth > 0:
                self.nested_p_errors.append(f"Nested <p> detected (attrs={attrs})")
            self.p_depth += 1

        sp = attrs.get("data-speakable")
        self._speakable_stack.append(sp)
        if sp:
            self.speakable_texts.setdefault(sp, [])

        if tag == "table" and el_id:
            self._cur_table_id = el_id
            self.tables_body.setdefault(el_id, [])

        if self._cur_table_id and tag == "caption":
            self.table_captions.add(self._cur_table_id)

        if self._cur_table_id and tag == "tbody":
            self._in_tbody = True
        if self._in_tbody and tag == "tr":
            self._cur_row = []
        if self._cur_row is not None and tag in ("th", "td"):
            self._cur_cell = {
                "tag": tag,
                "scope": attrs.get("scope") or "",
                "text": "",
            }

        if tag == "div" and el_id and re.fullmatch(r"eq-\d+", el_id):
            self._cur_eq_id = el_id
            self.math_blocks[el_id] = {"plain_p": False, "plain_code": False, "code_text": ""}
        if self._cur_eq_id and tag == "p" and "math-plain" in (attrs.get("class") or "").split():
            self._in_math_plain = True
            self.math_blocks[self._cur_eq_id]["plain_p"] = True
        if self._in_math_plain and tag == "code":
            self._in_math_plain_code = True
            self.math_blocks[self._cur_eq_id]["plain_code"] = True

        if tag == "div" and el_id == "refs":
            self._in_refs = True
        if self._in_refs and tag == "h3":
            self._in_ref_h3 = True
            self._ref_h3_buf = []

        if tag == "script" and attrs.get("type") == "application/ld+json":
            self._in_jsonld = True
            self._jsonld_buf = []

    def handle_endtag(self, tag: str) -> None:
        if tag == "p" and self.p_depth > 0:
            self.p_depth -= 1
        if self._speakable_stack:
            self._speakable_stack.pop()
        if self._tag_stack:
            self._tag_stack.pop()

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

        if tag == "code" and self._in_math_plain_code:
            self._in_math_plain_code = False
        if tag == "p" and self._in_math_plain:
            self._in_math_plain = False
        if tag == "div" and self._cur_eq_id and not self._in_math_plain:
            self._cur_eq_id = None

        if tag == "h3" and self._in_ref_h3:
            self._in_ref_h3 = False
            self.ref_group_headings.append("".join(self._ref_h3_buf).strip())
        if tag == "div" and self._in_refs and "div" not in self._tag_stack[-1:]:
            self._in_refs = False

        if tag == "script" and self._in_jsonld:
            self._in_jsonld = False
            self.jsonld_blocks.append("".join(self._jsonld_buf))

    def handle_data(self, data: str) -> None:
        for sp in self._speakable_stack:
            if sp:
                self.speakable_texts[sp].append(data)
        if self._cur_cell is not None:
            self._cur_cell["text"] += data
        if self._in_math_plain_code and self._cur_eq_id:
            self.math_blocks[self._cur_eq_id]["code_text"] = (
                str(self.math_blocks[self._cur_eq_id]["code_text"]) + data
            )
        if self._in_ref_h3:
            self._ref_h3_buf.append(data)
        if self._in_jsonld:
            self._jsonld_buf.append(data)


def round1(val: Decimal) -> Decimal:
    return val.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def expected_numeric_tables(summary: dict) -> dict[str, list[list[str]]]:
    t = summary["paper"]["tables"]
    return {
        "table-1": [[f"{r['libero']:.1f}", f"{r['liberoPlus']:.1f}"] for r in t["table1Benchmarks"]],
        "table-2": [
            [f"{r['sr']:.1f}", f"{r['rec']:.1f}", f"{r['acq']:.1f}"]
            for r in t["table2MatchedAndAblations"]
        ],
        "table-3": [
            [f"{r['full']:.1f}", f"{r['noPrior']:.1f}", f"{r['fixedLib']:.1f}"]
            for r in t["table3ZeroShotTransfer"]
        ],
        "table-4": [
            [
                f"{r['det']:.1f}",
                f"{r['recFull']:.1f}",
                f"{r['recNoCheck']:.1f}",
                f"{r['taskFull']:.1f}",
                f"{r['taskNoCheck']:.1f}",
                f"{r['tryFull']:.1f}",
                f"{r['tryNoCheck']:.1f}",
            ]
            for r in t["table4Disturbances"]
        ],
        "table-5": [
            [f"{r['success']:.1f}", f"{r['repeatErr']:.1f}", f"{r['retain']:.1f}"]
            for r in t["table5MemoryModes"]
        ],
        "table-runtime": [
            [f"{r['inferenceS']:.1f}", f"{r['executionS']:.1f}", f"{r['acts']:.1f}"]
            for r in t["fig6bRuntimeCost"]
        ],
    }


def extract_md_table_rows(md_text: str, heading_pattern: str) -> list[list[str]]:
    m = re.search(heading_pattern, md_text)
    if not m:
        return []
    sub = md_text[m.end() :]
    lines = sub.splitlines()
    rows: list[list[str]] = []
    in_table = False
    for line in lines:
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


def verify_comparison_arithmetic(facts: dict, summary: dict) -> list[str]:
    errors: list[str] = []
    for comp in facts.get("evidenceComparisons", []):
        base = Decimal(str(comp["baselineValue"]))
        ours = Decimal(str(comp["roboApprenticeValue"]))
        expected_delta = round1(ours - base)
        if Decimal(str(comp["delta"])) != expected_delta:
            errors.append(
                f"Delta mismatch for {comp['claim']}: got {comp['delta']}, expected {expected_delta}"
            )
        if "relativeChangePercent" in comp:
            expected_rel = round1(((ours - base) / base) * Decimal("100"))
            if Decimal(str(comp["relativeChangePercent"])) != expected_rel:
                errors.append(
                    f"Rel change mismatch for {comp['claim']}: got {comp['relativeChangePercent']}, expected {expected_rel}"
                )

    if facts.get("keyStudies") != summary["paper"].get("keyStudies"):
        # keyStudies in compact JSON includes qualitativeRollouts; check shared keys strictly
        for k, v in summary["paper"].get("keyStudies", {}).items():
            if facts.get("keyStudies", {}).get(k) != v:
                errors.append(f"paper-facts.json keyStudies.{k} diverges from paper-summary.json")
    return errors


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

    # 1. Existing file manifest
    existing_files: set[str] = set()
    css_files: list[str] = []
    for root_dir, _, files in os.walk(dist):
        for fn in files:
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

    # 1b. Built-in negative self-tests
    if args.self_test:
        neg_targets = ["og-image.png"]
        if css_files:
            neg_targets.append(css_files[0])
        if args.require_fonts:
            neg_targets.extend(font_paths)
        for victim in neg_targets:
            mutated = set(existing_files)
            mutated.discard(victim)
            neg_errs = check_manifest_assets(
                mutated, refs, font_paths, font_styles, og_paths, args.require_fonts
            )
            if not neg_errs:
                errors.append(f"NEGATIVE SELF-TEST FAILED: omitting {victim} still passed gate!")
        if args.require_fonts:
            collapsed_styles = {"normal": set(font_paths)}
            style_errs = check_manifest_assets(
                existing_files, refs, font_paths, collapsed_styles, og_paths, True
            )
            if not style_errs:
                errors.append("NEGATIVE SELF-TEST FAILED: collapsing italic font-style still passed gate!")
        print(f"Negative self-tests passed ({len(neg_targets)} asset omissions + font-style check).")

    # 2. Byte budgets & JSON validation
    facts_path = os.path.join(dist, "paper-facts.json")
    summary_path = os.path.join(dist, "paper-summary.json")
    paper_md_path = os.path.join(dist, "paper.md")
    llms_full_path = os.path.join(dist, "llms-full.txt")
    llms_txt_path = os.path.join(dist, "llms.txt")
    paper_zh_md_path = os.path.join(dist, "paper-zh.md")

    facts = json.load(open(facts_path, encoding="utf-8"))
    summary = json.load(open(summary_path, encoding="utf-8"))
    expected_tables = expected_numeric_tables(summary)
    total_cells = sum(len(c) for rows in expected_tables.values() for c in rows)
    expected_eq_plain = {
        eq["anchor"].lstrip("#"): eq["plainText"] for eq in summary["paper"]["equations"]
    }

    facts_bytes = os.path.getsize(facts_path)
    paper_md_bytes = os.path.getsize(paper_md_path)
    paper_zh_md_bytes = os.path.getsize(paper_zh_md_path)
    print(
        f"Sizes: paper-facts.json={facts_bytes} B, paper.md={paper_md_bytes} B, paper-zh.md={paper_zh_md_bytes} B"
    )

    if facts_bytes > 8192:
        errors.append(f"paper-facts.json exceeds 8 KiB: {facts_bytes} B")
    if paper_md_bytes > 32768:
        errors.append(f"paper.md exceeds 32 KiB: {paper_md_bytes} B")

    errors.extend(verify_comparison_arithmetic(facts, summary))

    # 3. Markdown semantic, equation, and 91/91 table checks
    llms_txt = open(llms_txt_path, encoding="utf-8").read()
    for needle in ["99.9%", "92.4%", "88.4%", "82.4%", "7.8%", "94.0%", "87.6 s"]:
        if needle not in llms_txt:
            errors.append(f"llms.txt missing headline result: {needle}")

    paper_md = open(paper_md_path, encoding="utf-8").read()
    llms_full = open(llms_full_path, encoding="utf-8").read()
    paper_zh_md = open(paper_zh_md_path, encoding="utf-8").read()

    if paper_md != llms_full:
        errors.append("llms-full.txt does not match paper.md exactly")

    for label, md_txt in [("paper.md", paper_md), ("paper-zh.md", paper_zh_md)]:
        fenced_math = re.findall(r"```math\n.*?\n```", md_txt, flags=re.S)
        if len(fenced_math) != 4:
            errors.append(f"{label}: expected 4 fenced math blocks, found {len(fenced_math)}")
        for eq_id, plain in expected_eq_plain.items():
            if f"`{plain}`" not in md_txt:
                errors.append(f"{label}: missing exact inline-code formula for {eq_id}")
        arxiv_links = re.findall(r"\[arXiv:\d+\.\d+\]\(https://arxiv\.org/abs/\d+\.\d+\)", md_txt)
        if len(arxiv_links) != 4:
            errors.append(f"{label}: expected 4 clickable arXiv links, found {len(arxiv_links)}")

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
        got = [r[1:] for r in rows]
        if got != expected_tables[tid]:
            errors.append(f"{label} {tid}: numeric values mismatch paper-summary.json")

    for needle in ["40/40", "20/20", "0/6", "4/6", "91.8%", "80.6% 至 91.4%", "41.8%", "#table-runtime", "#table-related-work"]:
        if needle not in paper_zh_md:
            errors.append(f"paper-zh.md missing required parity content: {needle}")

    # 4. HTML semantic, byte-budget, 91/91 table values, 4/4 exact equations, and JSON-LD
    parsed_graphs: dict[str, dict] = {}
    tldr_limit = 8192 if args.require_fonts else 6900

    for html_rel in html_files:
        raw_bytes = open(os.path.join(dist, html_rel), "rb").read()
        html = raw_bytes.decode("utf-8")

        m_lead = re.search(rb'data-speakable="tldr"[^>]*>.*?</div>', raw_bytes, flags=re.S)
        if not m_lead:
            errors.append(f"{html_rel}: could not locate <div ... data-speakable=\"tldr\">...</div>")
        else:
            lead_end = m_lead.end()
            print(f"{html_rel}: complete visible summary ends at {lead_end} B (limit {tldr_limit} B)")
            if lead_end > tldr_limit:
                errors.append(f"{html_rel}: visible summary ends at {lead_end} B > {tldr_limit} B")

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

        tldr_txt = " ".join("".join(insp.speakable_texts.get("tldr", [])).split())
        abs_txt = " ".join("".join(insp.speakable_texts.get("abstract", [])).split())
        if len(tldr_txt) < 200:
            errors.append(f"{html_rel}: data-speakable='tldr' too short ({len(tldr_txt)} chars)")
        if len(abs_txt) < 400:
            errors.append(f"{html_rel}: data-speakable='abstract' too short ({len(abs_txt)} chars)")

        expected_all_tids = [
            "table-notation",
            "table-1",
            "table-2",
            "table-3",
            "table-4",
            "table-5",
            "table-runtime",
            "table-related-work",
        ]
        for tid in expected_all_tids:
            if tid not in insp.table_captions:
                errors.append(f"{html_rel}: missing semantic <caption> on #{tid}")

        for tid in ["table-1", "table-2", "table-3", "table-4", "table-5", "table-runtime"]:
            rows = insp.tables_body.get(tid, [])
            for r_idx, row in enumerate(rows):
                if not row or row[0]["tag"] != "th" or row[0]["scope"] != "row":
                    errors.append(f"{html_rel} {tid} row {r_idx}: first cell must be <th scope='row'>")
            got = [[c["text"] for c in r[1:]] for r in rows]
            if got != expected_tables[tid]:
                errors.append(f"{html_rel} {tid}: numeric values mismatch paper-summary.json\n  got={got}\n  exp={expected_tables[tid]}")

        if len(insp.math_blocks) != 4:
            errors.append(f"{html_rel}: expected 4 #eq-* blocks, found {len(insp.math_blocks)}")
        for eq_id, expected_formula in expected_eq_plain.items():
            info = insp.math_blocks.get(eq_id)
            if not info or not info["plain_p"] or not info["plain_code"]:
                errors.append(f"{html_rel}: {eq_id} missing <p class='math-plain'><code>...</code></p>")
            elif str(info["code_text"]) != expected_formula:
                errors.append(
                    f"{html_rel}: {eq_id} code formula mismatch:\n  got: {info['code_text']!r}\n  exp: {expected_formula!r}"
                )

        if html_rel == "zh/index.html":
            if len(insp.ref_group_headings) != 4 or not all(
                re.search(r"[\u4e00-\u9fff]", h) for h in insp.ref_group_headings
            ):
                errors.append(
                    f"{html_rel}: expected 4 localized Chinese reference group headings, got {insp.ref_group_headings}"
                )

        # Verify figures appear after their owning section headings
        order = insp.element_order_ids
        fig_owners = [
            ("how-roboapprentice-works", "fig-2"),
            ("skill-growth-demo-efficiency", "fig-5"),
            ("zero-shot-transfer-portability", "fig-3"),
            ("failure-detection-recovery", "fig-4"),
            ("memory-revision-efficiency", "fig-6"),
        ]
        for owner, fid in fig_owners:
            if owner not in order or fid not in order:
                errors.append(f"{html_rel}: missing #{owner} or #{fid}")
            elif order.index(fid) < order.index(owner):
                errors.append(f"{html_rel}: #{fid} appears before owning heading #{owner}")

        if html_rel == "index.html":
            for group_name, mapping in facts.get("anchors", {}).items():
                for key, url in mapping.items():
                    frag = url.split("#", 1)[1]
                    if frag not in seen_ids:
                        errors.append(f"paper-facts.json anchor {group_name}.{key} (#{frag}) missing in index.html")
            if len(facts.get("anchors", {}).get("faqs", {})) != 9:
                errors.append("paper-facts.json expected 9 FAQ anchors in anchors.faqs")

        if len(insp.jsonld_blocks) != 1:
            errors.append(f"{html_rel}: expected 1 JSON-LD script, found {len(insp.jsonld_blocks)}")
        else:
            parsed_graphs[html_rel] = json.loads(insp.jsonld_blocks[0])

    # 5. Bilingual JSON-LD scholarly graph identity check
    if "index.html" in parsed_graphs and "zh/index.html" in parsed_graphs:
        def get_article(g: dict) -> dict:
            for node in g["@graph"]:
                if node.get("@type") == "ScholarlyArticle":
                    return node
            return {}

        en_art = get_article(parsed_graphs["index.html"])
        zh_art = get_article(parsed_graphs["zh/index.html"])
        if en_art != zh_art:
            errors.append("Bilingual JSON-LD ScholarlyArticle nodes diverge between EN and ZH pages!")
        en_cites = [c.get("@id") for c in en_art.get("citation", [])]
        zh_cites = [c.get("@id") for c in zh_art.get("citation", [])]
        if len(en_cites) != 24 or en_cites != zh_cites:
            errors.append(
                f"Expected 24 shared citation @ids across EN and ZH, got EN={len(en_cites)}, ZH={len(zh_cites)}"
            )
        if "author" in en_art:
            errors.append("ScholarlyArticle should not contain invented author object")

    if errors:
        print("VERIFICATION FAILED:")
        for e in errors:
            print("  -", e)
        return 1

    print(
        f"ALL CHECKS PASSED: {len(REQUIRED_FILES)} required files, {len(refs)} asset refs, "
        f"{len(font_paths)} font refs, {total_cells}/{total_cells} exact table cells across "
        f"HTML+MD+JSON, 4/4 exact code-protected equations, 8/8 semantic table captions, "
        f"4 localized ZH ref headings, 24/24 shared JSON-LD citations, and Decimal arithmetic verified."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
