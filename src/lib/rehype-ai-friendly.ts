import type { Element, ElementContent, Node, Parent, Root, Text } from "hast";

const PLAIN_EQUATIONS: Record<number, string> = {
  1: "sigma_j = <u_j, r_j^-, r_j^+, pred(j)>",
  2: "b_i = <g_i, S_i, rho_i, gamma_i, Pi_i, v_i, R_i>",
  3: "v_i = fail if some p_k is contradicted; pass if every p_k is supported; inconclusive otherwise",
  4: "b'_i = Edit(b_i, Delta S_i, Delta rho_i, Delta v_i)",
};

interface RefGroupSpec {
  id: string;
  enTitle: string;
  zhTitle: string;
  bibIds: string[];
}

const REFERENCE_GROUPS: RefGroupSpec[] = [
  {
    id: "refs-benchmarks-vla",
    enTitle: "Evaluated Benchmarks & VLA Baselines (RoboApprentice)",
    zhTitle: "RoboApprentice 评估基准与 VLA 对比基线",
    bibIds: [
      "bib-liu2023libero",
      "bib-fei2025liberoplus",
      "bib-kim2025openvlaoft",
      "bib-wu2026vlanext",
      "bib-internrobotics2026internvla",
    ],
  },
  {
    id: "refs-manipulation-policies",
    enTitle: "Language-Guided & Generalist Manipulation Policies (Cited by RoboApprentice)",
    zhTitle: "RoboApprentice 引用的语言引导与通用操作策略",
    bibIds: [
      "bib-liang2022cap",
      "bib-huang2023voxposer",
      "bib-huang2024rekep",
      "bib-suris2023vipergpt",
      "bib-black2024pi0",
      "bib-kim2024openvla",
      "bib-belkhale2024rth",
    ],
  },
  {
    id: "refs-failure-verification",
    enTitle: "Failure Detection & Execution Verification (Cited by RoboApprentice)",
    zhTitle: "RoboApprentice 引用的失败检测与执行核验方法",
    bibIds: [
      "bib-huang2022innermonologue",
      "bib-rana2023sayplan",
      "bib-zhou2025codeasmonitor",
      "bib-xia2025phoenix",
      "bib-chi2025instructflow",
      "bib-panagopoulou2025viunit",
    ],
  },
  {
    id: "refs-skill-memory",
    enTitle: "Skill Acquisition & Persistent Agent Memory (Cited by RoboApprentice)",
    zhTitle: "RoboApprentice 引用的技能获取与持久化智能体记忆",
    bibIds: [
      "bib-shinn2023reflexion",
      "bib-wang2024voyager",
      "bib-wang2026skillmemo",
      "bib-lu2026aspire",
      "bib-zhang2026skillcomp",
      "bib-wang2026pyruareal",
    ],
  },
];

function isElement(node: Node | undefined): node is Element {
  return Boolean(node && node.type === "element");
}

function getText(node: Node): string {
  if (node.type === "text") return (node as Text).value;
  if ("children" in node && Array.isArray((node as Parent).children)) {
    return (node as Parent).children.map(getText).join("");
  }
  return "";
}

function hasClass(el: Element, cls: string): boolean {
  const c = el.properties?.className;
  if (Array.isArray(c)) return c.includes(cls);
  if (typeof c === "string") return c.split(/\s+/).includes(cls);
  return false;
}

function walk(
  node: Parent,
  visitor: (parent: Parent, child: Element, index: number) => void,
) {
  if (!Array.isArray(node.children)) return;
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (isElement(child)) {
      visitor(node, child, i);
      walk(child, visitor);
    }
  }
}

function isTableCaptionParagraph(el: Element): boolean {
  if (el.tagName !== "p") return false;
  const text = getText(el).trim();
  return /^(Table\s+\d+|Runtime|Notation|Positioning|表\s*\d+|运行耗时|符号|相关工作)/.test(
    text,
  );
}

function resolveTableId(captionText: string): string | undefined {
  const t = captionText.trim();
  if (/^(Table\s*1|表\s*1)\b/i.test(t)) return "table-1";
  if (/^(Table\s*2|表\s*2)\b/i.test(t)) return "table-2";
  if (/^(Table\s*3|表\s*3)\b/i.test(t)) return "table-3";
  if (/^(Table\s*4|表\s*4)\b/i.test(t)) return "table-4";
  if (/^(Table\s*5|表\s*5)\b/i.test(t)) return "table-5";
  if (/^(Runtime|运行耗时)/i.test(t)) return "table-runtime";
  if (/^(Notation|符号)/i.test(t)) return "table-notation";
  if (/^(Positioning|相关工作)/i.test(t)) return "table-related-work";
  return undefined;
}

function stripTrailingColon(children: ElementContent[]): ElementContent[] {
  if (!children.length) return children;
  const last = children[children.length - 1];
  if (last.type === "text") {
    last.value = last.value.replace(/[:：]\s*$/, ".");
  } else if (isElement(last) && last.children.length > 0) {
    stripTrailingColon(last.children);
  }
  return children;
}

function cleanMathTextNodes(node: Parent) {
  if (!Array.isArray(node.children)) return;
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child.type === "text") {
      (child as Text).value = (child as Text).value
        .replace(/[\u2061\u2062\u2063\u2009]/g, "")
        .replace(/\u00a0/g, " ");
    } else if (isElement(child)) {
      cleanMathTextNodes(child);
    }
  }
}

function extractEqNumber(latex: string): number | null {
  const m = latex.match(/\\tag\{(\d+)\}/);
  return m ? Number(m[1]) : null;
}

function linkifyAndPolishCslEntry(el: Element) {
  if (!Array.isArray(el.children)) return;
  const newChildren: ElementContent[] = [];
  for (const child of el.children) {
    if (child.type === "text") {
      const value = child.value
        .replace(/,\s*&\s*others\./g, ", et al.")
        .replace(/\s*&\s*others\./g, " et al.")
        .replace(/\$\\pi_0\$/g, "π₀");
      const urlRegex = /(https?:\/\/[^\s<]+)/g;
      let lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = urlRegex.exec(value)) !== null) {
        if (match.index > lastIndex) {
          newChildren.push({
            type: "text",
            value: value.slice(lastIndex, match.index),
          });
        }
        let rawUrl = match[1];
        let trailing = "";
        while (/[.,;)]$/.test(rawUrl)) {
          trailing = rawUrl.slice(-1) + trailing;
          rawUrl = rawUrl.slice(0, -1);
        }
        newChildren.push({
          type: "element",
          tagName: "a",
          properties: {
            href: rawUrl,
            rel: "noopener noreferrer",
          },
          children: [{ type: "text", value: rawUrl }],
        });
        if (trailing) {
          newChildren.push({ type: "text", value: trailing });
        }
        lastIndex = match.index + match[1].length;
      }
      if (lastIndex < value.length) {
        newChildren.push({ type: "text", value: value.slice(lastIndex) });
      }
    } else if (isElement(child)) {
      linkifyAndPolishCslEntry(child);
      newChildren.push(child);
    } else {
      newChildren.push(child);
    }
  }
  el.children = newChildren;
}

/**
 * Rehype plugin for maximum AI/parser resilience and evidence addressability:
 * 1. Cleans KaTeX MathML (<semantics>/<annotation> -> data-latex, strips invisible chars),
 *    assigns stable equation anchors `#eq-1`..`#eq-4`, and appends a code-protected visible
 *    plain-text formula (`<p class="math-plain">Eq. (N): <code>...</code></p>`).
 * 2. Promotes preceding table caption paragraphs into semantic <caption> elements and assigns
 *    stable table anchors (`#table-notation`, `#table-1`..`#table-5`, `#table-runtime`, `#table-related-work`).
 * 3. Adds `scope="col"` on all thead headers and `<th scope="row">` on first-column row keys.
 * 4. Linkifies arXiv URLs inside `#refs` `.csl-entry` nodes, normalizes `, & others.` -> `, et al.`,
 *    and segments `#refs` into four compact thematic `<section><h3>...</h3><ol><li id="bib-*">...</ol></section>` groups.
 */
export function rehypeAiFriendly() {
  return (tree: Root) => {
    const isChineseDoc = getText(tree).includes("参考文献");

    walk(tree, (_parent, el) => {
      if (el.tagName === "span" && hasClass(el, "katex")) {
        let mathEl: Element | null = null;
        walk(el, (_p, c) => {
          if (c.tagName === "math" && c.properties?.display === "block") {
            mathEl = c;
          }
        });
        if (mathEl) {
          const targetMath = mathEl as Element;
          let latex = "";
          if (Array.isArray(targetMath.children)) {
            const semIdx = targetMath.children.findIndex(
              (c) => isElement(c) && c.tagName === "semantics",
            );
            if (semIdx !== -1) {
              const sem = targetMath.children[semIdx] as Element;
              const kept: ElementContent[] = [];
              for (const child of sem.children) {
                if (isElement(child) && child.tagName === "annotation") {
                  latex = getText(child).trim();
                } else {
                  kept.push(child);
                }
              }
              if (latex) {
                targetMath.properties = {
                  ...(targetMath.properties || {}),
                  "data-latex": latex,
                };
              }
              targetMath.children.splice(semIdx, 1, ...kept);
            }
            cleanMathTextNodes(targetMath);
          }

          const eqNum = extractEqNumber(latex);
          el.tagName = "div";
          el.properties = {
            ...(el.properties || {}),
            className: ["math-block"],
            ...(eqNum ? { id: `eq-${eqNum}` } : {}),
          };

          if (eqNum && PLAIN_EQUATIONS[eqNum]) {
            const plainLine: Element = {
              type: "element",
              tagName: "p",
              properties: {
                className: [
                  "math-plain",
                  "mt-1",
                  "mb-0",
                  "text-center",
                  "text-xs",
                  "text-zinc-600",
                ],
              },
              children: [
                { type: "text", value: `Eq. (${eqNum}): ` },
                {
                  type: "element",
                  tagName: "code",
                  properties: { className: ["font-mono", "text-xs"] },
                  children: [{ type: "text", value: PLAIN_EQUATIONS[eqNum] }],
                },
              ],
            };
            el.children = [...el.children, plainLine];
          }
        }
      }

      // Table column & row header semantics
      if (el.tagName === "table") {
        walk(el, (_p, sub) => {
          if (sub.tagName === "thead") {
            walk(sub, (_pp, th) => {
              if (th.tagName === "th") {
                th.properties = { ...(th.properties || {}), scope: "col" };
              }
            });
          }
        });
        walk(el, (_p, sub) => {
          if (sub.tagName === "tbody") {
            for (const row of sub.children) {
              if (isElement(row) && row.tagName === "tr") {
                const firstCell = row.children.find((c) => isElement(c)) as
                  | Element
                  | undefined;
                if (firstCell && firstCell.tagName === "td") {
                  firstCell.tagName = "th";
                  firstCell.properties = {
                    ...(firstCell.properties || {}),
                    scope: "row",
                    className: ["font-normal", "text-left"],
                  };
                }
              }
            }
          }
        });
      }

      if (el.tagName === "div" && hasClass(el, "csl-entry")) {
        linkifyAndPolishCslEntry(el);
      }
    });

    // Segment #refs into compact thematic <section><h3>...</h3><ol><li id="bib-*">...</ol></section>
    walk(tree, (_parent, el) => {
      if (el.tagName === "div" && el.properties?.id === "refs") {
        const entryMap = new Map<string, Element>();
        const ungrouped: Element[] = [];
        for (const child of el.children) {
          if (isElement(child) && hasClass(child, "csl-entry")) {
            const id = typeof child.properties?.id === "string" ? child.properties.id : "";
            child.tagName = "li";
            if (id) {
              entryMap.set(id, child);
            } else {
              ungrouped.push(child);
            }
          }
        }
        const usedIds = new Set<string>();
        const sections: ElementContent[] = [];
        for (const group of REFERENCE_GROUPS) {
          const items: Element[] = [];
          for (const bibId of group.bibIds) {
            const item = entryMap.get(bibId);
            if (item) {
              items.push(item);
              usedIds.add(bibId);
            }
          }
          if (!items.length) continue;
          sections.push({
            type: "element",
            tagName: "section",
            properties: { "aria-labelledby": group.id, className: ["mt-6"] },
            children: [
              {
                type: "element",
                tagName: "h3",
                properties: {
                  id: group.id,
                  className: ["mt-4", "mb-2", "text-base", "font-semibold", "text-zinc-800"],
                },
                children: [
                  {
                    type: "text",
                    value: isChineseDoc ? group.zhTitle : group.enTitle,
                  },
                ],
              },
              {
                type: "element",
                tagName: "ol",
                properties: { className: ["list-none", "pl-0", "mt-0"] },
                children: items,
              },
            ],
          });
        }
        const leftovers: Element[] = [];
        for (const [id, item] of entryMap.entries()) {
          if (!usedIds.has(id)) leftovers.push(item);
        }
        leftovers.push(...ungrouped);
        if (leftovers.length) {
          sections.push({
            type: "element",
            tagName: "ol",
            properties: { className: ["list-none", "pl-0"] },
            children: leftovers,
          });
        }
        if (sections.length) {
          el.children = sections;
        }
      }
    });

    // Promote immediately-preceding caption <p> into semantic <table><caption> + assign table ID
    function promoteTableCaptions(parent: Parent) {
      if (!Array.isArray(parent.children)) return;
      for (let i = 0; i < parent.children.length; i++) {
        const child = parent.children[i];
        if (!isElement(child)) continue;

        if (child.tagName === "table") {
          let prevIdx = i - 1;
          while (
            prevIdx >= 0 &&
            parent.children[prevIdx].type === "text" &&
            !(parent.children[prevIdx] as Text).value.trim()
          ) {
            prevIdx--;
          }
          if (prevIdx >= 0) {
            const prev = parent.children[prevIdx];
            if (isElement(prev) && isTableCaptionParagraph(prev)) {
              const captionText = getText(prev).trim();
              const tableId = resolveTableId(captionText);
              if (tableId) {
                child.properties = { ...(child.properties || {}), id: tableId };
              }
              const captionEl: Element = {
                type: "element",
                tagName: "caption",
                properties: {
                  className: [
                    "mb-2",
                    "text-left",
                    "text-sm",
                    "font-normal",
                    "text-zinc-700",
                    "dark:text-zinc-300",
                    "caption-top",
                  ],
                },
                children: stripTrailingColon(prev.children),
              };
              child.children = [captionEl, ...child.children];
              parent.children.splice(prevIdx, 1);
              i--;
            }
          }
        } else {
          promoteTableCaptions(child);
        }
      }
    }

    promoteTableCaptions(tree);
  };
}
