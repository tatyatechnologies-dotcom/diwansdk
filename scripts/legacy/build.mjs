// Builds the door panel for old Android WebViews (Chrome 44, Android 6).
//   cd scripts/legacy && npm install && npm run build
// It reads diwan/static/js/core.js and panel.js, rewrites them in the older language level, adds the fills they
// need, and writes diwan/static/legacy/panel.js and panel.css. The server needs none of these tools: the two
// output files are ordinary static files. Run it again whenever core.js, panel.js or this folder changes.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import babel from "@babel/core";
import esbuild from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const out = join(root, "diwan", "static", "legacy");
mkdirSync(out, { recursive: true });

// ---- script ------------------------------------------------------------------------------------------------
const wanted = new Set([
  "core-js/modules/es.promise.js", "core-js/modules/es.object.assign.js", "core-js/modules/es.array.from.js",
  "core-js/modules/es.array.find.js", "core-js/modules/es.array.includes.js", "core-js/modules/es.string.includes.js",
  "core-js/modules/es.symbol.js", "core-js/modules/es.symbol.iterator.js", "core-js/modules/es.array.iterator.js",
  "core-js/modules/es.string.iterator.js", "core-js/modules/web.dom-collections.iterator.js",
  "core-js/modules/web.dom-collections.for-each.js", "core-js/modules/web.url-search-params.js",
]);
let needRegenerator = false;
function lower(file) {
  const res = babel.transformSync(readFileSync(join(root, "diwan", "static", "js", file), "utf8"), {
    filename: file, sourceType: "script", babelrc: false, configFile: false, compact: false, comments: false,
    presets: [["@babel/preset-env", { targets: { chrome: "44" }, useBuiltIns: "usage", corejs: "3.39", modules: "commonjs" }]],
  });
  // the fills are gathered into one bundle below, so their require lines come out of each file
  return res.code.replace(/^\s*require\("([^"]+)"\);\s*$/gm, (line, mod) => {
    if (mod.startsWith("regenerator-runtime")) needRegenerator = true; else wanted.add(mod);
    return "";
  });
}
const core = lower("core.js"), panel = lower("panel.js");
if (/\brequire\(/.test(core + panel)) throw new Error("a require() call is left in the output");
if (/\bregeneratorRuntime\b/.test(core + panel)) needRegenerator = true;
// the whole of a feature goes in before its later additions (web.url-search-params.js before .delete, .has, .size)
const order = (m) => m.replace(/\.js$/, "");
const entry = [...wanted].sort((x, y) => (order(x) < order(y) ? -1 : 1)).map((m) => `import "${m}";`).join("\n") + (needRegenerator ? '\nimport "regenerator-runtime/runtime.js";' : "");
const fills = esbuild.buildSync({ stdin: { contents: entry, resolveDir: here }, bundle: true, format: "iife", target: "es5", minify: true, write: false }).outputFiles[0].text;
const shims = readFileSync(join(here, "shims.js"), "utf8");
const js = [
  "/* Built by scripts/legacy/build.mjs from core.js and panel.js for old Android WebViews. Do not edit by hand. */",
  fills, shims, core, panel,
].join("\n");
// make sure nothing newer than the old engine reads is left in the two rewritten files
// (Chrome 44 itself reads template strings, generators and for-of, so those may stay)
const NEWER = new Set(["ArrowFunctionExpression", "AwaitExpression", "SpreadElement", "RestElement", "ObjectPattern", "ArrayPattern",
  "OptionalMemberExpression", "OptionalCallExpression", "AssignmentPattern"]);
(function walk(n) {
  if (!n || typeof n !== "object") return;
  if (Array.isArray(n)) return n.forEach(walk);
  if (NEWER.has(n.type) || (n.type === "VariableDeclaration" && n.kind !== "var") || n.async) throw new Error(`newer syntax left in the output: ${n.type} at line ${n.loc && n.loc.start.line}`);
  for (const k in n) if (k !== "loc" && k !== "start" && k !== "end") walk(n[k]);
})(babel.parseSync(core + "\n" + panel, { sourceType: "script", babelrc: false, configFile: false }).program);
writeFileSync(join(out, "panel.js"), js);

// ---- styles ------------------------------------------------------------------------------------------------
const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const dark = { ink: "#F6F0E4", ink2: "rgba(246,240,228,.86)", ink2amb: "rgba(246,240,228,.86)", glass: "rgba(255,255,255,.14)", edge: "rgba(255,255,255,.22)",
  hair: "rgba(255,255,255,.16)", btn: "#F6F0E4", gold: "#D4A443", card: "rgba(0,0,0,.24)" };
const STATES = {
  "": { ...dark, st: "#0F4D36", btnink: "#0F4D36" },
  free: { ...dark, st: "#0F4D36", btnink: "#0F4D36" },
  checkin: { ...dark, st: "#8A6420", btnink: "#8A6420" },
  busy: { ...dark, st: "#6B1128", btnink: "#6B1128" },
  prep: { ...dark, st: "#08291D", btnink: "#08291D" },
  soon: { st: "#D4A443", ink: "#1C1715", ink2: "rgba(28,23,21,.8)", ink2amb: "rgba(28,23,21,.8)", glass: "rgba(255,255,255,.34)", edge: "rgba(255,255,255,.55)",
    hair: "rgba(28,23,21,.14)", btn: "#1C1715", btnink: "#F6F0E4", gold: "#6B1128", card: "rgba(255,255,255,.3)" },
  closed: { st: "#F6F0E4", ink: "#1C1715", ink2: "rgba(28,23,21,.72)", ink2amb: "rgba(28,23,21,.8)", glass: "rgba(255,255,255,.55)", edge: "rgba(255,255,255,.9)",
    hair: "rgba(28,23,21,.1)", btn: "#0F4D36", btnink: "#F6F0E4", gold: "#8A6420", card: "rgba(255,255,255,.5)" },
};
const [base, tone] = readFileSync(join(here, "panel.css.tpl"), "utf8").split("/*==TONE==*/");
let css = "/* Built by scripts/legacy/build.mjs from panel.css.tpl. Do not edit by hand. */\n" + base;
for (const [name, c] of Object.entries(STATES)) {
  const sel = name ? `.pn.st-${name}` : ".pn";
  css += `\n/* ${name || "before the first answer from the server"} */` + tone
    .replace(/\$st@([\d.]+)/g, (m, a) => rgba(c.st, a))
    .replace(/\$([a-z0-9]+)/g, (m, k) => { if (!(k in c)) throw new Error("unknown colour " + m); return c[k]; })
    .replace(/&/g, sel);
}
if (/[&$]|var\(|clamp\(|inset:|gap:|display: grid|backdrop-filter/.test(css.replace(/\/\*[\s\S]*?\*\//g, ""))) throw new Error("the stylesheet still has something the old engine cannot read");
writeFileSync(join(out, "panel.css"), css);
console.log(`legacy panel: panel.js ${(js.length / 1024).toFixed(0)} KB (${wanted.size} fills${needRegenerator ? ", regenerator" : ""}), panel.css ${(css.length / 1024).toFixed(0)} KB`);

// ---- standalone demo inside the Delta app ---------------------------------------------------------------------
// The same panel with no server: the page, its files, the fonts and the pictures go into the app's assets, and
// standalone.js answers the panel's calls with a sample day kept on the panel. The app serves these files itself
// under the same paths the server uses, so nothing in the page needs to know the difference.
const sa = join(root, "android", "app", "src", "main", "assets", "standalone");
rmSync(sa, { recursive: true, force: true });
for (const d of ["static/legacy", "static/img", "media"]) mkdirSync(join(sa, d), { recursive: true });
const stamp = Date.now();
const mock = readFileSync(join(here, "standalone.js"), "utf8").replace("__BUILT__", String(stamp));
writeFileSync(join(sa, "static", "legacy", "panel-standalone.js"), [
  "/* Built by scripts/legacy/build.mjs: the door panel with its own sample day, for the Delta app's standalone demo. */",
  fills, shims, core, mock, panel,
].join("\n"));
writeFileSync(join(sa, "static", "legacy", "panel.css"), css);
let page = readFileSync(join(root, "diwan", "templates", "panel_legacy.html"), "utf8")
  .replace(/\{\{\s*room_id\s*\}\}/g, "1").replace(/\{\{\s*static_v\s*\}\}/g, String(stamp))
  .replace("/static/legacy/panel.js", "/static/legacy/panel-standalone.js")
  // there is no server to check in against, so the QR code and its line are left out
  .replace("</head>", "<style>#pn-qr, .pn-qr .t-head { display: none; }</style>\n</head>");
if (/\{\{|\{%/.test(page)) throw new Error("the standalone page still has template marks");
writeFileSync(join(sa, "panel.html"), page);
const media = join(root, "dist", "media"), img = join(root, "diwan", "static", "img");
let copied = 0;
if (existsSync(media)) for (const f of readdirSync(media)) if (f.endsWith(".woff2")) { copyFileSync(join(media, f), join(sa, "media", f)); copied++; }
for (const f of readdirSync(img)) if (/^(fort|host|host-hand|host-soon|host-quiet|place-\d+|scene-[a-z]+)\.webp$/.test(f)) { copyFileSync(join(img, f), join(sa, "static", "img", f)); copied++; }
copyFileSync(join(root, "diwan", "static", "icon.svg"), join(sa, "static", "icon.svg"));
console.log(`standalone demo: page, script and ${copied} fonts and pictures written to android/app/src/main/assets/standalone`);
