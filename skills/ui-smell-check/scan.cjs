// Lists UI smell CANDIDATES in React files. Hits never change the exit code: each
// one needs a person's (or agent's) judgment, so this is not a gate. It exits 1
// only when it cannot run. Run it from the root of the project being checked:
//   node scan.cjs [--base <ref>] [files or folders...]
// With no paths it scans .tsx and .jsx files changed since the default branch.
// A .ts or .js file is scanned only when named directly.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const TERMS_FILE = ".ui-smell-terms";
const TEXT = {
  "leaked internals": [
    /(?<!\.)\b(embeddings?|chunks?|LLMs?|JSON|SQL|slug|cron|payload|pipeline|schema|metadata|database|back-?end|front-?end|client-side|server-side|endpoints?|localhost|env(?:ironment)? var(?:iable)?s?|synthesi[sz]\w*|retriev(?:e|ed|al)|in DB)\b/i,
    /\b[A-Z][A-Z0-9]*_[A-Z0-9_]+\b/, // names like CACHE_URL
  ],
  hype: [/\b(elevate|supercharge|unleash|streamline|empower|unlock|seamless(?:ly)?|effortless(?:ly)?|cutting-edge|intuitive|not just|more than just)\b/i],
  "emoji or sparkle": [/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u],
};
const CLASS = {
  motion: /\banimate-(pulse|ping|bounce)\b/,
  "gradient or blur": /\b(bg-gradient-to-\w+|bg-(?:linear|radial|conic)\b\S*|(?:linear|radial|conic)-gradient\(|backdrop-blur\S*|blur-[23]xl)/,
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

const isSkipped = (p) => /(^|[\\/])(node_modules|dist|__tests__|\.[^.\\/][^\\/]*)([\\/]|$)/.test(p) || /\.(test|spec)\.\w+$/.test(p);
const isScreen = (p) => /\.[jt]sx$/.test(p) && !isSkipped(p);

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && !isSkipped(e.name)) walk(p, out);
    else if (e.isFile() && isScreen(e.name)) out.push(p);
  }
  return out;
}
function named(p) {
  if (!fs.existsSync(p)) stop(`No such file or folder: ${p}`);
  if (fs.statSync(p).isDirectory()) return walk(p, []);
  if (!/\.[cm]?[jt]sx?$/.test(p)) stop(`Cannot read ${p}: this scanner only reads JavaScript and TypeScript files.`);
  return [p];
}
function changed(base) {
  if (!tryGit("rev-parse", "--git-dir")) stop("This is not a git repository, so pass the files or folders to scan.");
  if (base && !isCommit(base)) stop(`Git does not know "${base}". Fetch it, or pass another --base.`);
  base ??= [tryGit("rev-parse", "--abbrev-ref", "origin/HEAD"), "origin/main", "origin/master", "main", "master"].find((r) => r && isCommit(r));
  // Compare with where this branch left the base, so other people's later work is not listed.
  const from = base ? tryGit("merge-base", "HEAD", base) || base : "HEAD";
  console.log(base ? `Comparing with ${base}.` : "No default branch found, so comparing with the last commit. Use --base <ref> to choose.");
  if (!isCommit(from)) stop("This repository has no commits yet, so pass the files or folders to scan.");
  // --relative keeps both lists relative to this folder.
  return [
    ...git("diff", "--name-only", "--diff-filter=d", "--relative", "-z", from, "--").split("\0"),
    ...git("ls-files", "--others", "--exclude-standard", "-z").split("\0"),
  ].filter((p) => p && isScreen(p));
}
function loadTypeScript(files) {
  const from = [process.cwd(), ...new Set(files.map((f) => path.dirname(path.resolve(f))))];
  let found;
  try {
    found = require.resolve("typescript", { paths: from });
  } catch {
    stop("This scanner uses the project's own typescript package and could not find it. Run it from the project root after installing dependencies, or add typescript as a dev dependency.");
  }
  const ts = require(found);
  if (typeof ts.createSourceFile !== "function") stop(`The typescript package at ${found} (version ${ts.version}) has no JavaScript parser API, which this scanner needs.`);
  return ts;
}
function projectTerms() {
  if (!fs.existsSync(TERMS_FILE)) return [];
  const terms = fs.readFileSync(TERMS_FILE, "utf8").split(/\r?\n/).map((l) => l.replace(/#.*/, "").trim()).filter(Boolean);
  const source = terms.map((t) => t.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "\\w*")).join("|");
  return terms.length ? [new RegExp(`(?<!\\w)(${source})(?!\\w)`, "i")] : [];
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
  console.log("No .tsx or .jsx files to scan. Pass files or folders to choose some.");
  process.exit(0);
}
const ts = loadTypeScript(files);
TEXT["leaked internals"].push(...projectTerms());

const hits = {};
const add = (smell, where, text) => (hits[smell] ??= []).push(`  ${where}  ${text}`);
const around = (t, i) => (i > 100 ? "..." : "") + t.slice(i > 100 ? i - 60 : 0).slice(0, 150);
const plain = (n) => n.getText().replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 70);
const tag = (n) => n.openingElement.tagName.getText();
const KIND = { ".ts": ts.ScriptKind.TS, ".mts": ts.ScriptKind.TS, ".cts": ts.ScriptKind.TS, ".tsx": ts.ScriptKind.TSX };

for (const file of files) {
  const sf = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, KIND[path.extname(file)] ?? ts.ScriptKind.JSX);
  const at = (n) => `${file.replace(/\\/g, "/")}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`;
  const visit = (n) => {
    if (ts.isImportDeclaration(n)) return;
    if (ts.isCallExpression(n) && /^console\./.test(n.expression.getText())) return; // for developers, not on screen
    const isString = ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n);
    if (ts.isJsxText(n) || isString) {
      const t = (ts.isJsxText(n) ? n.getText() : n.text).replace(/\s+/g, " ").trim();
      // A string literal with no space is a key or an id, not copy.
      if (ts.isJsxText(n) || t.includes(" "))
        for (const k in TEXT) {
          const m = TEXT[k].map((re) => re.exec(t)).find(Boolean);
          if (m) add(k, at(n), around(t, m.index));
        }
      if (isString) for (const k in CLASS) if (CLASS[k].test(t)) add(k, at(n), t.match(CLASS[k])[0]);
    }
    if (ts.isJsxElement(n)) {
      const kids = n.children.filter(ts.isJsxElement);
      kids.forEach((k, i) => {
        const prev = kids[i - 1];
        if (!prev || !/^h[1-3]$/.test(tag(k))) return;
        const isKicker = /eyebrow|kicker|overline/i.test(tag(prev)) || /\b(uppercase|eyebrow|kicker|overline)\b/i.test(prev.openingElement.attributes.getText());
        if (isKicker) add("kicker over heading", at(prev), `[${plain(prev)}] over [${plain(k)}]`);
      });
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
}

console.log(`Scanned ${files.length} file(s).`);
for (const [smell, list] of Object.entries(hits)) console.log(`\n${smell} (${list.length})\n${list.join("\n")}`);
if (!Object.keys(hits).length) console.log("No candidates. Reading the copy and looking at the screen still apply.");
