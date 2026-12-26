import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '..', '..');
export const KB_DIR = path.join(REPO_ROOT, 'kb');
export const WORKFLOWS_DIR = path.join(REPO_ROOT, 'workflows');
export const ROUTER_DIR = path.join(REPO_ROOT, 'router');

export const VALID_DOMAINS = new Set([
  'foundations',
  'art-direction',
  'motion-interaction',
  'archetypes',
  'engineering',
  'anti-patterns',
  'references',
  'workflows',
]);

export const VALID_LAYERS = new Set([
  'foundation',
  'art-direction',
  'motion',
  'archetype',
  'engineering',
  'anti-pattern',
  'reference',
  'workflow',
]);

export const VALID_BUDGET_TIERS = new Set(['micro', 'standard', 'deep']);
export const VALID_STATUSES = new Set(['draft', 'validated', 'deprecated']);
export const VALID_ROUTE_MODES = ['lite', 'standard', 'deep', 'audit'];

export const TURN_DISCIPLINE =
  'Execution budget: 1 kb_route call -> write <=3 files (index.html, styles.css, app.js) in batched writes (do NOT split 1-page apps into 5+ files or chunk 1 file across 2 turns) -> skip multi-turn API curl probes when endpoint schema is given -> run kb_lint once at end -> 1 fix pass max. Target <=12 total turns.';

export const DESIGN_DIRECTOR_QUESTIONS = [
  'What makes this recognizable without its logo?',
  'What would a professional designer remove?',
  'Where does the eye travel first, second and third?',
  'Could this layout belong to any competing product?',
  'What feels unfinished at actual viewport size?',
];

export const VISUAL_ECONOMY_CHECKS = [
  'Does any element consume disproportionate space?',
  'Can the primary task need less scrolling?',
  'Does repeated content add real value?',
  'Are key actions hidden behind extra clicks?',
  'Would shrinking an element sharpen hierarchy?',
];

export const ADVERSARIAL_CRITIQUE = [
  'Weakest visual decision (fix w/o redesign).',
  'Largest interaction friction.',
  'Most wasteful use of screen space.',
  'Weakest responsive adaptation.',
  'Worst a11y or engineering defect.',
];

export const ANTI_OVERFIT_GUARD =
  'Calibrate density, whitespace, and typography to user intent; never lock into one house style.';

export const STUDIO_SELECTION_RULE =
  'Honor user style if given; else pick best fit from 20 palettes, 16 fonts, 6 layouts (neutral ground for colorful covers; grotesque/condensed for gaming/commerce; serifs for editorial only). No hero dupes below spotlight.';

export const SEMANTIC_DATA_RULE =
  'Differentiate metadata: bold savings badge + $ saved, score tile/bar for ratings, struck regular price, quiet inline date.';

export const ENGINEERING_FLOOR = [
  'Reserve explicit skeleton/aspect-ratio geometry before async paint (CLS <= 0.05).',
  'Keep all interactive touch targets >= 44x44px on mobile (<= 480px).',
  'Wire visible :focus-visible rings and Esc dismissal for dialogs/drawers.',
  'Respect native prefers-reduced-motion: reduce (skip decorative parallax/loops).',
  'Embed inline <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,..."> (0 /favicon.ico 404s).',
  'Provide graceful empty/outage state with actionable Retry (no silent blank screen).',
];

export const MOTION_RECIPE = `/* 20-line inline reveal + skeleton recipe (no external engine) */
[data-reveal]{opacity:1;transform:none;transition:opacity .45s cubic-bezier(.16,1,.3,1),transform .45s cubic-bezier(.16,1,.3,1)}
.is-anim [data-reveal="wait"]{opacity:0;transform:translateY(14px)}
.skeleton{min-height:var(--skel-h,12rem);aspect-ratio:var(--skel-ar,auto);background:linear-gradient(90deg,rgba(128,128,128,.08) 25%,rgba(128,128,128,.16) 50%,rgba(128,128,128,.08) 75%) 0/200% 100%;animation:skel 1.4s ease infinite}
@keyframes skel{to{background-position:-200% 0}}
@media(prefers-reduced-motion:reduce){[data-reveal],.is-anim [data-reveal="wait"]{opacity:1!important;transform:none!important;transition:none!important}.skeleton{animation:none!important}}
/* document.documentElement.classList.add('is-anim');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.dataset.reveal='in';io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('[data-reveal]').forEach(el=>el.getBoundingClientRect().top<innerHeight*.95?el.dataset.reveal='in':(el.dataset.reveal='wait',io.observe(el))); */`;

export const BUDGET_CAPS = {
  micro: 1200,
  standard: 3500,
  deep: 7000,
};

const BINARY_MEDIA_EXTS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.mp4',
  '.mov',
  '.webm',
  '.avif',
]);

export function toPosix(p) {
  return p.split(path.sep).join('/');
}

export function relPosix(absPath) {
  return toPosix(path.relative(REPO_ROOT, absPath));
}

export function estimateTokens(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return Math.ceil(trimmed.length / 4);
}

function stripInlineComment(raw) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle && raw[i - 1] !== '\\') {
      inDouble = !inDouble;
    } else if (ch === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(raw[i - 1]))) {
      return raw.slice(0, i).trim();
    }
  }
  return raw.trim();
}

function unquote(val) {
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    return val.slice(1, -1);
  }
  return val;
}

function parseScalarOrInlineArray(raw) {
  const clean = stripInlineComment(raw);
  if (clean.startsWith('[') && clean.endsWith(']')) {
    const inner = clean.slice(1, -1).trim();
    if (!inner) return [];
    return inner
      .split(',')
      .map((part) => unquote(part.trim()))
      .filter(Boolean);
  }
  if (/^\d+$/.test(clean)) {
    return Number.parseInt(clean, 10);
  }
  return unquote(clean);
}

export function parseFrontmatter(rawContent) {
  const content = rawContent.replace(/\r\n/g, '\n');
  if (!content.startsWith('---\n')) {
    return { meta: null, body: content, rawFrontmatter: null };
  }
  const endIdx = content.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { meta: null, body: content, rawFrontmatter: null };
  }
  const rawFrontmatter = content.slice(4, endIdx);
  const body = content.slice(endIdx + 5);
  const meta = {};
  const lines = rawFrontmatter.split('\n');
  let activeArrayKey = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const arrayItemMatch = line.match(/^\s+-\s+(.*)$/);
    if (arrayItemMatch && activeArrayKey) {
      const val = unquote(stripInlineComment(arrayItemMatch[1]));
      if (val) meta[activeArrayKey].push(val);
      continue;
    }
    const kvMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (kvMatch) {
      const key = kvMatch[1];
      const rest = kvMatch[2].trim();
      if (!rest) {
        meta[key] = [];
        activeArrayKey = key;
      } else {
        meta[key] = parseScalarOrInlineArray(rest);
        activeArrayKey = null;
      }
    }
  }
  return { meta, body, rawFrontmatter };
}

export function extractDecisionHeader(body) {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const fields = {
    use_when: '',
    skip_when: '',
    core_thesis: '',
    key_tradeoffs: '',
    stop_reading_if: '',
  };
  let inBlock = false;
  for (const line of lines) {
    if (/^>\s*\*\*Decision Header\*\*/i.test(line.trim())) {
      inBlock = true;
      continue;
    }
    if (inBlock) {
      if (!line.trim().startsWith('>')) break;
      const clean = line.replace(/^>\s*/, '').replace(/^-\s*/, '').trim();
      const match = clean.match(/^\*\*(Use when|Skip when|Core thesis|Key tradeoffs|Stop reading if):\*\*\s*(.*)$/i);
      if (match) {
        const key = match[1].toLowerCase().replace(/\s+/g, '_');
        fields[key] = match[2].trim();
      }
    }
  }
  return fields;
}

export function extractHeadings(body) {
  const headings = [];
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  let inFence = false;
  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = line.match(/^(#{1,3})\s+(.+)$/);
    if (m) {
      headings.push({ level: m[1].length, text: m[2].trim() });
    }
  }
  return headings;
}

function stripMdLinks(text) {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

function tightenLine(raw) {
  let s = stripMdLinks(raw)
    .replace(/\*\*/g, '')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/[\u2014\u2013]/g, '; ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  // Telegraphic compression: strip verbose phrasing while preserving numbers, hex codes, symbols, and hard bans.
  s = s
    .replace(/\b(wherever possible|whenever possible|as much as possible|in most cases|in general|essentially|effectively|typically|generally|immediately|actually|simply|just|really|often|usually)\b/gi, '')
    .replace(/\b(instead of)\b/gi, 'vs')
    .replace(/\b(for example|for instance)\b/gi, 'e.g.')
    .replace(/\b(in order to)\b/gi, 'to')
    .replace(/\b(is no longer enough)\b/gi, 'insufficient')
    .replace(/\b(far more often than)\b/gi, '>')
    .replace(/\b(should be|must be)\b/gi, 'be')
    .replace(/\b(do not)\b/gi, "don't")
    .replace(/\b(you should|you must)\b/gi, '')
    .replace(/\b(alongside)\b/gi, '+')
    .replace(/\b(without)\b/gi, 'w/o')
    .replace(/\b(between)\b/gi, 'b/w')
    .replace(/\b(and)\b/gi, '&')
    // Only collapse space before punctuation when NOT followed by an identifier (:focus-visible, .outer)
    .replace(/\s+([,;])(?=\s|$)/g, '$1')
    .replace(/\s+\.(?=\s|$)/g, '.')
    .replace(/\s+:(?=\s|$)/g, ':')
    .replace(/;\s*;/g, ';')
    .replace(/:\s*;/g, ':')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return s;
}

const HARD_SIGNAL_RE = /(\d|#[0-9a-f]{3,6}|>=|<=|!=|rgba?\(|oklch\(|clamp\(|aria-|role=|prefers-reduced-motion|\b(never|ban|banned|forbid|forbidden|must|zero|avoid|required|dont|don't|only|cap|max|min|fps|wcag|cls|dpr|em dash|emoji|middle dot|double bezel|space grotesk|instrument serif|terracotta|wireframe|pill nav|single-mention)\b)/i;

function splitBalanced(text, sepRe) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;
    if (depth === 0) {
      const rest = text.slice(i);
      const m = rest.match(sepRe);
      if (m && m.index === 0) {
        parts.push(text.slice(start, i).trim());
        i += m[0].length - 1;
        start = i + 1;
      }
    }
  }
  const tail = text.slice(start).trim();
  if (tail) parts.push(tail);
  return parts.filter(Boolean);
}

function cleanTrailingFragment(str) {
  let s = str.replace(/[,;:\s]+$/, '').trim();
  const danglingRe = /\s+(?:or|and|&|vs|of|the|a|an|to|in|on|for|with|as|by|at|is|are|that|from|into)$/i;
  while (danglingRe.test(s)) {
    s = s.replace(danglingRe, '').replace(/[,;:\s]+$/, '').trim();
  }
  return s.endsWith('.') ? s : `${s}.`;
}

function compactBullet(rawBullet, maxLen = 175) {
  const cleaned = tightenLine(rawBullet.replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, ''));
  if (!cleaned) return '';
  if (cleaned.length <= maxLen) return cleaned;

  const colonIdx = cleaned.indexOf(':');
  const label = colonIdx > 0 && colonIdx <= 44 ? cleaned.slice(0, colonIdx + 1) : '';
  const rest = label ? cleaned.slice(colonIdx + 1).trim() : cleaned;

  // Prefer keeping short sentence(s) intact before ever trimming inside a sentence.
  const sentences = splitBalanced(rest, /[.!?]\s+/);
  if (sentences.length > 1) {
    const kept = [];
    let len = label.length;
    // Always prioritize ban/numeric sentences over pure prose explanations.
    const ranked = sentences.map((s, idx) => ({
      s,
      idx,
      hard: HARD_SIGNAL_RE.test(s),
    }));
    const first = ranked[0];
    const banOnes = ranked.slice(1).filter((x) => x.hard);
    const chosen = [first, ...banOnes];
    for (const item of chosen) {
      const add = item.s.replace(/[.;]+$/, '');
      if (kept.length > 0 && len + add.length + 2 > maxLen + 45) continue;
      kept.push(add);
      len += add.length + 2;
    }
    const joined = `${label ? `${label} ` : ''}${kept.join('. ')}`.trim();
    if (joined.length <= maxLen + 55) return cleanTrailingFragment(joined);
  }

  // Fallback: balanced clause split (; first, never chopping inside parentheses)
  const semiClauses = splitBalanced(rest, /;\s*/);
  if (semiClauses.length > 1) {
    const kept = [];
    let len = label.length;
    for (let i = 0; i < semiClauses.length; i += 1) {
      const c = semiClauses[i];
      if (i > 0 && !HARD_SIGNAL_RE.test(c)) continue;
      if (kept.length > 0 && len + c.length + 2 > maxLen + 35) continue;
      kept.push(c);
      len += c.length + 2;
    }
    const joined = `${label ? `${label} ` : ''}${kept.join('; ')}`.trim();
    if (joined.length <= maxLen + 45) return cleanTrailingFragment(joined);
  }

  // Word-boundary trim strictly outside open parentheses
  let depth = 0;
  let lastGoodSpace = -1;
  for (let i = 0; i < Math.min(cleaned.length, maxLen + 20); i += 1) {
    if (cleaned[i] === '(') depth += 1;
    else if (cleaned[i] === ')' && depth > 0) depth -= 1;
    else if (cleaned[i] === ' ' && depth === 0 && i >= maxLen * 0.6) lastGoodSpace = i;
  }
  const cutStr = (lastGoodSpace > 0 ? cleaned.slice(0, lastGoodSpace) : cleaned.slice(0, maxLen).replace(/\s+\S*$/, '')).trim();
  return cleanTrailingFragment(cutStr);
}

export function compressDocument(doc) {
  const { meta, body, decision } = doc;
  const id = meta.id || doc.path;
  const title = meta.title || id;
  const rawThesis = tightenLine(decision?.core_thesis || decision?.use_when || '');
  const thesis = rawThesis.length > 140 ? compactBullet(rawThesis, 130) : rawThesis;
  const header = `# ${title} [${id}] (${meta.domain}/${meta.budget_tier})`;
  const lines = body.replace(/\r\n/g, '\n').split('\n');

  const extractSectionBullets = (sectionRegex) => {
    const out = [];
    let capturing = false;
    let inFence = false;
    for (const line of lines) {
      if (/^```/.test(line.trim())) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
      if (sectionRegex.test(line)) {
        capturing = true;
        continue;
      }
      if (capturing && /^##\s+/.test(line)) break;
      if (!capturing) continue;
      const trimmed = line.trim();
      if (!trimmed || /^###\s+/.test(trimmed)) continue;
      if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
        out.push(trimmed);
      } else if (trimmed.startsWith('|')) {
        if (/^\|[\s-:|]+\|$/.test(trimmed)) continue;
        const cells = trimmed.split('|').map((c) => tightenLine(c)).filter(Boolean);
        if (cells.length >= 2 && HARD_SIGNAL_RE.test(trimmed)) {
          out.push(cells.slice(0, 3).join(': '));
        }
      } else if (HARD_SIGNAL_RE.test(trimmed)) {
        out.push(trimmed);
      }
    }
    return out;
  };

  let rawItems = extractSectionBullets(/^##\s+(Core Principles|Rules|Principles|Checklist|Protocol|Quick Rules|Key Invariants)\b/i);
  if (rawItems.length < 2) {
    const fallback = extractSectionBullets(/^##\s+(?!Related\b|Promotion Tracker\b|References\b|Examples\b)/i);
    rawItems = [...rawItems, ...fallback];
  }

  const seen = new Set();
  const bullets = [];
  const HARD_CHAR_CAP = 960; // ~240 tokens ceiling per doc
  const SOFT_CHAR_BUDGET = 860; // ~215 tokens target per doc
  let charCount = header.length + thesis.length + 12;

  const candidates = rawItems
    .map((item) => compactBullet(item))
    .filter((item) => {
      if (!item || item.length < 8) return false;
      const key = item.toLowerCase().slice(0, 42);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  for (const item of candidates) {
    const isHard = HARD_SIGNAL_RE.test(item);
    const nextLen = charCount + item.length + 3;
    if (bullets.length >= 3 && nextLen > SOFT_CHAR_BUDGET && !isHard) continue;
    if (nextLen > HARD_CHAR_CAP && bullets.length >= 2) break;
    bullets.push(`- ${item}`);
    charCount = nextLen;
  }

  const parts = [header];
  if (thesis) parts.push(`Thesis: ${thesis}`);
  if (bullets.length > 0) parts.push(bullets.join('\n'));
  return `${parts.join('\n')}\n`;
}

export function sliceDocument(doc, mode = 'full') {
  const { meta, body, rawContent } = doc;
  if (mode === 'full') return rawContent;
  if (mode === 'compact') return compressDocument(doc);

  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const headerBlock = [];
  let capturedDecision = false;
  for (const line of lines) {
    if (/^>\s*\*\*Decision Header\*\*/i.test(line.trim())) {
      capturedDecision = true;
      headerBlock.push(line);
      continue;
    }
    if (capturedDecision) {
      if (!line.trim().startsWith('>')) break;
      headerBlock.push(line);
    }
  }

  const metaLine = `<!-- id: ${meta.id} | domain: ${meta.domain} | tier: ${meta.budget_tier} | tokens_est: ${meta.tokens_est} -->`;
  const summaryText = [
    `# ${meta.title}`,
    metaLine,
    '',
    headerBlock.join('\n'),
  ]
    .filter(Boolean)
    .join('\n');

  if (mode === 'summary') {
    return `${summaryText}\n`;
  }

  if (mode === 'principles') {
    const principleLines = [];
    let capturing = false;
    let inFence = false;
    for (const line of lines) {
      if (/^```/.test(line.trim())) inFence = !inFence;
      if (!inFence && /^##\s+Core Principles\b/i.test(line)) {
        capturing = true;
        principleLines.push(line);
        continue;
      }
      if (capturing) {
        if (!inFence && /^##\s+/.test(line)) break;
        principleLines.push(line);
      }
    }
    if (principleLines.length === 0) {
      return `${summaryText}\n`;
    }
    return `${summaryText}\n\n${principleLines.join('\n').trim()}\n`;
  }

  throw new Error(`Invalid read mode "${mode}". Use compact, summary, principles, or full.`);
}

function walkFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  const results = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

export function scanCorpus() {
  const roots = [KB_DIR, WORKFLOWS_DIR];
  const docs = [];
  for (const root of roots) {
    for (const file of walkFiles(root)) {
      if (!file.endsWith('.md')) continue;
      const rawContent = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
      const { meta, body } = parseFrontmatter(rawContent);
      const computedTokens = estimateTokens(body);
      const decision = extractDecisionHeader(body);
      const headings = extractHeadings(body);
      docs.push({
        absPath: file,
        path: relPosix(file),
        rawContent,
        meta: meta || {},
        hasFrontmatter: meta !== null,
        body,
        computedTokens,
        decision,
        headings,
      });
    }
  }
  docs.sort((a, b) => a.path.localeCompare(b.path));
  return docs;
}

function extractMarkdownLinks(markdownText) {
  const links = [];
  const lines = markdownText.replace(/\r\n/g, '\n').split('\n');
  let inFence = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const cleaned = line.replace(/`[^`]*`/g, '');
    const regex = /!?\[([^\]]*)\]\(([^)]+)\)/g;
    let match;
    while ((match = regex.exec(cleaned)) !== null) {
      const target = match[2].trim();
      links.push({ line: i + 1, target });
    }
  }
  return links;
}

function updateFrontmatterTokens(absPath, rawContent, newTokens) {
  const normalized = rawContent.replace(/\r\n/g, '\n');
  const updated = normalized.replace(
    /^(tokens_est:\s*)\d+/m,
    `$1${newTokens}`
  );
  if (updated !== normalized) {
    fs.writeFileSync(absPath, updated, 'utf8');
    return true;
  }
  return false;
}

export function validateCorpus({ fixTokens = false } = {}) {
  const errors = [];
  const warnings = [];
  const docs = scanCorpus();
  const idMap = new Map();

  // 1. Check binary media hygiene inside kb/ and workflows/
  for (const root of [KB_DIR, WORKFLOWS_DIR]) {
    for (const file of walkFiles(root)) {
      const ext = path.extname(file).toLowerCase();
      if (BINARY_MEDIA_EXTS.has(ext)) {
        errors.push(`Binary media file forbidden in corpus: ${relPosix(file)} (move to .local/references/)`);
      }
    }
  }

  // 2. Validate frontmatter, decision header, and token caps
  const requiredFields = [
    'id',
    'title',
    'domain',
    'layer',
    'applies_to',
    'budget_tier',
    'status',
    'last_verified',
  ];

  for (const doc of docs) {
    if (!doc.hasFrontmatter) {
      errors.push(`${doc.path}: missing YAML frontmatter block`);
      continue;
    }
    const m = doc.meta;
    for (const field of requiredFields) {
      if (m[field] === undefined || m[field] === '' || (Array.isArray(m[field]) && m[field].length === 0)) {
        errors.push(`${doc.path}: missing required frontmatter field "${field}"`);
      }
    }

    if (m.id) {
      if (idMap.has(m.id)) {
        errors.push(`${doc.path}: duplicate id "${m.id}" (already in ${idMap.get(m.id).path})`);
      } else {
        idMap.set(m.id, doc);
      }
    }

    if (m.domain && !VALID_DOMAINS.has(m.domain)) {
      errors.push(`${doc.path}: invalid domain "${m.domain}"`);
    }
    if (m.layer && !VALID_LAYERS.has(m.layer)) {
      errors.push(`${doc.path}: invalid layer "${m.layer}"`);
    }
    if (m.budget_tier && !VALID_BUDGET_TIERS.has(m.budget_tier)) {
      errors.push(`${doc.path}: invalid budget_tier "${m.budget_tier}"`);
    }
    if (m.status && !VALID_STATUSES.has(m.status)) {
      errors.push(`${doc.path}: invalid status "${m.status}"`);
    }
    if (m.applies_to && !Array.isArray(m.applies_to)) {
      errors.push(`${doc.path}: applies_to must be an array`);
    }

    if (!doc.decision.use_when || !doc.decision.skip_when || !doc.decision.core_thesis) {
      errors.push(`${doc.path}: incomplete Decision Header (requires Use when, Skip when, Core thesis)`);
    }

    if (doc.computedTokens > 2000) {
      warnings.push(`${doc.path}: ${doc.computedTokens} est. tokens exceeds 2000-token split threshold`);
    }

    if (fixTokens && typeof m.tokens_est === 'number' && m.tokens_est !== doc.computedTokens) {
      if (updateFrontmatterTokens(doc.absPath, doc.rawContent, doc.computedTokens)) {
        m.tokens_est = doc.computedTokens;
      }
    } else if (typeof m.tokens_est !== 'number') {
      warnings.push(`${doc.path}: missing numeric tokens_est in frontmatter`);
    } else if (Math.abs(m.tokens_est - doc.computedTokens) > 150) {
      warnings.push(
        `${doc.path}: tokens_est (${m.tokens_est}) differs from computed (${doc.computedTokens}); run --fix-tokens`
      );
    }
  }

  // 3. Validate requires and related references
  for (const doc of docs) {
    const reqs = Array.isArray(doc.meta.requires) ? doc.meta.requires : [];
    for (const reqId of reqs) {
      if (!idMap.has(reqId)) {
        errors.push(`${doc.path}: requires unknown id "${reqId}"`);
      }
    }
    const rels = Array.isArray(doc.meta.related) ? doc.meta.related : [];
    for (const relId of rels) {
      if (!idMap.has(relId)) {
        warnings.push(`${doc.path}: related references unknown id "${relId}"`);
      }
    }
  }

  // 4. Validate relative Markdown links across corpus + entry points
  const linkCheckFiles = [
    ...docs.map((d) => d.absPath),
    path.join(REPO_ROOT, 'AGENTS.md'),
    path.join(REPO_ROOT, 'SKILL.md'),
    path.join(ROUTER_DIR, 'task-router.md'),
  ].filter((p) => fs.existsSync(p));

  const routerLinkedAbs = new Set();
  const taskRouterPath = path.join(ROUTER_DIR, 'task-router.md');

  for (const absFile of linkCheckFiles) {
    const text = fs.readFileSync(absFile, 'utf8');
    const links = extractMarkdownLinks(text);
    for (const { line, target } of links) {
      if (
        target.startsWith('http://') ||
        target.startsWith('https://') ||
        target.startsWith('mailto:') ||
        target.startsWith('#')
      ) {
        continue;
      }
      const cleanTarget = decodeURIComponent(target.split('#')[0].split('?')[0]);
      if (!cleanTarget) continue;
      const resolved = path.resolve(path.dirname(absFile), cleanTarget);
      if (!fs.existsSync(resolved)) {
        errors.push(`${relPosix(absFile)}:${line}: broken link "${target}"`);
      } else if (absFile === taskRouterPath) {
        routerLinkedAbs.add(resolved);
      }
    }
  }

  // 5. Check orphan validated docs reachable from task-router.md (direct or via requires/related)
  const reachableAbs = new Set(routerLinkedAbs);
  let changed = true;
  while (changed) {
    changed = false;
    for (const doc of docs) {
      if (!reachableAbs.has(doc.absPath)) continue;
      const linkedIds = [
        ...(Array.isArray(doc.meta.requires) ? doc.meta.requires : []),
        ...(Array.isArray(doc.meta.related) ? doc.meta.related : []),
      ];
      for (const targetId of linkedIds) {
        const targetDoc = idMap.get(targetId);
        if (targetDoc && !reachableAbs.has(targetDoc.absPath)) {
          reachableAbs.add(targetDoc.absPath);
          changed = true;
        }
      }
    }
  }

  for (const doc of docs) {
    if (doc.meta.status === 'validated' && !reachableAbs.has(doc.absPath)) {
      warnings.push(`${doc.path}: validated doc is not reachable from router/task-router.md`);
    }
  }

  return {
    ok: errors.length === 0,
    docCount: docs.length,
    errors,
    warnings,
  };
}

export function buildIndexes() {
  const docs = scanCorpus();
  const compactDocs = {};
  const entries = docs.map((doc) => {
    const id = doc.meta.id || doc.path;
    const compactText = compressDocument(doc);
    compactDocs[id] = compactText;
    return {
      id,
      title: doc.meta.title || path.basename(doc.path, '.md'),
      path: doc.path,
      domain: doc.meta.domain || 'unknown',
      layer: doc.meta.layer || 'unknown',
      applies_to: Array.isArray(doc.meta.applies_to) ? doc.meta.applies_to : [],
      stack: Array.isArray(doc.meta.stack) ? doc.meta.stack : [],
      budget_tier: doc.meta.budget_tier || 'standard',
      tokens_est: typeof doc.meta.tokens_est === 'number' ? doc.meta.tokens_est : doc.computedTokens,
      principles_tokens_est: estimateTokens(sliceDocument(doc, 'principles')),
      compact_tokens_est: estimateTokens(compactText),
      requires: Array.isArray(doc.meta.requires) ? doc.meta.requires : [],
      related: Array.isArray(doc.meta.related) ? doc.meta.related : [],
      status: doc.meta.status || 'draft',
      last_verified: doc.meta.last_verified || '',
      summary: doc.decision,
      headings: doc.headings.map((h) => h.text),
    };
  });

  const catalog = {
    schema_version: 1,
    doc_count: entries.length,
    docs: entries,
  };

  fs.mkdirSync(ROUTER_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(ROUTER_DIR, 'catalog.json'),
    `${JSON.stringify(catalog, null, 2)}\n`,
    'utf8'
  );
  fs.writeFileSync(
    path.join(ROUTER_DIR, 'compact-cache.json'),
    `${JSON.stringify({ schema_version: 1, docs: compactDocs }, null, 2)}\n`,
    'utf8'
  );

  // Build deterministic Obsidian-friendly INDEX.md
  const byDomain = new Map();
  for (const entry of entries) {
    if (!byDomain.has(entry.domain)) byDomain.set(entry.domain, []);
    byDomain.get(entry.domain).push(entry);
  }

  const lines = [
    '# Knowledge Base Index',
    '',
    '> Auto-generated by `node tools/kb-cli.mjs build-index`. Do not edit manually.',
    '',
    `Total indexed documents: **${entries.length}**`,
    '',
  ];

  const sortedDomains = Array.from(byDomain.keys()).sort();
  for (const domain of sortedDomains) {
    lines.push(`## ${domain}`);
    lines.push('');
    lines.push('| ID | Title | Tier | Est. Tokens | Status |');
    lines.push('|---|---|---|---:|---|');
    const domainDocs = byDomain.get(domain).slice().sort((a, b) => a.id.localeCompare(b.id));
    for (const d of domainDocs) {
      const relFromRouter = toPosix(path.relative(ROUTER_DIR, path.join(REPO_ROOT, d.path)));
      lines.push(`| \`${d.id}\` | [${d.title}](${relFromRouter}) | \`${d.budget_tier}\` | ${d.tokens_est} | \`${d.status}\` |`);
    }
    lines.push('');
  }

  fs.writeFileSync(path.join(ROUTER_DIR, 'INDEX.md'), `${lines.join('\n')}`, 'utf8');
  return catalog;
}

export function loadCatalog() {
  const catalogPath = path.join(ROUTER_DIR, 'catalog.json');
  if (fs.existsSync(catalogPath)) {
    return JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  }
  return buildIndexes();
}

export function loadCompactCache() {
  const cachePath = path.join(ROUTER_DIR, 'compact-cache.json');
  if (fs.existsSync(cachePath)) {
    return JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  }
  buildIndexes();
  return JSON.parse(fs.readFileSync(cachePath, 'utf8'));
}

export function getDocById(id) {
  const docs = scanCorpus();
  return docs.find((d) => d.meta.id === id) || null;
}

function inferArchetype(task, explicitArchetype) {
  const clean = (explicitArchetype || '').trim().toLowerCase();
  if (clean) return clean;
  if (/\b(dashboard|analytics|console|admin|workspace)\b/i.test(task)) return 'dashboard';
  if (/\b(saas|web app)\b/i.test(task)) return 'saas';
  if (/\b(landing|marketing|launch)\b/i.test(task)) return 'marketing';
  if (/\b(portfolio|studio)\b/i.test(task)) return 'portfolio';
  if (/\b(ecommerce|e-commerce|shop|store)\b/i.test(task)) return 'ecommerce';
  if (/\b(webgl|3d|shader|immersive)\b/i.test(task)) return 'webgl';
  return '';
}

const STOP_WORDS = new Set([
  'and', 'the', 'for', 'with', 'from', 'that', 'this', 'into',
  'page', 'site', 'build', 'make', 'create', 'design',
]);

function normalizeStackToken(tok) {
  const clean = tok.trim().toLowerCase();
  if (clean === 'next' || clean === 'next.js') return 'nextjs';
  if (clean === 'three' || clean === 'three.js') return 'threejs';
  if (clean === 'framer' || clean === 'framer-motion') return 'motion';
  return clean;
}

export function routeTask({ task = '', archetype = '', stack = [], budget = '', stage = '', compact = false, mode = '' } = {}) {
  const isCompact = Boolean(compact);
  const rawMode = String(mode || '').trim().toLowerCase();
  const normalizedMode = VALID_ROUTE_MODES.includes(rawMode) ? rawMode : '';
  const modeToBudget = { lite: 'micro', standard: 'standard', deep: 'deep', audit: 'micro' };
  const requestedBudget = budget || (normalizedMode ? modeToBudget[normalizedMode] : 'standard');
  const normalizedStage = String(stage || '').trim().toLowerCase();
  const normalizedBudget = BUDGET_CAPS[requestedBudget] ? requestedBudget : 'standard';
  const catalog = loadCatalog();
  const stackList = (Array.isArray(stack) ? stack : String(stack || '').split(','))
    .map(normalizeStackToken)
    .filter(Boolean);

  const effectiveArchetype = inferArchetype(task, archetype);
  const allById = new Map(catalog.docs.map((d) => [d.id, d]));

  if (normalizedMode === 'audit') {
    const auditCap = 900;
    const auditPlan = [
      { id: 'anti-pattern-clean-ai', reason: 'Gen-3 AI-tell & layout cliché scan' },
      { id: 'workflow-design-review', reason: 'visual QA & Design-Director critique' },
    ];
    let total = 0;
    const docs = [];
    for (const item of auditPlan) {
      const doc = allById.get(item.id);
      if (!doc) continue;
      const est = typeof doc.compact_tokens_est === 'number' && doc.compact_tokens_est > 0
        ? doc.compact_tokens_est
        : Math.min(doc.tokens_est, 240);
      total += est;
      docs.push({
        id: doc.id,
        title: doc.title,
        path: doc.path,
        domain: doc.domain,
        layer: doc.layer,
        tokens_est: est,
        recommended_mode: 'compact',
        reason: item.reason,
      });
    }
    return {
      task: task || 'audit existing interface',
      archetype: effectiveArchetype || 'unspecified',
      stack: stackList,
      mode: 'audit',
      budget: 'micro',
      budget_cap: auditCap,
      total_tokens_est: total,
      compact: true,
      critiqueQuestions: DESIGN_DIRECTOR_QUESTIONS,
      next_step: 'Run kb_lint({ dir }) (59 static rules, hygiene-only) then node eval/measure.mjs --dir <build> --out <qa> (18 v7QualityGates + axe across 1280px/390px/320px). Inspect rendered screenshots against all 5 Design-Director Critique Questions.',
      recommended_engines: [],
      docs,
    };
  }

  const recommendedEnginesFor = (arch, taskText = '') => {
    const t = String(taskText || '').toLowerCase();
    const isMultiBg = /\b(multi-canvas|shader gallery|background blitter|procedural backgrounds?|theme switcher|background gallery|backdrop)\b/i.test(t);
    const isHardware = /\b(hardware|audio|synth|synthesizer|preamp|speaker|camera|lens|watch|tactile|physical|turntable|dac)\b/i.test(t);
    const isDevSoftware = /\b(cli|devtool|developer|sdk|api|compiler|database|build|infra|cloud|terminal|syscall|ebpf|saas|dashboard|console|observability|ci)\b/i.test(t);
    if (isMultiBg) return ['glsl-background-blitter', 'choreo-motion', 'kinetic-scroll-stage'];
    if (isHardware) return ['tactile-spring-controls', 'webgl-light-field', 'choreo-motion'];
    if (arch === 'ecommerce') return ['choreo-motion', 'live-dom-workbench'];
    if (isDevSoftware || arch === 'dashboard' || arch === 'saas') return ['live-dom-workbench', 'canvas-viz-stage', 'choreo-motion'];
    if (arch === 'marketing' || arch === 'portfolio' || arch === 'webgl' || arch === 'experimental') {
      return /\b(data|trace|chart|graph|viz|timeline|metrics|benchmark)\b/i.test(t)
        ? ['canvas-viz-stage', 'choreo-motion', 'kinetic-scroll-stage']
        : ['webgl-light-field', 'choreo-motion', 'kinetic-scroll-stage'];
    }
    return ['choreo-motion', 'kinetic-scroll-stage', 'canvas-viz-stage'];
  };

  if (normalizedStage === 'brief' || normalizedStage === 'review') {
    const cap = isCompact ? 900 : 2600;
    const planIds =
      normalizedStage === 'brief'
        ? [
            { id: 'workflow-design-process', mode: 'principles', reason: 'Stage 1 creative loop & centerpiece gate' },
            { id: 'art-direction-axes-brief', mode: 'principles', reason: '6-axis lock template' },
            { id: 'art-direction-originality', mode: 'principles', reason: 'non-box centerpiece & visual-first craft' },
          ]
        : [
            { id: 'workflow-design-review', mode: 'full', reason: 'browser QA & Art-Director Awe Gate' },
            { id: 'anti-pattern-clean-ai', mode: 'principles', reason: 'Gen-3 AI-tell & double-bezel scan' },
            { id: 'foundation-perf-a11y', mode: 'principles', reason: '60fps & WCAG invariants' },
          ];
    let total = 0;
    const docs = [];
    for (const item of planIds) {
      const doc = allById.get(item.id);
      if (!doc) continue;
      const mode = isCompact ? 'compact' : item.mode;
      const est = isCompact
        ? (typeof doc.compact_tokens_est === 'number' && doc.compact_tokens_est > 0 ? doc.compact_tokens_est : Math.min(doc.tokens_est, 220))
        : (item.mode === 'full' ? doc.tokens_est : (doc.principles_tokens_est || Math.min(doc.tokens_est, 500)));
      if (total + est <= cap || docs.length === 0) {
        total += est;
        docs.push({
          id: doc.id,
          title: doc.title,
          path: doc.path,
          domain: doc.domain,
          layer: doc.layer,
          tokens_est: est,
          recommended_mode: mode,
          reason: item.reason,
        });
      }
    }
    const stageRes = {
      task: task || 'general',
      archetype: effectiveArchetype || 'unspecified',
      stack: stackList,
      stage: normalizedStage,
      budget: normalizedBudget,
      budget_cap: cap,
      total_tokens_est: total,
      next_step:
        normalizedStage === 'brief'
          ? 'Call kb_visual_refs for 2-3 moodboard images, lock 6 axes, choose 1 non-box visual centerpiece, and enforce the Hero Density Cap before coding.'
          : 'Inspect desktop-1440-fold, desktop-1440-full, and mobile-390-fold via the Art-Director Awe Gate (text-hidden silhouette, musical pacing, 0 errors/overflow/axe).',
      docs,
    };
    if (isCompact) stageRes.compact = true;
    return stageRes;
  }

  const compactCaps = {
    micro: 500,
    standard: 1400,
    deep: 2600,
    build: 1800,
  };
  const budgetCap = isCompact
    ? (normalizedStage === 'build' ? compactCaps.build : compactCaps[normalizedBudget])
    : (normalizedStage === 'build' ? 4200 : BUDGET_CAPS[normalizedBudget]);
  const maxDocs =
    normalizedStage === 'build'
      ? 6
      : normalizedMode === 'lite'
        ? 2
        : normalizedMode === 'standard'
          ? 2
          : normalizedMode === 'deep'
            ? 5
            : normalizedBudget === 'micro'
              ? 2
              : normalizedBudget === 'standard'
                ? 5
                : 10;
  const wantsReference = /\b(ref|reference|teardown|inspir|example|study)\b/i.test(task);
  const wantsContributing = /\b(contribut|author|add-doc|kb\b|markdown)\b/i.test(task);
  const wantsRefWorkflow = /\b(ref|reference|teardown|analy|pinterest|inspir)\b/i.test(task);
  const wantsReview = /\b(review|qa|audit|critique|unslop)\b/i.test(task);
  const wantsCopyTrim = /\b(unslop|eyebrow|copy|clutter|polish)\b/i.test(task);

  const rawTokens = `${task} ${effectiveArchetype}`
    .toLowerCase()
    .split(/[^a-z0-9.-]+/)
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
  const taskTokens = Array.from(
    new Set(rawTokens.flatMap((t) => (t.endsWith('s') && t.length > 4 ? [t, t.slice(0, -1)] : [t])))
  );

  const explicitStackSet = new Set([
    ...stackList,
    ...rawTokens.map(normalizeStackToken),
  ]);

  const activeDocs = catalog.docs.filter((d) => {
    if (d.status === 'deprecated') return false;
    if ((normalizedMode === 'standard' || normalizedMode === 'lite') && (d.id === 'workflow-design-process' || d.id === 'art-direction-axes-brief')) {
      return false;
    }
    if (normalizedStage === 'build') {
      if (d.layer === 'workflow' || d.layer === 'art-direction' || d.layer === 'anti-pattern' || d.layer === 'reference') {
        return false;
      }
    }
    if (d.layer === 'reference' && !wantsReference) return false;
    if (d.id === 'workflow-contributing' && !wantsContributing) return false;
    if (d.id === 'workflow-reference-analysis' && !wantsRefWorkflow) return false;
    if (d.path.startsWith('kb/05-engineering/stack/')) {
      const specificStack = d.stack
        .map((s) => s.toLowerCase())
        .filter((s) => s !== 'css' && s !== 'native');
      if (!specificStack.some((s) => explicitStackSet.has(s))) return false;
    }
    if (d.layer === 'archetype') {
      const applies = d.applies_to.map((x) => x.toLowerCase());
      if (effectiveArchetype) {
        if (!applies.includes(effectiveArchetype)) return false;
      } else {
        return false;
      }
    }
    return true;
  });

  const byId = new Map(activeDocs.map((d) => [d.id, d]));

  const scored = activeDocs.map((doc) => {
    let score = 0;
    const reasons = [];
    const applies = doc.applies_to.map((x) => x.toLowerCase());
    const docStack = doc.stack.map((x) => x.toLowerCase());

    if (effectiveArchetype && applies.includes(effectiveArchetype)) {
      score += doc.layer === 'archetype' ? 75 : 30;
      reasons.push(`matches archetype:${effectiveArchetype}`);
    } else if (applies.includes('all')) {
      score += 8;
    }

    let stackHits = 0;
    for (const s of stackList) {
      if (docStack.includes(s)) {
        stackHits += 1;
        reasons.push(`matches stack:${s}`);
      }
    }
    if (stackHits > 0) {
      const isStackGuide = doc.path.startsWith('kb/05-engineering/stack/');
      if (doc.id === 'eng-native-vs-library') {
        score += 12;
      } else {
        score += (isStackGuide ? 45 : 30) + Math.min(stackHits - 1, 2) * 10;
      }
    }

    const haystack = [
      doc.id,
      doc.title,
      doc.domain,
      doc.summary?.use_when || '',
      doc.summary?.core_thesis || '',
      ...(doc.headings || []),
    ]
      .join(' ')
      .toLowerCase();

    for (const tok of taskTokens) {
      if (haystack.includes(tok)) {
        score += 18;
        if (!reasons.includes(`keyword:${tok}`)) reasons.push(`keyword:${tok}`);
      }
    }

    const wantsUx = /\b(ux|flow|usability|interaction|affordance|feedback|navigation|filter|search|form)\b/i.test(task);
    if (wantsUx && doc.id === 'foundation-ux-flow') {
      score += 36;
      reasons.push('ux flow & interaction craft');
    }

    if (normalizedStage === 'build') {
      if (doc.id === 'foundation-ux-flow') {
        score += 22;
        reasons.push('ux flow & interaction craft');
      }
      if (doc.id === 'motion-real-demos') {
        score += 32;
        reasons.push('real-medium interactive proof');
      }
      if (doc.id === 'foundation-typography') {
        score += 28;
        reasons.push('readable fluid type scale');
      }
      if (doc.id === 'foundation-spacing-grids') {
        score += 24;
        reasons.push('single-gutter & fold rhythm');
      }
    }

    if (normalizedBudget === 'micro') {
      if (doc.budget_tier === 'micro') score += 16;
      if (doc.layer === 'workflow' && !wantsReview && !wantsContributing) score -= 25;
    } else if (normalizedBudget === 'standard') {
      if (doc.id === 'workflow-design-process' && !wantsReview) {
        score += 15;
        reasons.push('core build loop');
      }
      if (doc.id === 'anti-pattern-clean-ai' && !wantsContributing && !wantsRefWorkflow) {
        score += 20;
        reasons.push('anti-slop calibration');
      }
      if (doc.id === 'workflow-design-review' && wantsReview) {
        score += 45;
        reasons.push('visual QA protocol');
      }
    } else if (normalizedBudget === 'deep') {
      if (doc.id === 'foundation-ux-flow' && !wantsContributing && !wantsRefWorkflow) {
        score += 22;
        reasons.push('ux flow & interaction craft');
      }
      if (doc.id === 'motion-real-demos' && !wantsContributing && !wantsRefWorkflow) {
        score += 36;
        reasons.push('real-medium demo architecture');
      }
      if (doc.id === 'foundation-typography' && !wantsContributing && !wantsRefWorkflow) {
        score += 34;
        reasons.push('readable fluid type scale');
      }
      if (doc.id === 'foundation-spacing-grids' && !wantsContributing && !wantsRefWorkflow) {
        score += 28;
        reasons.push('single-gutter & fold rhythm');
      }
      if (doc.id === 'workflow-design-process') {
        score += 45;
        reasons.push('core build loop');
      }
      if (doc.id === 'art-direction-axes-brief') {
        score += 35;
        reasons.push('art-direction lock');
      }
      if (
        doc.id === 'art-direction-originality' &&
        ['marketing', 'portfolio', 'ecommerce', 'experimental', 'webgl'].includes(effectiveArchetype)
      ) {
        score += 42;
        reasons.push('originality & visual medium');
      }
      if (doc.id === 'anti-pattern-clean-ai' && !wantsContributing && !wantsRefWorkflow) {
        score += 75;
        reasons.push('anti-slop guardrail');
      }
      if (doc.id === 'workflow-design-review') {
        score += 60;
        reasons.push('visual QA protocol');
      }
    }

    if (wantsRefWorkflow && doc.id === 'workflow-reference-analysis') {
      score += 55;
      reasons.push('reference dissection workflow');
    }
    if (wantsContributing && doc.id === 'workflow-contributing') {
      score += 55;
      reasons.push('authoring protocol');
    }
    if (wantsCopyTrim && doc.id === 'anti-pattern-copy-clutter') {
      score += 22;
      reasons.push('copy & eyebrow discipline');
    }

    return { doc, score, reasons };
  });

  scored.sort((a, b) => b.score - a.score || a.doc.tokens_est - b.doc.tokens_est || a.doc.id.localeCompare(b.doc.id));

  const selected = [];
  const selectedIds = new Set();
  let totalTokens = 0;

  const getSliceInfo = (doc, remainingBudget, isRequiredPrereq = false) => {
    if (isCompact) {
      const compactCost =
        typeof doc.compact_tokens_est === 'number' && doc.compact_tokens_est > 0
          ? doc.compact_tokens_est
          : Math.min(doc.tokens_est, 220);
      return { mode: 'compact', estCost: Math.min(doc.tokens_est, compactCost) };
    }
    const principlesCost =
      typeof doc.principles_tokens_est === 'number' && doc.principles_tokens_est > 0
        ? doc.principles_tokens_est
        : Math.min(doc.tokens_est, 450);
    // Reserve room in deep routes so archetype, anti-slop, originality, design-review, and stack guides fit cleanly inside 7k
    const sliceDeepSecondary =
      normalizedBudget === 'deep' &&
      (isRequiredPrereq ||
        (selected.length >= 2 &&
          (doc.layer === 'foundation' ||
            doc.layer === 'anti-pattern' ||
            doc.id === 'art-direction-originality' ||
            doc.id === 'workflow-design-process' ||
            doc.id === 'workflow-design-review' ||
            doc.id === 'eng-native-vs-library')));
    const preferFull =
      !sliceDeepSecondary &&
      doc.tokens_est <= remainingBudget &&
      (normalizedBudget !== 'micro' || doc.tokens_est <= 700);
    if (preferFull) {
      return { mode: 'full', estCost: doc.tokens_est };
    }
    return { mode: 'principles', estCost: Math.min(doc.tokens_est, principlesCost) };
  };

  const tryAdd = (doc, reasonText, isRequiredPrereq = false) => {
    if (!doc || selectedIds.has(doc.id) || selected.length >= maxDocs) return;
    if (normalizedStage !== 'build') {
      for (const reqId of doc.requires || []) {
        const reqDoc = byId.get(reqId);
        if (reqDoc && !selectedIds.has(reqId)) {
          tryAdd(reqDoc, `required by ${doc.id}`, true);
        }
      }
    }
    if (selected.length >= maxDocs) return;
    const remaining = budgetCap - totalTokens;
    const { mode, estCost } = getSliceInfo(doc, remaining, isRequiredPrereq);
    if (totalTokens + estCost <= budgetCap || selected.length === 0) {
      selectedIds.add(doc.id);
      totalTokens += estCost;
      selected.push({
        id: doc.id,
        title: doc.title,
        path: doc.path,
        domain: doc.domain,
        layer: doc.layer,
        tokens_est: estCost,
        recommended_mode: mode,
        reason: reasonText || 'relevant to task',
      });
    }
  };

  for (const item of scored) {
    if (item.score <= 8 && selected.length > 0) continue;
    tryAdd(item.doc, item.reasons.join(', ') || 'baseline guidance');
    if (totalTokens >= budgetCap || selected.length >= maxDocs) break;
  }

  const response = {
    task: task || 'general',
    archetype: effectiveArchetype || 'unspecified',
    stack: stackList,
    budget: normalizedBudget,
    budget_cap: budgetCap,
    total_tokens_est: totalTokens,
    docs: selected,
  };
  response.recommended_engines = recommendedEnginesFor(effectiveArchetype, task);
  if (normalizedMode) response.mode = normalizedMode;
  if (isCompact) response.compact = true;
  if (normalizedStage === 'build') {
    response.stage = 'build';
    response.next_step = 'Call kb_engine for the domain-matched craft engine(s) before implementing layout or demos.';
  }
  return response;
}

export function searchCorpus({ query = '', domain = '', layer = '' } = {}) {
  const catalog = loadCatalog();
  const q = query.trim().toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);

  const matches = [];
  for (const doc of catalog.docs) {
    if (domain && doc.domain !== domain) continue;
    if (layer && doc.layer !== layer) continue;

    const blob = [
      doc.id,
      doc.title,
      doc.domain,
      doc.layer,
      doc.applies_to.join(' '),
      doc.stack.join(' '),
      doc.summary?.use_when || '',
      doc.summary?.core_thesis || '',
      doc.headings.join(' '),
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    if (terms.length === 0) {
      score = 1;
    } else {
      for (const t of terms) {
        if (doc.id.toLowerCase().includes(t)) score += 10;
        if (doc.title.toLowerCase().includes(t)) score += 8;
        if (blob.includes(t)) score += 3;
      }
    }

    if (score > 0) {
      matches.push({
        id: doc.id,
        title: doc.title,
        path: doc.path,
        domain: doc.domain,
        layer: doc.layer,
        budget_tier: doc.budget_tier,
        tokens_est: doc.tokens_est,
        core_thesis: doc.summary?.core_thesis || '',
        score,
      });
    }
  }

  matches.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return matches;
}

export function getChecklist({ phase = 'review', archetype = '' } = {}) {
  const normalized = (phase || 'review').toLowerCase();
  const checklists = {
    brief: [
      'Use 1-shot kb_route({ task, archetype, domain, mode: "lite"|"standard"|"deep"|"audit", bundle: true }) to load compact docs + 3-direction blueprint + palette in ONE MCP turn. Pick from the 3 structural compositionDirections (never color/radius swaps on one grid); call kb_visual_refs ONLY in deep mode or when moodboard inspiration is requested.',
      'Pick a real-medium interactive proof matched to domain: live-dom-workbench or canvas-viz-stage for software/CLI/SaaS (NEVER toy <svg><rect> flowcharts, bolted rotary knobs, or gradient-rectangle hardware fakes); tactile-spring-controls ONLY for hardware/audio/physical products.',
      'Commit to 90/8/2 surface polarity & break palette clones (use gallery-bone, chalk-klein, graphite-tungsten, monochrome-void, sage-mineral, electric-red, or --harmony neutral-signal/monochrome/split-temperature; no dark-charcoal+lime Steam defaults, no 3+ dark cards on pale ground, no cyan-on-obsidian, no espresso/peach #0b0605/#ffb199, no beige/terracotta). Pick 1 of 5 non-cloned navs and vary silhouettes (<4 splits).',
      'Lock 1–10 scores on all 6 Axes, match typeVoice (whisper/refined — stop screaming 80px+ headings on every screen), ban period-ended heading habits (>=4 h1/h2 ending with "."), fake GPS coordinates, Step N of M / PLATE I prefixes, dead href="#" links, generic AI buzzwords, and LED dots.',
    ],
    build: [
      'Use palette --preset / --hue --harmony --scheme (90/8/2 neutral-dominant restraint, WCAG >=4.5:1 --ink-dim / --ink-dim-inv), type-scale --density <whisper|refined|balanced|editorial|compact> (overflow-wrap + white-space: nowrap metrics), and layout (--dock-clearance: 5.5rem + minmax(0, 1fr) mobile grids).',
      'Cohesive Living Motion (>=2 layers): mount engines/choreo-motion.mjs (never-blank [data-reveal], passive pointer sheen --mx/--my, --page-scroll/--band-progress, scroll-spy aria-current="location") + domain-matched engine. Force immediate canvas paint on IO reveal. Data bars >=3:1.',
      'UX Interaction Craft: zero dead href="#" links, [hidden] { display: none !important; }, instant visual + aria-live="polite" feedback on filters/search/tabs/forms, :focus-visible outlines, Esc overlay dismissal, >=44px touch targets, >=3 inline UI icons, and rotated closing patterns.',
      'HTML/ARIA hygiene: sequential headings (h1 -> h2 -> h3), tabindex="0" on overflow-x: auto code strips (scrollable-region-focusable), <div role="dialog"> or <dialog> (never <aside role="dialog">), <div role="tabpanel">, zero aria-label on generic div/span, match button aria-labels verbatim.',
    ],
    review: [
      'Run kb_lint (63 static rules, <70ms, compact JSON default, hygiene-only — NOT proof of strong design) and eval/measure.mjs (--dir <build> --out <qa>): confirm 0 console/network errors, 0 overflow (incl. 320px), verified 0 axe-core violations across 1280px/390px/320px and open dialogs/drawers, width>=44px && height>=44px mobile touch targets, missingDeclaredFonts: [], and all 18 v7QualityGates true (incl. uxFocusReady, noClippedTextOrElements, goodCls, cleanLaptopFold, noFixedChromeOverlap, noInvisibleVisuals, zeroSmallTouchTargets).',
      'Answer 8 separate visual review questions from rendered desktop/tablet/mobile/320px pixels: (1) Composition (non-formulaic, zero 01-05 card numbering, zero starburst/divider heading ornaments), (2) Hierarchy (calm typeVoice, distinct semantic encoding for savings vs scores vs regular prices vs dates), (3) Alignment (zero clipping/chopped headings, 320px dock fit), (4) Section Connection, (5) Living Motion (native prefers-reduced-motion, no navbar Pause motion slop), (6) Anti-Clone Check (zero neon aqua/cyan dev-cliché), (7) Real-Medium Proof Check (clean 2-up paired renders & single-source metric math), (8) Feel, Restraint & UX Flow (presentation over documentation, zero dead controls, instant feedback, edge-cached badges, clipboard fallback).',
      `Design-Director Critique Questions (answer on actual pixels): ${DESIGN_DIRECTOR_QUESTIONS.map((q, i) => `(${i + 1}) ${q}`).join(' ')}`,
      `Visual Economy Review: ${VISUAL_ECONOMY_CHECKS.map((q, i) => `(${i + 1}) ${q}`).join(' ')}`,
      `Final Adversarial Critique (preserve identity, fix meaningful defects only): ${ADVERSARIAL_CRITIQUE.map((q, i) => `(${i + 1}) ${q}`).join(' ')}`,
      'Performance & AI-Slop Audit: check Lighthouse mobile (target >=90) after refactors, CLS <= 0.10, and scan for dead href="#", screaming >=54px h2 walls, monotonous card grids, missing :focus-visible/aria-live, formulaic funnel stacks, buzzwords, fake GPS, Step prefixes, LED dots, and sub-13px text.',
      'Honest Verification Ledger: separate Verified (tool, viewports, scores) from Unverified. If browser inspection, scroll transitions, rendered label bounds, or a post-refactor Lighthouse rerun was skipped/delegated, list every unverified claim explicitly.',
    ],
  };

  if (!checklists[normalized]) {
    throw new Error(`Unknown checklist phase "${phase}". Use brief, build, or review.`);
  }

  return {
    phase: normalized,
    archetype: archetype || 'general',
    items: checklists[normalized],
  };
}

export function auditCorpus({ staleDays = 180 } = {}) {
  const docs = scanCorpus();
  const byDomain = {};
  const byStatus = { draft: 0, validated: 0, deprecated: 0 };
  const tokenCounts = [];
  const staleDocs = [];
  const unpromotedReferences = [];
  const nowMs = Date.now();
  const staleCutoffMs = staleDays * 24 * 60 * 60 * 1000;

  for (const doc of docs) {
    const domain = doc.meta.domain || 'unknown';
    byDomain[domain] = (byDomain[domain] || 0) + 1;

    const status = doc.meta.status || 'draft';
    if (byStatus[status] !== undefined) byStatus[status] += 1;

    const tok = typeof doc.meta.tokens_est === 'number' ? doc.meta.tokens_est : doc.computedTokens;
    tokenCounts.push(tok);

    const verifiedStr = String(doc.meta.last_verified || '');
    const verifiedMs = Date.parse(verifiedStr);
    if (Number.isNaN(verifiedMs) || nowMs - verifiedMs > staleCutoffMs) {
      staleDocs.push({ id: doc.meta.id, path: doc.path, last_verified: verifiedStr || 'missing' });
    }

    if (doc.meta.layer === 'reference') {
      const unchecked = (doc.body.match(/^\s*-\s*\[\s\]/gm) || []).length;
      if (unchecked > 0) {
        unpromotedReferences.push({ id: doc.meta.id, path: doc.path, unchecked_items: unchecked });
      }
    }
  }

  tokenCounts.sort((a, b) => a - b);
  const mid = Math.floor(tokenCounts.length / 2);
  const medianTokens = tokenCounts.length === 0
    ? 0
    : tokenCounts.length % 2 === 1
      ? tokenCounts[mid]
      : Math.round((tokenCounts[mid - 1] + tokenCounts[mid]) / 2);

  return {
    doc_count: docs.length,
    stale_days_threshold: staleDays,
    by_domain: byDomain,
    by_status: byStatus,
    tokens: {
      min: tokenCounts[0] || 0,
      median: medianTokens,
      max: tokenCounts[tokenCounts.length - 1] || 0,
    },
    stale_docs: staleDocs,
    unpromoted_references: unpromotedReferences,
  };
}

export const ENGINES_DIR = path.join(REPO_ROOT, 'engines');
export const REFS_DIR = path.join(REPO_ROOT, '.local', 'references');

const ENGINE_PURPOSES = {
  'choreo-motion': 'Page-wide tactile feel & wayfinding: never-blank [data-reveal] observer, passive pointer sheen (--mx/--my), --page-scroll / --band-progress, and aria-current="location" scroll-spy.',
  'canvas-viz-stage': 'HiDPI 2D <canvas> interactive stage (dpr<=2, offscreen sleep, spring-damped pointer scrub, reduced-motion static frame) for software/CLI/data proofs.',
  'live-dom-workbench': 'Real clickable/filterable DOM product-proof controller (keyboard nav, ARIA states, sliding translate3d indicator) replacing toy SVG flowcharts.',
  'webgl-light-field': 'Parameterized GLSL fBM optical caustics, specular pointer light drift, scroll uniform & film-grain dither.',
  'glsl-background-blitter': 'Single-context offscreen WebGL2->2D multi-canvas background blitter (aurora, contour, ripple, grain-mesh, halftone; DPR<=1.5, >30ms throttle, pointer lerp 0.12, offscreen sleep, t=8.0 reduced-motion freeze).',
  'kinetic-scroll-stage': 'Native-scroll --stage-progress, bounded <=12% parallax, clip-path reveals & sticky chapter switching.',
  'tactile-spring-controls': 'Hardware/audio/physical products ONLY: damped spring physics, accessible role="slider" rotary dial with relay clicks, and bounded magnetic pull.',
};

export function getCraftEngine(name = '') {
  if (!fs.existsSync(ENGINES_DIR)) {
    throw new Error('engines/ directory is missing.');
  }
  const files = fs
    .readdirSync(ENGINES_DIR)
    .filter((f) => f.endsWith('.mjs'))
    .sort();
  const clean = String(name || '').trim().replace(/\.mjs$/i, '').toLowerCase();

  if (!clean) {
    return {
      engines: files.map((file) => {
        const id = file.replace(/\.mjs$/, '');
        const abs = path.join(ENGINES_DIR, file);
        const code = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
        return {
          name: id,
          path: `engines/${file}`,
          lines: code.trimEnd().split('\n').length,
          tokens_est: estimateTokens(code),
          purpose: ENGINE_PURPOSES[id] || '',
        };
      }),
    };
  }

  const matched = files.find((f) => f.replace(/\.mjs$/, '').toLowerCase() === clean);
  if (!matched) {
    throw new Error(`Unknown engine "${name}". Available: ${files.map((f) => f.replace(/\.mjs$/, '')).join(', ')}`);
  }
  const id = matched.replace(/\.mjs$/, '');
  const code = fs.readFileSync(path.join(ENGINES_DIR, matched), 'utf8').replace(/\r\n/g, '\n');
  return {
    name: id,
    path: `engines/${matched}`,
    lines: code.trimEnd().split('\n').length,
    tokens_est: estimateTokens(code),
    purpose: ENGINE_PURPOSES[id] || '',
    code,
  };
}

export function getVisualRefs({ mood = '', archetype = '', limit = 3 } = {}) {
  const cap = Math.max(1, Math.min(8, Number.parseInt(limit, 10) || 3));
  const cleanMood = String(mood || '').trim().toLowerCase();
  const cleanArch = String(archetype || '').trim().toLowerCase();
  const manifestPath = path.join(REFS_DIR, 'manifest.json');

  if (!fs.existsSync(REFS_DIR)) {
    return {
      available: false,
      count: 0,
      refs: [],
      note: 'No .local/references/ directory found. Add moodboard images locally to enable visual reference grounding.',
    };
  }

  if (fs.existsSync(manifestPath)) {
    const data = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const entries = Array.isArray(data.refs) ? data.refs : [];
    const scored = entries
      .map((entry) => {
        const abs = path.join(REFS_DIR, entry.file);
        if (!fs.existsSync(abs)) return null;
        let score = 1;
        const moods = (entry.moods || []).map((m) => m.toLowerCase());
        const archs = (entry.archetypes || []).map((a) => a.toLowerCase());
        if (cleanArch && archs.includes(cleanArch)) score += 30;
        if (cleanMood) {
          for (const term of cleanMood.split(/[\s,]+/).filter(Boolean)) {
            if (moods.some((m) => m.includes(term))) score += 25;
            if ((entry.title || '').toLowerCase().includes(term)) score += 10;
          }
        }
        return {
          score,
          ref: {
            file: entry.file,
            absPath: toPosix(abs),
            title: entry.title,
            moods: entry.moods || [],
            archetypes: entry.archetypes || [],
            axes: entry.axes || {},
            craft_note: entry.craft_note || '',
          },
        };
      })
      .filter(Boolean);

    scored.sort((a, b) => b.score - a.score || a.ref.file.localeCompare(b.ref.file));
    const chosen = scored.slice(0, cap).map((s) => s.ref);
    return {
      available: chosen.length > 0,
      source: 'manifest',
      count: chosen.length,
      instruction: chosen.length > 0 ? 'Inspect these 2-3 images with read_file during Brief stage to calibrate contrast, typography scale, and spatial breathing room.' : '',
      refs: chosen,
    };
  }

  const fallbackImgs = fs
    .readdirSync(REFS_DIR)
    .filter((f) => /\.(png|jpe?g|webp|avif)$/i.test(f))
    .sort()
    .slice(0, cap)
    .map((file) => ({
      file,
      absPath: toPosix(path.join(REFS_DIR, file)),
      title: file,
      moods: [],
      archetypes: [],
      axes: {},
      craft_note: 'Unindexed local reference image; inspect via read_file.',
    }));

  return {
    available: fallbackImgs.length > 0,
    source: 'directory-scan',
    count: fallbackImgs.length,
    refs: fallbackImgs,
  };
}
