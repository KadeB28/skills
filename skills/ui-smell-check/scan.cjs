// Lists UI smell CANDIDATES in the source of any UI. It reads text patterns, not
// a full parse, so expect some false hits and some misses. Hits never change the
// exit code: each one needs a person's (or agent's) judgment, so this is not a
// gate. It exits 1 only when it cannot run. Needs Node and nothing else:
//   node scan.cjs [--base <ref>] [files or folders...]
// With no paths it scans UI files changed since the repository's default branch.
// Any text file can be scanned by naming it.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const TERMS_FILE = ".ui-smell-terms";
const MARKUP = /\.(html?|vue|svelte|astro|php|erb|ejs|hbs|handlebars|mustache|njk|twig|liquid|jinja2?|j2|cshtml|razor|heex|xaml|axaml|svg|mdx?)$/i;
const STYLE = /\.(css|scss|sass|less)$/i;
const CODE = /\.([jt]sx|swift|kt|dart)$/i;

// Checked only in words a person would read.
const COPY = {
  "leaked internals": [
    /(?<![.\w])(embeddings?|chunks?|LLMs?|JSON|SQL|slug|cron|payload|schema|metadata|database|back-?end|front-?end|client-side|server-side|endpoints?|localhost|env(?:ironment)? var(?:iable)?s?|stack trace|status code|WebAssembly|Redis|Postgres\w*|MySQL|MongoDB|Docker|Kubernetes)\b/gi,
    /\b[A-Z][A-Z0-9]*_[A-Z0-9_]+\b|(?<![\w/.@"'[(,-])[a-z]+(?:_[a-z0-9]+)+\b(?![/.(-])/g, // names like CACHE_URL and order_id
    /\berror:? \d{3}\b/gi,
  ],
  hype: [/\b(elevate|supercharge|unleash|streamline|empower|unlock|seamless(?:ly)?|effortless(?:ly)?|cutting-edge|next-gen(?:eration)?|intuitive|not just|more than just)\b/gi],
  "emoji or sparkle": [/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu],
};
// Checked everywhere except comments.
const LOOK = {
  motion: [/\banimate-(?:pulse|ping|bounce)\b/g, /\banimation(?:-iteration-count)?:[^;{}]*\binfinite\b/g, /\brepeatForever\b/g],
  "gradient, glow or blur": [
    /\bbg-gradient-to-\w+|\bbg-(?:linear|radial|conic)-[\w[\]()/.-]+|\bbackdrop-blur\b[\w-]*|\bblur-[23]xl\b/g,
    /\b(?:linear|radial|conic)-gradient\(|\b(?:Linear|Radial|Angular|Sweep)Gradient\(|\bbackdrop-filter:|\bBackdropFilter\(|\bblur\(\d|\.ultraThinMaterial\b/gi,
  ],
  "default look": [/\b(?:from|via|to|bg)-(?:indigo|violet|purple|fuchsia)-\d+|#6366f1\b|#8b5cf6\b|\b(?:Fraunces|Playfair|Cormorant)\b/gi],
};

function stop(message) {
  console.error(message);
  process.exit(1);
}
function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 });
}
function tryGit(...args) {
  try {
    return git(...args).trim();
  } catch {
    return "";
  }
}
const isCommit = (ref) => !ref.startsWith("-") && tryGit("rev-parse", "--verify", "--quiet", `${ref}^{commit}`) !== "";

// Folder scans leave out dependencies, build output, tests and documentation.
const isSkipped = (p) =>
  /(^|[\\/])(node_modules|vendor|Pods|dist|coverage|__tests__|\.[^.\\/][^\\/]*)([\\/]|$)/.test(p) || /\.(test|spec|min)\.\w+$/.test(p) || /\.(svg|mdx?)$/i.test(p);
const isUi = (p) => (MARKUP.test(p) || STYLE.test(p) || CODE.test(p)) && !isSkipped(p);

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && !isSkipped(e.name)) walk(p, out);
    else if (e.isFile() && isUi(e.name)) out.push(p);
  }
  return out;
}
function named(p) {
  if (!fs.existsSync(p)) stop(`No such file or folder: ${p}`);
  if (fs.statSync(p).isDirectory()) return walk(p, []);
  if (fs.readFileSync(p).subarray(0, 8000).includes(0) || /\.pdf$/i.test(p)) stop(`${p} is not a text file. Look at it and check it by eye.`);
  return [p];
}
function changed(base) {
  if (!tryGit("rev-parse", "--git-dir")) stop("This is not a git repository, so pass the files or folders to scan.");
  if (base && !isCommit(base)) stop(`Git does not know "${base}". Fetch it, or pass another --base.`);
  base ??= [tryGit("rev-parse", "--abbrev-ref", "origin/HEAD"), "origin/main", "origin/master", "main", "master"].find((r) => r && isCommit(r));
  // Compare with where this branch left the base, so other people's later work is not listed.
  const from = base ? tryGit("merge-base", "HEAD", base) || base : "HEAD";
  if (!isCommit(from)) stop("This repository has no commits yet, so pass the files or folders to scan.");
  console.log(base ? `Comparing with ${base}.` : "No default branch found, so comparing with the last commit. Use --base <ref> to choose.");
  // --relative keeps both lists relative to this folder.
  return [
    ...git("diff", "--name-only", "--diff-filter=d", "--relative", "-z", from, "--").split("\0"),
    ...git("ls-files", "--others", "--exclude-standard", "-z").split("\0"),
  ].filter((p) => p && isUi(p));
}
function projectTerms() {
  if (!fs.existsSync(TERMS_FILE)) return [];
  const terms = fs.readFileSync(TERMS_FILE, "utf8").split(/\r?\n/).map((l) => l.replace(/#.*/, "").trim()).filter(Boolean);
  const source = terms.map((t) => t.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "\\w*")).join("|");
  return terms.length ? [new RegExp(`(?<!\\w)(${source})(?!\\w)`, "gi")] : [];
}

// Every step below swaps text for spaces of the same length, so offsets still
// point at the right line.
const blank = (s) => s.replace(/[^\n]/g, " ");
const MARKUP_COMMENT = /<!--[\s\S]*?-->|\{\{!--[\s\S]*?--\}\}|\{\{--[\s\S]*?--\}\}|<%#[\s\S]*?%>|\{#[\s\S]*?#\}/g;
const CODE_COMMENT = /(?<=^|[\s{(;,])(?:\/\*[\s\S]*?\*\/|\/\/[^\n]*)/g;
const CONSOLE = /\bconsole\.\w+\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g; // for developers, not on screen
const STRING = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/g;
const LOOKS_LIKE_CODE =
  /=|;\s*(\n|$)|\.\.\.\(|\.\w+\(|\(\s*$|\)\)|^\s*\w+\)\s*$|\bfunction \w+\(|^\s*(?:[):?&|\]]|,\s*\w+:|(?:const|let|var|return|function|import|export|else|case|type|interface|async|await|if|for)\b\s*\w*\s*[({:])/;

const codeOnly = (s) => s.replace(CODE_COMMENT, blank).replace(CONSOLE, blank);
// Returns [offset, text] for each piece of the source that a person could read.
function copyInCode(s, at) {
  const out = [];
  for (const m of s.matchAll(STRING)) {
    const t = m[0].slice(1, -1).replace(/\$\{[^{}]*\}/g, blank);
    // A string with no space is a key or an id, not copy.
    if (/\S\s+\S/.test(t) && !LOOKS_LIKE_CODE.test(t)) out.push([at + m.index + 1, t]);
  }
  for (const m of s.matchAll(/(?<=[>}])[^<>{}]+(?=[<{])/g)) {
    const t = m[0].replace(/&#?\w+;/g, blank);
    if (!LOOKS_LIKE_CODE.test(t)) out.push([at + m.index, t]);
  }
  return out;
}
function copyInMarkup(s, at) {
  const out = [];
  for (const m of s.matchAll(/<[a-z!?%/][^<>]*>/gi))
    for (const a of m[0].matchAll(/(?<![\w-])(?:title|alt|placeholder|label|value|text|content|header|aria-[a-z]+)\s*=\s*("[^"]*"|'[^']*')/gi))
      out.push([at + m.index + a.index + a[0].length - a[1].length, a[1]]);
  // Cut the rest into runs of text between tags and {expressions}, keeping strings inside the expressions.
  const cut = (x) => "\0".repeat(x.length);
  const text = s.replace(/<[a-z!?%/][^<>]*>/gi, cut).replace(/\{%[\s\S]*?%\}/g, cut).replace(/\{\{[\s\S]*?\}\}|\{[^{}]*\}/g, (x, index) => {
    out.push(...copyInCode(x, at + index));
    return cut(x);
  });
  for (const m of text.matchAll(/[^\0]+/g)) out.push([at + m.index, m[0]]);
  return out;
}
function read(file) {
  let src = fs.readFileSync(file, "utf8");
  if (STYLE.test(file)) return { src: src.replace(CODE_COMMENT, blank), copy: [] };
  if (!MARKUP.test(file)) {
    src = codeOnly(src);
    return { src, copy: copyInCode(src, 0) };
  }
  const copy = [];
  src = src.replace(MARKUP_COMMENT, blank);
  // The front matter of an Astro component is code.
  const parts = /(<(script|style)\b[^>]*>)([\s\S]*?)(?=<\/\2>)|(?<![\s\S])(---\r?\n)()([\s\S]*?)(?=\n---)/gi;
  let rest = src;
  src = src.replace(parts, (all, open, kind, body, fence, _, front, index) => {
    const start = index + (open ?? fence).length;
    const clean = kind?.toLowerCase() === "style" ? body.replace(CODE_COMMENT, blank) : codeOnly(body ?? front);
    if (kind?.toLowerCase() !== "style") copy.push(...copyInCode(clean, start));
    rest = rest.slice(0, start) + blank(clean) + rest.slice(start + clean.length);
    return (open ?? fence) + clean;
  });
  copy.push(...copyInMarkup(rest, 0));
  return { src, copy };
}

const args = process.argv.slice(2);
let base;
const b = args.indexOf("--base");
if (b !== -1) {
  base = args.splice(b, 2)[1];
  if (!base) stop("--base needs a branch, tag or commit.");
}
const flag = args.find((a) => a.startsWith("-"));
if (flag) stop(`Unknown option ${flag}. Usage: node scan.cjs [--base <ref>] [files or folders...]`);
if (base && args.length) stop("Use --base or name files, not both.");

const files = [...new Set(args.length ? args.flatMap(named) : changed(base))];
if (!files.length) {
  console.log("No UI files to scan. Pass files or folders to choose some.");
  process.exit(0);
}
COPY["leaked internals"].push(...projectTerms());

const hits = {};
const squash = (s) => s.replace(/\s+/g, " ").trim();
for (const file of files) {
  const { src, copy } = read(file);
  const lineAt = (i) => src.slice(0, i).split("\n").length;
  const seen = new Set();
  const found = [];
  const add = (smell, i, text) => {
    const key = `${smell}:${lineAt(i)}`;
    if (seen.has(key)) return; // one hit per smell per line
    seen.add(key);
    found.push([smell, i, `  ${file.replace(/\\/g, "/")}:${lineAt(i)}  ${text}`]);
  };
  for (const [start, t] of copy)
    for (const k in COPY) for (const re of COPY[k]) for (const m of t.matchAll(re)) add(k, start + m.index, squash(t.slice(Math.max(0, m.index - 70), m.index + 80)));
  for (const k in LOOK) for (const re of LOOK[k]) for (const m of src.matchAll(re)) add(k, m.index, squash(m[0]).slice(0, 80));

  // A label sitting directly above a heading: uppercase by class, by this file's CSS, or as typed.
  const upper = [...src.matchAll(/\.([\w-]+)[^{}]*\{[^{}]*text-transform:\s*uppercase/g)].map((m) => m[1]);
  const isKicker = new RegExp(`(?<![\\w-])(?:${["uppercase", "eyebrow", "kicker", "overline", ...upper].join("|")})(?![\\w-])`, "i");
  for (const m of src.matchAll(/<([a-z][\w.-]*)\b([^<>]*)>((?:(?!<\/?\1\b|<h[1-6]\b)[\s\S]){1,200}?)<\/\1>\s*<(h[1-3])\b[^<>]*>([\s\S]{1,300}?)<\/\4>/gi)) {
    const label = squash(m[3].replace(/<[^>]+>/g, ""));
    if (isKicker.test(m[1] + " " + m[2]) || /^[^a-z{}]*[A-Z]{3}[^a-z{}]*$/.test(label)) add("kicker over heading", m.index, `[${label}] over [${squash(m[5].replace(/<[^>]+>/g, "")).slice(0, 70)}]`);
  }
  for (const [smell, , line] of found.sort((x, y) => x[1] - y[1])) (hits[smell] ??= []).push(line);
}

console.log(`Scanned ${files.length} file(s).`);
for (const [smell, list] of Object.entries(hits)) console.log(`\n${smell} (${list.length})\n${list.join("\n")}`);
if (!Object.keys(hits).length) console.log("No candidates. Reading the copy and looking at the screen still apply.");
