import { surveyQuestions } from "./survey-schema.js";
import { readCrossword, crosswordEntries } from "./crossword-schema.js";
/**
 * Compile semantic AST to HTML-like markup (custom element names preserved).
 */

import {
  findEbookRoot,
  elementTextContent,
  generateEbookToc,
  prepareEbookHeadings,
  renderTocHtml,
  renderTocPlainText,
} from "./ebook.js";

/**
 * @typedef {import("./parser.js").ElementNode} ElementNode
 * @typedef {import("./parser.js").TextNode} TextNode
 */

/**
 * @typedef {Object} CompileOptions
 * @property {"html" | "plain-text"} [format]
 * @property {boolean} [includeCover]
 */

/**
 * @param {string} value
 * @returns {string}
 */
function escapeText(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * @param {string} value
 * @returns {string}
 */
function escapeAttr(value) {
  return escapeText(value).replace(/"/g, "&quot;");
}

const MONTH_NAMES = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAY_HEADERS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * @param {ElementNode} node
 * @returns {string}
 */
function textContent(node) {
  return node.children
    .filter((child) => child.type === "text")
    .map((child) => child.value.trim())
    .join("\n");
}

/**
 * @param {ElementNode} node
 * @param {string} name
 * @returns {ElementNode | undefined}
 */
function childElement(node, name) {
  return node.children.find(
    (child) => child.type === "element" && child.name === name
  );
}

/**
 * @param {ElementNode} node
 * @param {string} name
 * @returns {ElementNode[]}
 */
function childrenElements(node, name) {
  return node.children.filter(
    (child) => child.type === "element" && child.name === name
  );
}

/**
 * @param {string} text
 * @returns {number | null}
 */
function parsePositiveInt(text) {
  const value = parseInt(text.trim(), 10);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * @param {number} year
 * @param {number} month
 * @returns {number}
 */
function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

/**
 * @param {number} year
 * @param {number} month
 * @param {Set<number>} eventDays
 * @param {number} cellIndent
 * @returns {string}
 */
function buildMonthTable(year, month, eventDays, cellIndent) {
  const totalDays = daysInMonth(year, month);
  const firstDay = new Date(year, month - 1, 1).getDay();
  const pad = " ".repeat(cellIndent);

  /** @type {string[]} */
  const lines = [];
  lines.push(
    `${pad}<table class="mml-calendar">`
  );
  lines.push(
    `${pad}  <caption>${MONTH_NAMES[month]} ${year}</caption>`
  );
  lines.push(`${pad}  <thead>`);
  lines.push(
    `${pad}    <tr>${WEEKDAY_HEADERS.map((day) => `<th>${day}</th>`).join("")}</tr>`
  );
  lines.push(`${pad}  </thead>`);
  lines.push(`${pad}  <tbody>`);

  let day = 1;
  while (day <= totalDays) {
    lines.push(`${pad}    <tr>`);
    for (let column = 0; column < 7; column++) {
      if (day === 1 && column < firstDay) {
        lines.push(`${pad}      <td></td>`);
        continue;
      }
      if (day > totalDays) {
        lines.push(`${pad}      <td></td>`);
        continue;
      }

      const classes = eventDays.has(day) ? ' class="mml-event-day"' : "";
      lines.push(`${pad}      <td${classes}>${day}</td>`);
      day++;
    }
    lines.push(`${pad}    </tr>`);
  }

  lines.push(`${pad}  </tbody>`);
  lines.push(`${pad}</table>`);
  return lines.join("\n");
}

/**
 * @param {ElementNode} node
 * @param {number} depth
 * @returns {string | null}
 */
function compileCalendar(node, depth) {
  const yearNode = childElement(node, "year");
  const monthNode = childElement(node, "month");
  const year = yearNode ? parsePositiveInt(textContent(yearNode)) : null;
  const month = monthNode ? parsePositiveInt(textContent(monthNode)) : null;

  if (!year || !month || month < 1 || month > 12) {
    return null;
  }

  /** @type {Set<number>} */
  const eventDays = new Set();
  for (const event of childrenElements(node, "event")) {
    const dateNode = childElement(event, "date");
    if (!dateNode) continue;
    const day = parsePositiveInt(textContent(dateNode));
    if (day) eventDays.add(day);
  }

  const indent = "  ".repeat(depth);
  const table = buildMonthTable(year, month, eventDays, depth + 2);
  return `${indent}<calendar>\n${table}\n${indent}</calendar>`;
}

const GLOSSARY_FIELD_LABELS = new Map([
  ["synonym", "Synonym"],
  ["antonym", "Antonym"],
  ["origin", "Origin"],
  ["usage", "Usage"],
]);

const TIMELINE_STYLES = `<style>
.mml-timeline {
  box-sizing: border-box;
  max-width: 48rem;
  margin: 1.5rem auto;
  padding: clamp(1rem, 4vw, 2rem);
  border: 1px solid #dce5e4;
  border-radius: 1rem;
  background: #f4f8f7;
  color: #172d30;
  font: 1rem/1.55 system-ui, sans-serif;
}
.mml-timeline > h2 {
  margin: 0 0 1.25rem;
  color: inherit;
  font-size: clamp(1.5rem, 5vw, 2rem);
  line-height: 1.2;
}
.mml-timeline > ol {
  position: relative;
  display: grid;
  gap: .9rem;
  margin: 0;
  padding: 0 0 0 1.75rem;
  list-style: none;
}
.mml-timeline > ol::before {
  content: "";
  position: absolute;
  inset: 1.25rem auto .75rem .375rem;
  width: 2px;
  background: #83ada8;
}
.mml-timeline > ol > li {
  position: relative;
  margin: 0;
  padding: .8rem 1rem;
  border: 1px solid #dce5e4;
  border-radius: .65rem;
  background: #fff;
  overflow-wrap: anywhere;
}
.mml-timeline > ol > li::before {
  content: "";
  position: absolute;
  top: 1.25rem;
  left: -1.75rem;
  box-sizing: border-box;
  width: .875rem;
  height: .875rem;
  border: 2px solid #f4f8f7;
  border-radius: 50%;
  background: #23776e;
}
.mml-timeline > ol > li > strong {
  display: block;
  color: #22665f;
  font-variant-numeric: tabular-nums;
}
.mml-timeline > ol > li > p {
  margin: .25rem 0 0;
}
</style>`;

/** Render the year range and events as a readable HTML list. */
function compileTimeline(node, depth, options) {
  const pad = "  ".repeat(depth);
  const start = childElement(node, "start-year");
  const end = childElement(node, "end-year");
  const lines = [TIMELINE_STYLES, `${pad}<section class="mml-timeline">`];

  if (start && end) {
    const range = `${escapeText(textContent(start))}&ndash;${escapeText(textContent(end))}`;
    lines.push(`${pad}  <h2>${range}</h2>`);
  }

  const events = childrenElements(node, "event");
  if (events.length > 0) {
    lines.push(`${pad}  <ol role="list">`);
    for (const event of events) {
      lines.push(`${pad}    <li>`);
      for (const child of event.children) {
        if (child.type === "element" && child.name === "date") {
          // Opening-tag-only source can put the description under the date.
          const [date, ...description] = textContent(child).split("\n");
          if (date) lines.push(`${pad}      <strong>${escapeText(date)}</strong>`);
          if (description.length) {
            lines.push(`${pad}      <p>${escapeText(description.join("\n"))}</p>`);
          }
        } else if (child.type === "text") {
          lines.push(`${pad}      <p>${escapeText(child.value)}</p>`);
        } else {
          lines.push(compileNode(child, depth + 3, options));
        }
      }
      lines.push(`${pad}    </li>`);
    }
    lines.push(`${pad}  </ol>`);
  }
  lines.push(`${pad}</section>`);
  return lines.join("\n");
}

/** Render glossary entries using native HTML description lists. */
function compileGlossary(node, depth) {
  const pad = "  ".repeat(depth);
  const lines = [`${pad}<dl class="mml-glossary">`];

  for (const word of childrenElements(node, "word")) {
    lines.push(`${pad}  <dt><strong>${escapeText(textContent(word))}</strong></dt>`);
    for (const field of childrenElements(word, "definition")) {
      lines.push(`${pad}  <dd>${escapeText(elementTextContent(field))}</dd>`);
    }
    for (const field of word.children) {
      if (field.type !== "element") continue;
      const label = GLOSSARY_FIELD_LABELS.get(field.name);
      if (label) {
        lines.push(`${pad}  <dd><strong>${label}:</strong> ${escapeText(elementTextContent(field))}</dd>`);
      }
    }
  }

  lines.push(`${pad}</dl>`);
  return lines.join("\n");
}

/** Render a survey as an accessible HTML form. Responses need a form handler to be collected. */
function compileSurvey(node, depth) {
  const pad = "  ".repeat(depth);
  const title = node.attributes.title;
  const action = node.attributes.action;
  const actionAttr = action ? ` action="${escapeAttr(action)}" method="post"` : "";
  const lines = [`${pad}<form class="mml-survey"${actionAttr}>`];
  if (title) lines.push(`${pad}  <h2>${escapeText(title)}</h2>`);
  for (const q of surveyQuestions(node)) {
    const name = escapeAttr(q.id);
    const required = q.required ? " required" : "";
    const requiredGroup = q.required ? ' aria-required="true"' : "";
    lines.push(`${pad}  <fieldset${requiredGroup}><legend>${escapeText(q.prompt)}</legend>`);
    if (q.type === "single-choice" || q.type === "multiple-choice") {
      const inputType = q.type === "single-choice" ? "radio" : "checkbox";
      const inputName = inputType === "checkbox" ? `${name}[]` : name;
      for (const option of q.options) {
        lines.push(`${pad}    <label><input type="${inputType}" name="${inputName}" value="${escapeAttr(option)}"${inputType === "radio" ? required : ""}> ${escapeText(option)}</label>`);
      }
    } else if (q.type === "rating") {
      for (let value = q.min; value <= q.max; value++) {
        lines.push(`${pad}    <label><input type="radio" name="${name}" value="${value}"${required}> ${value}</label>`);
      }
    } else if (q.type === "long-text") {
      lines.push(`${pad}    <textarea name="${name}"${required}></textarea>`);
    } else {
      lines.push(`${pad}    <input type="text" name="${name}"${required}>`);
    }
    lines.push(`${pad}  </fieldset>`);
  }
  lines.push(`${pad}  <button type="submit">Submit</button>`, `${pad}</form>`);
  return lines.join("\n");
}

/** Render a crossword solution and its numbered clues. */
function compileCrossword(node, depth) {
  const model = readCrossword(node);
  if (!model.width || !model.height) return null;
  const entries = crosswordEntries(model);
  const squares = new Map();
  const numbers = new Map();
  const starts = [...new Set(entries.map(entry => `${entry.row},${entry.col}`))]
    .sort((a, b) => { const [ar, ac] = a.split(",").map(Number), [br, bc] = b.split(",").map(Number); return ar - br || ac - bc; });
  starts.forEach((position, i) => numbers.set(position, i + 1));
  for (const entry of entries) for (let i = 0; i < entry.answer.length; i++) {
    const row = entry.row + (entry.direction === "down" ? i : 0);
    const col = entry.col + (entry.direction === "across" ? i : 0);
    squares.set(`${row},${col}`, entry.answer[i]);
  }
  const pad = "  ".repeat(depth), lines = [`${pad}<section class="mml-crossword" aria-label="Crossword">`, `${pad}  <table class="mml-crossword-grid" aria-label="Crossword solution"><tbody>`];
  for (let row = 1; row <= model.height; row++) {
    lines.push(`${pad}    <tr>`);
    for (let col = 1; col <= model.width; col++) {
      const position = `${row},${col}`, letter = squares.get(position);
      if (!letter) lines.push(`${pad}      <td class="mml-crossword-block" aria-label="Black square"></td>`);
      else {
        const number = numbers.get(position);
        lines.push(`${pad}      <td class="mml-crossword-letter" aria-label="${number ? `Number ${number}, ` : ""}${escapeAttr(letter)}">${number ? `<small>${number}</small>` : ""}${escapeText(letter)}</td>`);
      }
    }
    lines.push(`${pad}    </tr>`);
  }
  lines.push(`${pad}  </tbody></table>`);
  for (const direction of ["across", "down"]) {
    lines.push(`${pad}  <section class="mml-crossword-clues"><h3>${direction === "across" ? "Across" : "Down"}</h3><ol>`);
    for (const entry of entries.filter(entry => entry.direction === direction))
      lines.push(`${pad}    <li value="${numbers.get(`${entry.row},${entry.col}`)}">${escapeText(entry.clue)}</li>`);
    lines.push(`${pad}  </ol></section>`);
  }
  lines.push(`${pad}</section>`);
  return lines.join("\n");
}

/**
 * @param {Record<string, string>} attributes
 * @returns {string}
 */
function formatAttributes(attributes) {
  const entries = Object.entries(attributes);
  if (entries.length === 0) return "";
  return (
    " " +
    entries.map(([key, value]) => `${key}="${escapeAttr(value)}"`).join(" ")
  );
}

/**
 * @param {ElementNode | TextNode} node
 * @param {number} depth
 * @param {CompileOptions} [options]
 * @returns {string}
 */
function compileNode(node, depth, options = {}) {
  const indent = "  ".repeat(depth);

  if (node.type === "text") {
    return `${indent}<text>${escapeText(node.value)}</text>`;
  }

  if (node.name === "document" && node.implicit) {
    return node.children.map((child) => compileNode(child, depth, options)).join("\n");
  }

  /** @type {string[]} */
  const lines = [];

  if (node.name === "timeline") return compileTimeline(node, depth, options);

  if (node.name === "glossary") return compileGlossary(node, depth);

  if (node.name === "survey") return compileSurvey(node, depth);

  if (node.name === "crossword-grid") {
    const crossword = compileCrossword(node, depth);
    if (crossword) return crossword;
  }

  if (node.name === "calendar") {
    const calendarTable = compileCalendar(node, depth);
    if (calendarTable) return calendarTable;
  }

  if (node.name === "heading") {
    const level = parsePositiveInt(node.attributes.level ?? "1") ?? 1;
    const tag = `h${Math.min(Math.max(level, 1), 6)}`;
    const id = node.attributes.id;
    const idAttr = id ? ` id="${escapeAttr(id)}"` : "";
    const text = elementTextContent(node);
    lines.push(`${indent}<${tag}${idAttr}>${escapeText(text)}</${tag}>`);
    return lines.join("\n");
  }

  if (node.name === "paragraph") {
    const text = elementTextContent(node);
    lines.push(`${indent}<p>${escapeText(text)}</p>`);
    return lines.join("\n");
  }

  // section title attribute becomes a visible heading in compiled output
  if (node.name === "section" && node.attributes.title) {
    const attrStr = formatAttributes(node.attributes);
    lines.push(`${indent}<section${attrStr}>`);
    lines.push(`${indent}  <subhead>${escapeText(node.attributes.title)}</subhead>`);
    for (const child of node.children) {
      lines.push(compileNode(child, depth + 2, options));
    }
    lines.push(`${indent}</section>`);
    return lines.join("\n");
  }

  const attrStr = formatAttributes(node.attributes);
  lines.push(`${indent}<${node.name}${attrStr}>`);

  for (const child of node.children) {
    lines.push(compileNode(child, depth + 1, options));
  }

  lines.push(`${indent}</${node.name}>`);
  return lines.join("\n");
}

/**
 * @param {ElementNode} metadataNode
 * @param {number} depth
 * @param {"html" | "plain-text"} format
 * @returns {string}
 */
function compileMetadata(metadataNode, depth, format) {
  const indent = "  ".repeat(depth);
  /** @type {string[]} */
  const lines = [];

  if (format === "plain-text") {
    lines.push(`${indent}--- Metadata ---`);
    for (const child of metadataNode.children) {
      if (child.type !== "element") continue;
      lines.push(`${indent}${child.name}: ${elementTextContent(child)}`);
    }
    return lines.join("\n");
  }

  lines.push(`${indent}<metadata>`);
  for (const child of metadataNode.children) {
    if (child.type !== "element") continue;
    lines.push(
      `${indent}  <${child.name}>${escapeText(elementTextContent(child))}</${child.name}>`
    );
  }
  lines.push(`${indent}</metadata>`);
  return lines.join("\n");
}

/**
 * @param {ElementNode} coverNode
 * @param {number} depth
 * @returns {string}
 */
function compileCover(coverNode, depth) {
  const indent = "  ".repeat(depth);
  /** @type {string[]} */
  const lines = [`${indent}<cover>`];

  for (const child of coverNode.children) {
    if (child.type !== "element") continue;
    if (child.name === "image") {
      const src = elementTextContent(child);
      lines.push(`${indent}  <img src="${escapeAttr(src)}" alt="cover" />`);
    } else {
      lines.push(compileNode(child, depth + 1));
    }
  }

  lines.push(`${indent}</cover>`);
  return lines.join("\n");
}

/**
 * @param {ElementNode} contentNode
 * @param {number} depth
 * @param {CompileOptions} options
 * @returns {string}
 */
function compileContent(contentNode, depth, options) {
  const indent = "  ".repeat(depth);
  /** @type {string[]} */
  const lines = [`${indent}<content>`];

  for (const child of contentNode.children) {
    lines.push(compileNode(child, depth + 1, options));
  }

  lines.push(`${indent}</content>`);
  return lines.join("\n");
}

/**
 * @param {ElementNode} styleNode
 * @param {number} depth
 * @returns {string}
 */
function compileStyleBlock(styleNode, depth) {
  const indent = "  ".repeat(depth);
  const css = styleNode.children
    .filter((child) => child.type === "text")
    .map((child) => child.value)
    .join("\n");
  return `${indent}<style>\n${css}\n${indent}</style>`;
}

/**
 * @param {ElementNode} scriptNode
 * @param {number} depth
 * @returns {string}
 */
function compileScriptBlock(scriptNode, depth) {
  const indent = "  ".repeat(depth);
  const js = scriptNode.children
    .filter((child) => child.type === "text")
    .map((child) => child.value)
    .join("\n");
  return `${indent}<script>\n${js}\n${indent}</script>`;
}

/**
 * @param {ElementNode} ebookNode
 * @param {CompileOptions} options
 * @returns {string}
 */
function compileEbook(ebookNode, options = {}) {
  const format =
    options.format ??
    (ebookNode.attributes.output === "plain-text" ? "plain-text" : "html");
  const includeCover = options.includeCover ?? format !== "plain-text";
  const mode = ebookNode.attributes.mode ?? "static";
  const includeStyle =
    format === "html" && (mode === "styled" || mode === "interactive");
  const includeJavascript = format === "html" && mode === "interactive";

  prepareEbookHeadings(ebookNode);
  const tocTree = generateEbookToc(ebookNode);

  /** @type {string[]} */
  const parts = [];

  if (format === "plain-text") {
    parts.push("<ebook>");
  } else {
    const attrStr = formatAttributes(ebookNode.attributes);
    parts.push(`<ebook${attrStr}>`);
  }

  const metadataNode = childElement(ebookNode, "metadata");
  if (metadataNode) {
    parts.push(compileMetadata(metadataNode, 1, format));
  }

  if (includeCover) {
    const coverNode = childElement(ebookNode, "cover");
    if (coverNode && format === "html") {
      parts.push(compileCover(coverNode, 1));
    }
  }

  if (tocTree.length > 0) {
    if (format === "plain-text") {
      parts.push("  --- Table of Contents ---");
      parts.push(renderTocPlainText(tocTree, 1));
    } else {
      parts.push(renderTocHtml(tocTree, 1));
    }
  }

  const contentNode = childElement(ebookNode, "content");
  if (contentNode) {
    parts.push(compileContent(contentNode, 1, { ...options, format }));
  }

  if (includeStyle) {
    const styleNode = childElement(ebookNode, "style");
    if (styleNode) {
      parts.push(compileStyleBlock(styleNode, 1));
    }
  }

  if (includeJavascript) {
    const scriptNode =
      childElement(ebookNode, "javascript") ?? childElement(ebookNode, "script");
    if (scriptNode) {
      parts.push(compileScriptBlock(scriptNode, 1));
    }
  }

  parts.push(format === "plain-text" ? "</ebook>" : "</ebook>");
  return parts.filter((part) => part.length > 0).join("\n");
}

/**
 * @param {ElementNode | null} ast
 * @param {CompileOptions} [options]
 * @returns {string}
 */
export function compile(ast, options = {}) {
  if (!ast) return "";

  const ebook = findEbookRoot(ast);
  if (ebook) {
    return compileEbook(ebook, options);
  }

  return compileNode(ast, 0, options);
}

/**
 * Pretty-print AST as JSON (for demo/debug).
 * @param {ElementNode | TextNode} node
 * @returns {object}
 */
export function astToJson(node) {
  if (node.type === "text") {
    return { type: "text", value: node.value, line: node.line };
  }

  const json = {
    type: "element",
    name: node.name,
    attributes: node.attributes,
    line: node.line,
    children: node.children.map(astToJson),
  };

  if (node.implicit) {
    json.implicit = true;
  }

  return json;
}
