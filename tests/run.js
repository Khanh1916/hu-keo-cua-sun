#!/usr/bin/env node
/*
 * Hũ Kẹo Của Sún — zero-dependency checks. Run: `node tests/run.js` (or `npm test`).
 * Catches the classes of bugs found so far: syntax errors, asset-version drift between sw.js and index.html,
 * silent (undefined) audio notes, broken Nón Lá questions, duplicated / mismatched vocabulary, data ↔ code drift.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const exists = (f) => fs.existsSync(path.join(ROOT, f));

let failures = 0;
let passes = 0;
function check(name, problems) {
  const list = (Array.isArray(problems) ? problems : [problems]).filter(Boolean);
  if (list.length === 0) {
    passes++;
    console.log(`  ok   ${name}`);
  } else {
    failures++;
    console.log(`  FAIL ${name}`);
    list.slice(0, 15).forEach((p) => console.log(`         - ${p}`));
    if (list.length > 15) console.log(`         … and ${list.length - 15} more`);
  }
}

// Extract a JS object/array literal that follows `marker` (string-aware brace matching), then evaluate it.
function extractLiteral(src, marker) {
  const { open: i, end } = balancedRange(src, marker);
  // eslint-disable-next-line no-new-func
  return Function(`"use strict"; return (${src.slice(i, end)});`)();
}

// Source text of a whole function declaration, e.g. extractFunction(src, "pickQuizTargets").
function extractFunction(src, name) {
  const marker = `function ${name}(`;
  const at = src.indexOf(marker);
  if (at < 0) throw new Error(`marker not found: ${marker}`);
  // skip the parameter list first: destructured parameters ({ score, … }) contain braces of their own
  let i = at + marker.length;
  for (let depth = 1; depth > 0 && i < src.length; i++) {
    if (src[i] === "(") depth++;
    else if (src[i] === ")") depth--;
  }
  const rest = src.slice(at);
  return rest.slice(0, balancedRange(rest, src.slice(at, i)).end);
}

// From `marker`, find the first { or [ and its matching close (string-aware). Returns { at, open, end }.
function balancedRange(src, marker) {
  const at = src.indexOf(marker);
  if (at < 0) throw new Error(`marker not found: ${marker}`);
  let i = at + marker.length;
  while (src[i] !== "{" && src[i] !== "[") i++;
  const open = src[i];
  const close = open === "{" ? "}" : "]";
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let k = i; k < src.length; k++) {
    const c = src[k];
    if (quote) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{" || c === "[") depth++;
    else if (c === "}" || c === "]") {
      depth--;
      if (depth === 0) {
        if (c !== close) throw new Error("unbalanced literal");
        return { at, open: i, end: k + 1 };
      }
    }
  }
  throw new Error(`unterminated literal after ${marker}`);
}

const jsFiles = fs.readdirSync(path.join(ROOT, "js")).filter((f) => f.endsWith(".js")).map((f) => `js/${f}`);

// ---------------------------------------------------------------------------------------------------------------
console.log("\nSyntax");
check("all scripts parse (node --check)", [...jsFiles, "sw.js", "tests/run.js"].map((f) => {
  try {
    execFileSync(process.execPath, ["--check", path.join(ROOT, f)], { stdio: "pipe" });
    return null;
  } catch (e) {
    return `${f}: ${String(e.stderr || e.message).split("\n").find((l) => l.trim()) || "syntax error"}`;
  }
}));

// ---------------------------------------------------------------------------------------------------------------
console.log("\nBông Trốn Tìm");
check("1,500 puzzles, scoring, dash, pause and timeout at 60/120 Hz", (() => {
  try {
    require("./hide.js");
    return [];
  } catch (err) {
    return [err.stack];
  }
})());

console.log("\nOffline cache / versions");
const sw = read("sw.js");
const html = read("index.html");
const manifest = JSON.parse(read("manifest.json"));
const version = (sw.match(/const ASSET_VERSION = "(\d+)"/) || [])[1];
check("sw.js declares ASSET_VERSION", version ? null : "ASSET_VERSION not found");
const htmlVersions = [...html.matchAll(/\?v=(\d+)/g)].map((m) => m[1]);
check(`every ?v= in index.html equals ASSET_VERSION (${version})`,
  htmlVersions.filter((v) => v !== version).map((v) => `found ?v=${v}`).concat(htmlVersions.length ? [] : ["no ?v= found"]));
const coreBlock = sw.slice(sw.indexOf("const CORE_ASSETS"), sw.indexOf("];", sw.indexOf("const CORE_ASSETS")));
const coreFiles = [...coreBlock.matchAll(/["`]\.\/([^"`$?]*)(?:\$\{q\})?["`]/g)].map((m) => m[1]).filter(Boolean);
const htmlAssets = [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"?]+)\?v=/g)].map((m) => m[1]);
check("every versioned script/style in index.html is precached", htmlAssets.filter((f) => !coreFiles.includes(f)));
check("every precached file exists", coreFiles.filter((f) => !exists(f)));
check("every manifest icon exists and is precached",
  manifest.icons.flatMap((ic) => [!exists(ic.src) && `${ic.src} missing`, !coreFiles.includes(ic.src) && `${ic.src} not in CORE_ASSETS`]));
const viewport = (html.match(/<meta name="viewport" content="([^"]*)"/) || [])[1] || "";
const css = read("css/style.css");
check("page can be pinch-zoomed, game canvases cannot", [
  !viewport && "viewport meta not found",
  /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?/.test(viewport) && `viewport blocks zoom: ${viewport}`,
  !/\.minigame-canvas-wrap\s*\{[^}]*touch-action:\s*none/.test(css) && ".minigame-canvas-wrap lost touch-action: none",
  !/html\s*\{[^}]*touch-action:\s*manipulation/.test(css) && "html lost touch-action: manipulation (double-tap zoom on buttons)"]);
{
  const rule = (sel) => (css.match(new RegExp(`(?:^|\\n)${sel.replace(/[.]/g, "\\.")}\\s*\\{([^}]*)\\}`)) || [])[1] || "";
  const hint = rule(".room-hint");
  const hintText = ((html.match(/id="roomHint">([\s\S]*?)<\/div>/) || [])[1] || "").trim();
  check("narrow-phone layout: room hint, mood strip, study pills stay inside their box", [
    !hint && ".room-hint rule not found",
    /white-space:\s*nowrap/.test(hint) && ".room-hint is nowrap again (overflowed the room frame on phones)",
    !/max-width:/.test(hint) && ".room-hint has no max-width",
    [...hintText].length > 48 && `room hint is ${[...hintText].length} chars; keep it ≤ 48 so it fits one line at 320 px and clears the plant pot`,
    !/grid-template-columns:\s*repeat\(14,\s*minmax\(0,\s*1fr\)\)/.test(rule(".mood-strip")) &&
      ".mood-strip must use repeat(14, minmax(0, 1fr)) (today's cell was pushed off-screen at 320 px)",
    !/min-width:\s*0/.test(rule(".lang-pill-btn")) && ".lang-pill-btn needs min-width: 0",
    /white-space:\s*nowrap/.test(rule(".fc-counter")) ? null : ".fc-counter must be nowrap (🧩 0/5 broke onto two lines)"]);
}
check("small text stays readable: 12 px or more, and never in the pixel font", (() => {
  const css = read("css/style.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [], tiny = [".unread-dot", ".xp-text"]; // a number inside a dot or a bar
  for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const s = sel.trim(), px = Number((body.match(/font-size:\s*([\d.]+)px/) || [])[1]);
    if (px < 12 && !tiny.includes(s)) out.push(`${s}: ${px} px`);
    if (px < 13 && /var\(--font-pixel\)/.test(body)) out.push(`${s}: ${px} px in the pixel font (no Vietnamese accents, 2 and 8 look alike)`);
  }
  return out;
})());

check("short phones: the game picture shrinks so the arrows and the two answers under it stay in view", (() => {
  const rule = (sel) => (css.match(new RegExp(`(?:^|\\n)${sel.replace(/[.]/g, "\\.")}\\s*\\{([^}]*)\\}`)) || [])[1] || "";
  const out = [];
  if (!/min-height:\s*0/.test(rule(".arcade-stage"))) out.push(".arcade-stage needs min-height: 0 (else nothing in it can shrink)");
  if (!/flex:\s*0 1 auto/.test(rule(".minigame-canvas-wrap")) || !/min-height:\s*\d+px/.test(rule(".minigame-canvas-wrap"))) out.push(".minigame-canvas-wrap must be the part that shrinks, down to a floor");
  if (!/height:\s*100%/.test(rule("#miniGameCanvas")) || !/width:\s*auto/.test(rule("#miniGameCanvas"))) out.push("#miniGameCanvas must follow the frame's height and keep its shape");
  // vh ignores the address bar of a phone browser: a window limited by vh alone runs off the visible screen
  [".modal-card", ".modal-chinese"].forEach((s) => { if (!/height:\s*min\(\d+vh,\s*100%[,)]/.test(rule(s))) out.push(`${s}: max-height must also stay within the visible screen (100%)`); });
  const box = html.slice(html.indexOf('id="nonlaControls"'), html.indexOf('id="mgTouchHint"'));
  if (!(box.indexOf('id="nonlaQuietChoices"') < box.indexOf('id="nonlaHeardBox"') && box.indexOf('id="nonlaQuietChoices"') < box.indexOf('id="nonlaMicStatus"'))) out.push("Nón Lá: the two answers must come first under the picture");
  return out;
})());
check("menu: five places, every tab has its panel and its renderer, no window is orphaned, nothing covers the room", (() => {
  const app = read("js/app.js");
  const scripts = fs.readdirSync(path.join(ROOT, "js")).map((f) => read("js/" + f)).join("\n");
  const out = [];
  const nav = html.slice(html.indexOf('class="bottom-nav'), html.indexOf("</nav>"));
  const places = (nav.match(/class="nav-btn"/g) || []).length;
  if (places !== 5) out.push(`the menu has ${places} places, want 5`);
  const table = app.slice(app.indexOf("const PANELS = {"), app.indexOf("};", app.indexOf("const PANELS = {")));
  const drawn = [...table.matchAll(/^ {4}(panel\w+):/gm)].map((m) => m[1]);
  const panels = [...html.matchAll(/class="tab-panel[^"]*" role="tabpanel" id="(\w+)"/g)].map((m) => m[1]);
  const buttons = [...html.matchAll(/class="tab-btn"[^>]*data-panel="(\w+)"/g)].map((m) => m[1]);
  if (!panels.length) out.push("no .tab-panel found");
  panels.filter((p) => !drawn.includes(p)).forEach((p) => out.push(`${p} has no renderer in PANELS`));
  panels.filter((p) => !buttons.includes(p)).forEach((p) => out.push(`${p} has no tab button`));
  [...drawn, ...buttons].filter((p) => !panels.includes(p)).forEach((p) => out.push(`${p} does not exist in index.html`));
  // every window is opened by something: by its id, or through one of its panels
  html.split(/(?=<div class="modal-backdrop)/).slice(1).forEach((win) => {
    const id = (win.match(/id="(modal\w+)"/) || [])[1];
    const own = [...win.matchAll(/id="(panel\w+)"/g)].map((m) => m[1]);
    const opened = new RegExp(`open(App)?Modal\\("${id}"\\)|getElementById\\("${id}"\\)[^;]*classList\\.remove\\("hidden"\\)`).test(scripts) || own.some((p) => scripts.includes(`"${p}"`));
    if (!opened) out.push(`nothing opens #${id}`);
    if (!win.includes(`data-close="${id}"`) && !win.includes('id="btnCloseMiniGame"')) out.push(`#${id} has no ✕`);
  });
  const room = html.slice(html.indexOf('class="room-frame'), html.indexOf("</main>")).split("<section")[0];
  if (/<button/.test(room)) out.push("a button lies on the room picture (it covers what can be tapped there)");
  if (!/position:\s*sticky/.test((css.match(/\n\.bottom-nav\s*\{([^}]*)\}/) || [])[1] || "")) out.push("the menu must stay at the bottom of the screen (position: sticky)");
  if (/(?:^|\n)(?:html, )?body\s*\{[^}]*overflow-x/.test(css)) out.push("overflow-x on body stops the menu from sticking (keep it on html)");
  if (!/roomHint"\)\.classList\.toggle\("hidden", \(state\.visitDays \|\| 0\) > \d/.test(app)) out.push("the room hint must go away after the first visit days");
  return out;
})());
check("font cache survives activate", /k !== FONT_CACHE/.test(sw) ? null : "activate deletes FONT_CACHE");

// ---------------------------------------------------------------------------------------------------------------
console.log("\nAudio");
const audio = read("js/audio.js");
const noteTable = extractLiteral(audio, "const N =");
const usedNotes = [...new Set([...audio.matchAll(/\bN\.([A-G]\d)\b/g)].map((m) => m[1]))];
check("every N.<note> used in a tune is defined", usedNotes.filter((n) => !(n in noteTable)).map((n) => `N.${n} is undefined (silent)`));

// ---------------------------------------------------------------------------------------------------------------
console.log("\nNón Lá voice matching");
check("voice mode needs the words in the right order (extra words allowed)", (() => {
  const src = read("js/game_nonla.js");
  const a = src.indexOf("function normalizeVN");
  const b = src.indexOf("const usedTargets");
  const c = src.indexOf("function matchesTarget");
  const d = src.indexOf("function handleSpeechResults");
  if (a < 0 || b < 0 || c < 0 || d < 0) return ["could not locate the matching functions"];
  const match = new Function(`${src.slice(a, b)}\n${src.slice(c, d)}\nreturn matchesTarget;`)();
  const cases = [
    [["lại cứ chìm sâu"], "lại cứ chìm sâu", true],
    [["ừm lại cứ chìm sâu nha"], "lại cứ chìm sâu", true],   // extra words around
    [["lại chìm cứ sâu"], "lại cứ chìm sâu", false],          // same words, wrong order
    [["sâu chìm cứ lại"], "lại cứ chìm sâu", false],
    [["nại cứ chìm sâu"], "lại cứ chìm sâu", false],          // L↔N confusion must still fail
    [["Nhớ lắm"], "nhớ lắm", true]
  ];
  return cases.filter(([heard, target, want]) => match(heard, target) !== want).map(([h, t, w]) => `heard "${h}" vs "${t}" should be ${w}`);
})());

console.log("\nNón Lá L-N questions");
const challenges = extractLiteral(read("js/game_nonla.js"), "const CHALLENGES =");
const lnFold = (s) => s.toLowerCase().normalize("NFC").replace(/l/g, "n");
check("each question has exactly one ___", challenges.filter((c) => (c.blank.match(/___/g) || []).length !== 1).map((c) => c.target));
check("right and wrong differ", challenges.filter((c) => c.right.toLowerCase() === c.wrong.toLowerCase()).map((c) => c.target));
check("wrong answer is an L↔N swap of the right one",
  challenges.filter((c) => lnFold(c.right) !== lnFold(c.wrong)).map((c) => `${c.target}: ${c.right} / ${c.wrong}`));
check("right answer contains an L or N", challenges.filter((c) => !/[ln]/i.test(c.right)).map((c) => `${c.target}: ${c.right}`));
check("voice target and ngọng version differ", challenges.filter((c) => c.target === c.ngong).map((c) => c.target));
check("tiers are 1–3", challenges.filter((c) => ![1, 2, 3].includes(c.tier)).map((c) => `${c.target}: ${c.tier}`));
const targets = challenges.map((c) => c.target);
check("targets are unique", targets.filter((t, i) => targets.indexOf(t) !== i));
check("filled sentence has no doubled word (e.g. 'lịm lịm')", challenges.map((c) => {
  const words = c.blank.replace("___", c.right).toLowerCase().split(/\s+/);
  const legit = c.target.toLowerCase().split(/\s+/);
  for (let i = 1; i < words.length; i++) {
    if (words[i] === words[i - 1] && !(legit.includes(words[i]) && c.target.toLowerCase().includes(`${words[i]} ${words[i]}`))) {
      return `${c.target}: "${words[i - 1]} ${words[i]}"`;
    }
  }
  return null;
}));

// ---------------------------------------------------------------------------------------------------------------
console.log("\nVocabulary");
const hsk = extractLiteral(read("js/chinese.js"), "const HSK_DATA =");
const hskAll = Object.entries(hsk).flatMap(([lvl, list]) => list.map((w) => ({ ...w, lvl })));
check("HSK entries have hanzi/pinyin/meaning", hskAll.filter((w) => !w.hanzi || !w.pinyin || !w.meaning).map((w) => `${w.lvl}: ${w.hanzi}`));
const hanziLevels = {};
hskAll.filter((w) => w.lvl !== "love").forEach((w) => (hanziLevels[w.hanzi] = hanziLevels[w.hanzi] || []).push(w.lvl));
check("each HSK word appears in one level only",
  Object.entries(hanziLevels).filter(([, l]) => l.length > 1).map(([h, l]) => `${h} (${l.join(", ")})`));
check("HSK examples contain their word", hskAll.filter((w) => w.example && !w.example.includes(w.hanzi)).map((w) => `${w.lvl}: ${w.hanzi} → ${w.example}`));
const hskMeanings = {};
hskAll.filter((w) => w.lvl !== "love").forEach((w) => {
  const k = `${w.lvl}|${w.meaning.trim().toLowerCase()}`;
  hskMeanings[k] = (hskMeanings[k] || 0) + 1;
});
check("no two HSK words in a level share a meaning (quiz ambiguity)", Object.entries(hskMeanings).filter(([, n]) => n > 1).map(([k]) => k));
check("each HSK level has at least 100 words (the 5-words-a-day rotation)",
  Object.entries(hsk).filter(([lvl, list]) => lvl !== "love" && list.length < 100).map(([lvl, list]) => `${lvl}: ${list.length}`));
// The name "Ngọc" may appear inside a Chinese sentence; any other Vietnamese text means a broken example.
check("HSK examples are Chinese (no Vietnamese text besides the name Ngọc)",
  hskAll.filter((w) => w.example && /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(w.example.replace(/Ngọc/g, "")))
    .map((w) => `${w.lvl}: ${w.hanzi}`));

const english = extractLiteral(read("js/english.js"), "const ENGLISH_DATA =");
// Word levels only (b1/b2/c1); other keys such as "love" hold quotes, not vocabulary.
const enAll = Object.entries(english)
  .filter(([, list]) => Array.isArray(list) && list.length && typeof list[0] === "object" && "word" in list[0])
  .flatMap(([lvl, list]) => list.map((w) => ({ ...w, lvl })));
check("English entries have word/ipa/type/meaning", enAll.filter((w) => !w.word || !w.ipa || !w.type || !w.meaning).map((w) => `${w.lvl}: ${w.word}`));
const enWords = enAll.map((w) => w.word.toLowerCase());
check("each English word appears once", enWords.filter((w, i) => enWords.indexOf(w) !== i));
check("each English level has at least 100 words (the 5-words-a-day rotation)",
  ["b1", "b2", "c1"].filter((lvl) => (english[lvl] || []).length < 100).map((lvl) => `${lvl}: ${(english[lvl] || []).length}`));
// allow inflections: "cherish" matches "cherished", "ephemeral" matches "ephemerality"
const stem = (w) => w.toLowerCase().replace(/(e|y|ies|es|s|ed|ing)$/, "").slice(0, Math.max(4, w.length - 3));
check("English examples contain their word (or an inflection)",
  enAll.filter((w) => w.example && !w.example.toLowerCase().includes(stem(w.word))).map((w) => `${w.lvl}: ${w.word} → ${w.example}`));
check("IPA is wrapped in slashes", enAll.filter((w) => !/^\/.+\/$/.test(w.ipa)).map((w) => `${w.lvl}: ${w.word} ${w.ipa}`));
const enMeanings = {};
enAll.forEach((w) => (enMeanings[`${w.lvl}|${w.meaning.trim().toLowerCase()}`] = (enMeanings[`${w.lvl}|${w.meaning.trim().toLowerCase()}`] || 0) + 1));
check("no two English words in a level share a meaning (quiz ambiguity)",
  Object.entries(enMeanings).filter(([, n]) => n > 1).map(([k]) => k));

// ---------------------------------------------------------------------------------------------------------------
console.log("\nGame data ↔ code");
const dataSrc = read("js/data.js");
const data = (() => {
  const win = {};
  // data.js only assigns window.GAME_DATA
  // eslint-disable-next-line no-new-func
  Function("window", dataSrc)(win);
  return win.GAME_DATA;
})();
const app = read("js/app.js");
const checksBlock = app.slice(app.indexOf("const checks = {"), app.indexOf("};", app.indexOf("const checks = {")));
const checkKeys = [...checksBlock.matchAll(/^\s*(\w+):/gm)].map((m) => m[1]);
check("every achievement has an unlock check in app.js", data.achievements.filter((a) => !checkKeys.includes(a.id)).map((a) => a.id));
check("every unlock check has an achievement", checkKeys.filter((k) => !data.achievements.some((a) => a.id === k)));
const room = read("js/room.js");
const sprites = read("js/sprites.js");
check("every decor item is drawn in the room", data.decorItems.filter((d) => !room.includes(`placed.includes("${d.id}")`)).map((d) => d.id));
check("every decor item has a sprite", data.decorItems.filter((d) => !sprites.includes(`"${d.id}"`)).map((d) => d.id));
const ids = (list) => list.map((x) => x.id).filter((id, i, a) => a.indexOf(id) !== i);
check("ids are unique (letters, decor, foods, achievements)",
  [...ids(data.secretLetters), ...ids(data.decorItems), ...ids(data.foods), ...ids(data.achievements)]);
check("Ngọc is drawn in the room and has tap dialogue",
  [!/function drawNgoc\(/.test(sprites) && "sprites.js lacks drawNgoc", !room.includes("PixelSprites.drawNgoc(") && "room.js never draws Ngọc",
   !(Array.isArray(data.ngocCompliments) && data.ngocCompliments.length) && "GAME_DATA.ngocCompliments missing/empty"]);
check("hug uses the combined face-to-face sprite",
  [!/function drawHugCouple\(/.test(sprites) && "sprites.js lacks drawHugCouple", !room.includes("PixelSprites.drawHugCouple(") && "room.js never draws the hug sprite",
   !/drawHugCouple\([^)]*flip/.test(sprites) && "drawHugCouple lost its flip (left-side) variant", /ctx\.scale\(-1, ?1\)/.test(room) && "room.js mirrors the hug with ctx.scale again"]);
check("Ngọc reacts to the room: pets Bông, watches the rain, gets sleepy at night",
  [!/mode === "toBong"/.test(room) && "room.js lacks the pet-Bông behaviour", !/mode === "watch"/.test(room) && "room.js lacks the rain-watching behaviour",
   !/"sleepy"/.test(room) && "room.js never sets Ngọc's sleepy state", !/state === "sleepy"/.test(sprites) && "drawNgoc lacks the sleepy pose",
   !/kind === "z"/.test(room) && "room.js cannot draw the sleep particle"]);
check("pronunciation fallback tells the player when it cannot play (offline / error)",
  ["js/chinese.js", "js/english.js"].flatMap((f) => {
    const s = read(f);
    const fb = s.slice(s.indexOf("function playStreamFallback"), s.indexOf("const safetyTimer"));
    return [!/function notifySpeechUnavailable/.test(s) && `${f} lacks notifySpeechUnavailable`,
      !/navigator\.onLine === false/.test(fb) && `${f}: fallback does not check navigator.onLine`,
      !/onerror = fail/.test(fb) && `${f}: audio error is silent`, !/catch\(fail\)/.test(fb) && `${f}: play() rejection is silent`];
  }));
check("study quizzes bring wrong / due words back first (max 3 of 5)", ["js/chinese.js", "js/english.js"].flatMap((f) => {
  const src = read(f);
  const isZh = f.includes("chinese");
  const key = isZh ? "hanzi" : "word";
  let pick;
  try {
    pick = new Function("getSRSMap", "shuffleArray",
      `${extractFunction(src, "isWeakSRS")}
${extractFunction(src, "pickQuizTargets")}
return pickQuizTargets;`);
  } catch (e) {
    return [`${f}: cannot load isWeakSRS/pickQuizTargets (${e.message})`];
  }
  const list = Array.from({ length: 12 }, (_, i) => ({ [key]: `w${i}` }));
  const day = 86400000;
  const now = Date.now();
  const wrong = isZh ? { repetition: 0, mistakes: 1, dueDate: now + day } : { reps: 0, due: now + day, mistakes: 1 };
  const learned = isZh ? { repetition: 3, mistakes: 0, dueDate: now + 7 * day } : { reps: 3, due: now + 7 * day };
  const due = isZh ? { repetition: 2, mistakes: 0, dueDate: now - 1000 } : { reps: 2, due: now - 1000 };
  const srs = { w0: wrong, w1: wrong, w2: due, w3: wrong, w4: learned, w5: learned };
  const out = pick(() => srs, (a) => [...a])(list, 5);
  const problems = [];
  if (out.length !== 5) problems.push(`${f}: picked ${out.length} targets, want 5`);
  const reviews = out.filter((o) => o.review).map((o) => o.word[key]);
  if (reviews.length !== 3) problems.push(`${f}: ${reviews.length} review words, want 3`);
  if (reviews.some((w) => !["w0", "w1", "w2", "w3"].includes(w))) problems.push(`${f}: a review word is not wrong/due (${reviews})`);
  const allWords = out.map((o) => o.word[key]);
  if (new Set(allWords).size !== allWords.length) problems.push(`${f}: duplicate quiz target`);
  if (pick(() => ({}), (a) => [...a])(list.slice(0, 3), 5).length !== 3) problems.push(`${f}: short list should give all its words`);
  if (!/pickQuizTargets\((list|eligible|list\.filter\(quizEligible\(quizMode\)\)), 5\)/.test(extractFunction(src, "startQuiz"))) problems.push(`${f}: startQuiz does not use pickQuizTargets`);
  return problems;
}));
check("room decor does not overlap fixed furniture", (() => {
  // Bounding boxes of the fixed furniture drawn in room.js (bed frame, candy jar) vs decor anchors in sprites.js
  const num = (re) => { const m = sprites.match(re); return m ? [Number(m[1]), Number(m[2])] : null; };
  const lamp = num(/const lx = (\d+), ly = (\d+);/);
  const tree = num(/const cx = (\d+), cy = (\d+);/);
  const out = [];
  if (!lamp || !tree) return ["could not find the lamp / cat tree anchors"];
  // lamp body x lx+1..lx+9; candy jar glass x 196..215, y 95..115
  if (lamp[0] + 9 > 196 && lamp[0] + 1 < 216 && lamp[1] + 13 > 95 && lamp[1] < 116) out.push(`moon lamp at ${lamp} sits inside the candy jar`);
  // cat tree x cx-2..cx+17; bed frame x 8..63, y 114..145
  if (tree[0] - 2 <= 63 && tree[1] + 3 <= 145) out.push(`cat tree at ${tree} overlaps the bed`);
  if (!/drawDecor\(ctx, id, frame, placed/.test(sprites)) out.push("drawDecor lost its placed argument");
  if (!/drawDecor\(ctx, "couple_mugs", frame, placed\)/.test(room)) out.push("room.js does not pass placed to drawDecor");
  return out;
})());
check("Ngọc dances to the vinyl and reads by the bookshelf",
  [!/mode === "dance"/.test(room) && "room.js lacks the dance behaviour", !/ngoc\.mode = "dance"/.test(room.slice(room.indexOf("function triggerVinylSpin"))) && "tapping the vinyl doesn't start the dance",
   !/mode === "read"/.test(room) && "room.js lacks the reading behaviour", !/includes\("bookshelf"\)/.test(room) && "reading isn't tied to the bookshelf",
   !/state === "dance"/.test(sprites) && "drawNgoc lacks the dance pose", !/state === "read"/.test(sprites) && "drawNgoc lacks the reading pose"]);
check("milestones: every 100th day together and the 11th of each month (not 11/02), shared by the HUD and the room", (() => {
  const win = { GAME_DATA: { anniversary: data.anniversary } };
  // eslint-disable-next-line no-new-func
  Function("window", read("js/lunar.js"))(win);
  const sd = win.SpecialDays;
  const at = (d, h = 12) => new Date(`${d}T${String(h).padStart(2, "0")}:00:00`);
  const out = [];
  if (data.anniversary !== "2026-02-11") out.push(`the expected dates assume the anniversary 2026-02-11, not ${data.anniversary}`);
  const days = { "2026-02-11": 1, "2026-05-21": 100, "2026-12-07": 300, "2027-02-11": 366 };
  Object.entries(days).forEach(([d, n]) => { [0, 23].forEach((h) => { if (sd.daysTogether(at(d, h)) !== n) out.push(`daysTogether(${d} ${h}h) = ${sd.daysTogether(at(d, h))}, want ${n}`); }); });
  const want = { "2026-05-21": "days:100", "2026-08-29": "days:200", "2026-12-07": "days:300", "2026-12-08": null, "2026-12-11": "month:10",
    "2026-03-11": "month:1", "2027-01-11": "month:11", "2027-02-11": null, "2027-03-11": "month:13", "2026-02-11": null, "2026-02-12": null, "2028-11-05": null, "2028-11-06": "days:1000" };
  Object.entries(want).forEach(([d, w]) => {
    const ms = sd.milestone(at(d));
    const got = ms ? `${ms.kind}:${ms.n}` : null;
    if (got !== w) out.push(`milestone(${d}) = ${got}, want ${w}`);
    if (ms && ms.key !== `${ms.kind === "days" ? "d" : "m"}${ms.n}`) out.push(`milestone(${d}).key = ${ms.key}`);
  });
  // one calendar: the HUD counts days with it, the room asks it, the greeting is once per milestone and pays nothing
  if (!/SpecialDays\.daysTogether\(\)/.test(extractFunction(app, "getDaysTogether"))) out.push("app.js counts the days together on its own");
  if (!/SpecialDays\.milestone/.test(extractFunction(room, "getMilestone"))) out.push("room.js does not ask SpecialDays.milestone");
  const greet = extractFunction(app, "checkMilestone");
  if (!/milestoneGreeted === ms\.key/.test(greet) || !/state\.milestoneGreeted = ms\.key/.test(greet)) out.push("the milestone greeting is not once per milestone");
  if (/addRewards|candy/.test(greet)) out.push("the milestone greeting pays");
  if (!/milestoneGreeted: ""/.test(app)) out.push("milestoneGreeted is not in DEFAULT_STATE");
  const sl = data.secretLines || {};
  ["days", "month"].forEach((k) => {
    if (!sl.banner || !/\{n\}/.test(sl.banner[k] || "")) out.push(`secretLines.banner.${k} missing or without {n}`);
    if (!sl.greet || !(sl.greet[k] || []).length) out.push(`secretLines.greet.${k} missing`);
  });
  ["milestone", "monthTap", "selfie", "candle"].forEach((k) => { if (!(sl[k] || []).length) out.push(`secretLines.${k} missing`); });
  return out;
})());
check("special days: one shared calendar, right dates, data and decor for each", (() => {
  const win = {};
  // eslint-disable-next-line no-new-func
  Function("window", read("js/lunar.js"))(win);
  const get = (d) => win.SpecialDays.getActive(new Date(`${d}T12:00:00`));
  const want = { "2026-02-11": "anniversary", "2026-02-14": "valentine", "2026-02-17": "tet", "2026-03-08": "women83",
    "2026-10-20": "women2010", "2026-09-25": "trungthu", "2027-09-15": "trungthu", "2026-09-24": null, "2026-12-24": "noel",
    "2026-04-15": "ngoc", "2026-06-01": "khanh", "2026-11-24": null };
  const out = Object.entries(want).filter(([d, k]) => get(d) !== k).map(([d, k]) => `${d}: got ${get(d)}, want ${k}`);
  const keys = [...new Set(Object.values(want).filter(Boolean))];
  keys.forEach((k) => {
    const ev = data.specialDays[k];
    if (!ev) return out.push(`GAME_DATA.specialDays.${k} missing`);
    ["banner", "speech", "speaker", "giftLabel"].forEach((f) => { if (!ev[f]) out.push(`specialDays.${k}.${f} missing`); });
    if (!(ev.giftCandy > 0)) out.push(`specialDays.${k}.giftCandy missing`);
    if (!room.includes(`specialDay === "${k}"`)) out.push(`room.js draws nothing for ${k}`);
  });
  [["js/app.js", app], ["js/room.js", room]].forEach(([f, s]) => {
    const fn = extractFunction(s, "getActiveSpecialDay");
    if (!/SpecialDays\.getActive\(\)/.test(fn) || /getMonth/.test(fn)) out.push(`${f} keeps its own copy of the special-day rules`);
  });
  return out;
})());
check("moon: real phase from the lunar calendar, shaded sprite lit on the right side", (() => {
  const out = [];
  const win = {};
  // eslint-disable-next-line no-new-func
  Function("window", read("js/lunar.js"))(win);
  const A = win.Amlich;
  if (typeof A.moonAge !== "function") return ["Amlich.moonAge is missing"];
  const at = (iso) => A.moonAge(new Date(iso));
  const near = (iso, want, tol) => {
    const p = at(iso).phase;
    const d = Math.min(Math.abs(p - want), 1 - Math.abs(p - want));
    if (!(d <= tol)) out.push(`${iso}: phase ${p.toFixed(3)}, want ${want} ± ${tol}`);
  };
  near("2026-12-24T01:28:00Z", 0.5, 0.03); // full moon
  near("2026-12-16T12:00:00Z", 0.25, 0.04); // about a week after the new moon of 9/12: first quarter
  near("2026-12-31T12:00:00Z", 0.75, 0.04); // about a week after the full moon: last quarter
  near("2026-02-17T14:00:00Z", 0, 0.03); // the new moon of Tết 2026 (an annular eclipse)
  if (!(at("2026-09-25T13:00:00Z").lit > 0.95)) out.push("Trung thu 2026 evening is not (nearly) full");
  for (let d = 0; d < 60; d++) {
    const m = at(new Date(Date.UTC(2026, 0, 1 + d, 12)).toISOString());
    if (!(m.phase >= 0 && m.phase < 1) || !(m.age >= 0 && m.age < 30)) { out.push(`day ${d}: age ${m.age}, phase ${m.phase}`); break; }
  }
  // the sprite, drawn into a recording canvas: opaque cells are the lit moon, rgba cells halo / earthshine
  const sb = { window: {} };
  sb.window = sb;
  // eslint-disable-next-line no-new-func
  Function("window", read("js/sprites.js"))(sb);
  const draw = (phase, r = 6) => {
    const cells = new Map();
    const ctx = { fillStyle: "", fillRect(x, y, w, h) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) cells.set(`${x + i},${y + j}`, this.fillStyle); } };
    sb.PixelSprites.drawMoon(ctx, 50, 50, r, phase);
    return cells;
  };
  const litSide = (cells) => {
    let left = 0, right = 0, n = 0;
    cells.forEach((col, k) => {
      if (!col.startsWith("#")) return;
      n++;
      const x = Number(k.split(",")[0]);
      if (x < 50) left++;
      if (x > 50) right++;
    });
    return { left, right, n };
  };
  const q1 = litSide(draw(0.25)), full = litSide(draw(0.5)), q3 = litSide(draw(0.75)), thin = litSide(draw(0.01));
  if (!(q1.right > q1.left * 3)) out.push(`first quarter is not lit on the right (${q1.left} left, ${q1.right} right)`);
  if (!(q3.left > q3.right * 3)) out.push(`last quarter is not lit on the left (${q3.left} left, ${q3.right} right)`);
  if (!(full.n > q1.n && q1.n > thin.n)) out.push(`lit cells do not grow with the phase (${thin.n} < ${q1.n} < ${full.n})`);
  if (!(thin.n >= 4)) out.push(`near new moon only ${thin.n} lit cells: the thin rim is gone`);
  const fullCols = new Set([...draw(0.5).values()].filter((c) => c.startsWith("#")));
  if (fullCols.size < 3) out.push("the full moon has no seas (one flat colour)");
  [0.1, 0.5, 0.9].forEach((ph) => {
    const a = draw(ph), b = draw(ph);
    if (a.size !== b.size || [...a].some(([k, v]) => b.get(k) !== v)) out.push(`drawMoon(${ph}) is not the same twice`);
    a.forEach((_, k) => { const [x, y] = k.split(",").map(Number); if (Math.abs(x - 50) > 10 || Math.abs(y - 50) > 10) out.push(`drawMoon(${ph}) paints ${k}, outside r + halo`); });
  });
  if (/Math\.random/.test(extractFunction(sprites, "moonRuns"))) out.push("the moon uses Math.random");
  if (!/PixelSprites\.drawMoon\(ctx, [^)]*moonPhaseNow\(\)\)/.test(room)) out.push("the room window does not draw tonight's moon");
  if (!/Amlich\.moonAge\(new Date\(\)\)\.phase/.test(extractFunction(room, "moonPhaseNow"))) out.push("moonPhaseNow does not use the lunar calendar");
  return [...new Set(out)];
})());
check("meeting countdown: day maths, wall calendar, no candy door", (() => {
  const win = {};
  // eslint-disable-next-line no-new-func
  Function("window", read("js/lunar.js"))(win);
  const sd = win.SpecialDays;
  const now = new Date(2026, 10, 24, 23, 30); // late evening, local time
  const cases = [["2026-11-24", 0], ["2026-11-25", 1], ["2026-12-06", 12], ["2027-11-24", 365], ["2026-11-23", null],
    ["", null], ["24/11/2026", null]];
  const out = cases.filter(([d, want]) => sd.daysUntil(d, now) !== want).map(([d, want]) => `daysUntil(${d}) = ${sd.daysUntil(d, now)}, want ${want}`);
  if (sd.localDateKey(new Date(2026, 0, 5, 1, 0)) !== "2026-01-05") out.push("localDateKey is not the local day");
  if (!/function drawWallCalendar\(/.test(room)) out.push("room.js lacks the wall calendar");
  if (!/onInteractFn\("calendar"\)/.test(room) || !/who === "calendar"/.test(app)) out.push("tapping the calendar does nothing");
  if (/addRewards/.test(extractFunction(app, "checkMeetDay"))) out.push("meeting day pays candy (player-set date = farmable)");
  ["far", "soon", "tomorrow", "today"].forEach((k) => { if (!(data.meetLines && data.meetLines[k] && data.meetLines[k].length)) out.push(`meetLines.${k} empty`); });
  return out;
})());
check("daily question + mood log: data, saved state, safe text, one reward a day", (() => {
  const out = [];
  const qs = data.dailyQuestions || [];
  if (qs.length < 80) out.push(`only ${qs.length} daily questions (want ≥ 80: one a day, repeats after that many days)`);
  Object.entries(data.moodJars || {}).forEach(([k, j]) => {
    const notes = (j && j.notes) || [];
    if (notes.length < 10) out.push(`mood jar ${k} has ${notes.length} notes, want ≥ 10`);
    notes.filter((n, i) => notes.indexOf(n) !== i).forEach((n) => out.push(`duplicate note in ${k}: ${n}`));
  });
  // saved answers store the question index: only append to dailyQuestions, never reorder (old answers would show the wrong question)
  if (qs[0] !== "Hôm nay điều gì làm em cười nhiều nhất?" || qs[39] !== "Hôm nay em cho ngày của mình mấy điểm trên 10?")
    out.push("the first 40 daily questions moved; saved answers point at them by index, so only append new ones");
  qs.filter((q, i) => qs.indexOf(q) !== i).forEach((q) => out.push(`duplicate question: ${q}`));
  if (!(data.dailyQuestionReplies || []).length) out.push("dailyQuestionReplies empty");
  const nested = app.match(/const NESTED_KEYS = \[([^\]]*)\]/);
  ["dailyAnswers", "moodLog"].forEach((k) => {
    if (!nested || !nested[1].includes(`"${k}"`)) out.push(`${k} not in NESTED_KEYS (reset / restore would break it)`);
  });
  ["renderDailyQuestion", "renderMoodStrip"].forEach((fn) => {
    if (/innerHTML/.test(extractFunction(app, fn))) out.push(`${fn} uses innerHTML for saved text`);
  });
  const save = extractFunction(app, "saveDailyAnswer");
  if (!/const first = !state\.dailyAnswers\[key\]/.test(save) || !/if \(first\) \{\s*addRewards/.test(save)) out.push("saveDailyAnswer must pay only the first answer of the day");
  if (!/state\.moodLog\[/.test(extractFunction(app, "drawNoteFromJar"))) out.push("opening a mood jar does not log the mood");
  if (/showSpeech/.test(save)) out.push("saveDailyAnswer replies in the room bubble, which the modal hides");
  const share = extractFunction(app, "shareDailyAnswer");
  if (!/dailyQSharePanel"\)\.classList\.remove\("hidden"\)/.test(share)) out.push("Gửi cho anh must always show the message box (it looked dead when the share sheet did not open)");
  return out;
})());
check("window scene follows the real clock only (owner removed the manual picker)",
  [/timeOverride/.test(room) && "room.js still reads timeOverride", /id="timeModes"/.test(read("index.html")) && "index.html still has the time picker",
   !/getHours\(\)/.test(extractFunction(room, "getActiveTimeOfDay")) && "getActiveTimeOfDay no longer uses the clock"]);
check("economy: decor affordable in ~2–3 months, mini-game candy capped per day", (() => {
  const out = [];
  const prices = data.decorItems.map((d) => d.price);
  const total = prices.reduce((a, b) => a + b, 0);
  if (total < 4000 || total > 10000) out.push(`decor costs ${total} in total; at ~160–210 candy/day it should be 4,000–10,000 (≈ 1.5–2 months)`);
  prices.forEach((p, i) => { if (i && p < prices[i - 1]) out.push(`${data.decorItems[i].id} (${p}) is cheaper than the item before it`); });
  // Run the real handleArcadeGameOver + arcadeCandyLeft against stub state/DOM
  const el = () => {
    const node = { textContent: "", innerHTML: "", className: "", children: [], classList: { add() {}, remove() {} } };
    node.appendChild = (child) => { node.children.push(child); return child; };
    return node;
  };
  const els = {};
  const doc = { getElementById: (id) => (els[id] = els[id] || el()), createElement: () => el() };
  const st = { bestScore: 999, bestFlappy: 999, dailyInteractions: { arcadeCandy: 0, arcadeFirstRuns: [] }, dailyQuests: { gameDone: true } };
  let paid = 0;
  let run;
  try {
    run = new Function("document", "state", "addRewards",
      `const ARCADE_META = { catch: { bestKey: "bestScore" }, flappy: { bestKey: "bestFlappy" }, banhmi: { bestKey: "bestBanhMi" } };
${(app.match(/const ARCADE_MAX_CANDY = \d+;/) || [""])[0]} const ARCADE_MIN_SCORE_FOR_REWARD = 10;
${(app.match(/const ARCADE_DAILY_CANDY = \d+;/) || [""])[0]}
${(app.match(/const ARCADE_FIRST_RUN_BONUS = \d+;/) || [""])[0]}
${(app.match(/const BANHMI_MAX_CANDY = \d+;/) || [""])[0]}
${(app.match(/const BANHMI_DAILY_CANDY = \d+;/) || [""])[0]}
function syncDailyReset() {} function saveState() {} function updateTodayChip() {}
${extractFunction(app, "firstRunsToday")}
${extractFunction(app, "arcadeCandyLeft")}
${extractFunction(app, "banhMiCandyLeft")}
${extractFunction(app, "handleArcadeGameOver")}
return handleArcadeGameOver;`)(doc, st, (xp, c) => { paid += c; });
  } catch (e) {
    return [...out, `cannot load handleArcadeGameOver/arcadeCandyLeft (${e.message})`];
  }
  const num = (name) => Number((app.match(new RegExp(`const ${name} = (\\d+);`)) || [])[1]);
  const cap = num("ARCADE_DAILY_CANDY");
  const perRun = num("ARCADE_MAX_CANDY");
  const bonus = num("ARCADE_FIRST_RUN_BONUS");
  const quest = num("QUEST_CANDY");
  if (!(cap >= 80 && cap <= 180)) out.push(`ARCADE_DAILY_CANDY = ${cap}, keep it 80–180 (decor pacing)`);
  if (!(perRun >= 6 && perRun <= 16)) out.push(`ARCADE_MAX_CANDY = ${perRun}, keep it 6–16`);
  if (!(bonus >= 2 && bonus <= 8)) out.push(`ARCADE_FIRST_RUN_BONUS = ${bonus}, keep it 2–8`);
  if (!(quest >= 15 && quest <= 50)) out.push(`QUEST_CANDY = ${quest}, keep it 15–50`);
  // A tiny first run pays nothing and does not use up the first-run bonus
  run("catch", { score: 5, candies: 9 });
  if (paid !== 0) out.push(`a run under 10 points paid ${paid}`);
  // One run: per-run cap + first-run bonus; then 40 more runs stop at the daily cap; the bonus is not paid twice
  run("catch", { score: 100, candies: 99 });
  if (paid !== perRun + bonus) out.push(`first big run paid ${paid}, want ${perRun} + ${bonus} first-run bonus`);
  for (let i = 0; i < 40; i++) run("catch", { score: 100, candies: 99 });
  if (paid !== cap + bonus) out.push(`41 big runs of one game paid ${paid}, want the daily cap ${cap} + one bonus ${bonus}`);
  if (st.dailyInteractions.arcadeCandy !== cap) out.push(`dailyInteractions.arcadeCandy = ${st.dailyInteractions.arcadeCandy}, want ${cap}`);
  if (!/cap|đủ/.test(els.mgResultBox.innerHTML)) out.push("the result screen doesn't say the daily game candy is used up");
  // Another game's first run still pays its bonus even after the cap (separate door, max 6 × bonus a day)
  run("flappy", { score: 100, candies: 99 });
  if (paid !== cap + 2 * bonus) out.push(`a second game's first run after the cap paid ${paid - cap - bonus}, want ${bonus}`);
  if (!/Lần đầu/.test(els.mgResultBox.innerHTML)) out.push("the result screen doesn't mention the first-run bonus");
  // Quán Bánh Mì stats for its achievements: best orders in one run, Khánh orders summed over runs
  st.bestBanhMi = 0;
  run("banhmi", { score: 120, candies: 2, served: 12, khanhServed: 2 });
  run("banhmi", { score: 40, candies: 1, served: 5, khanhServed: 1 });
  if (st.bestBanhMiServed !== 12) out.push(`bestBanhMiServed = ${st.bestBanhMiServed} after runs of 12 and 5 orders, want 12`);
  if (st.banhMiKhanhServed !== 3) out.push(`banhMiKhanhServed = ${st.banhMiKhanhServed} after 2 + 1 Khánh orders, want 3`);
  // Quán Bánh Mì is its own candy door (owner, 2026-12-03): it pays after the arcade cap, never touches the arcade
  // counters or the first-run bonus, and stops at its own per-run and daily caps
  const bmRun = num("BANHMI_MAX_CANDY");
  const bmDay = num("BANHMI_DAILY_CANDY");
  const bmReg = num("BANHMI_REGULAR_CANDY");
  if (!(bmRun >= 12 && bmRun <= 28)) out.push(`BANHMI_MAX_CANDY = ${bmRun}, keep it 12–28`);
  if (!(bmDay >= 40 && bmDay <= 100)) out.push(`BANHMI_DAILY_CANDY = ${bmDay}, keep it 40–100`);
  if (!(bmReg >= 10 && bmReg <= 25)) out.push(`BANHMI_REGULAR_CANDY = ${bmReg}, keep it 10–25 (one-off per neighbour)`);
  const arcadeBefore = st.dailyInteractions.arcadeCandy;
  const firstRunsBefore = st.dailyInteractions.arcadeFirstRuns.length;
  st.bestBanhMi = 999;
  let before = paid;
  run("banhmi", { score: 300, candies: 99, served: 20, khanhServed: 0 });
  if (paid - before !== bmRun) out.push(`a big Bánh Mì run after the arcade cap paid ${paid - before}, want its own per-run cap ${bmRun}`);
  if (st.dailyInteractions.arcadeCandy !== arcadeBefore) out.push("a Bánh Mì run counted toward the arcade daily cap");
  if (st.dailyInteractions.arcadeFirstRuns.length !== firstRunsBefore || st.dailyInteractions.arcadeFirstRuns.includes("banhmi"))
    out.push("a Bánh Mì run used the arcade first-run bonus");
  for (let i = 0; i < 10; i++) run("banhmi", { score: 300, candies: 99, served: 20, khanhServed: 0 });
  // the two earlier Bánh Mì runs paid 2 + new best and 1 → they count toward the same daily cap
  if (st.dailyInteractions.banhMiCandy !== bmDay) out.push(`dailyInteractions.banhMiCandy = ${st.dailyInteractions.banhMiCandy} after many runs, want ${bmDay}`);
  if (!/Quán Bánh Mì[\s\S]*đủ/.test(els.mgResultBox.innerHTML)) out.push("the result screen doesn't say the Bánh Mì daily candy is used up");
  before = paid;
  run("banhmi", { score: 300, candies: 99, served: 20, khanhServed: 0, summary: ["⭐ 5/20 món hoàn hảo"] });
  if (paid !== before) out.push(`a Bánh Mì run after its daily cap paid ${paid - before}`);
  const summaryList = els.mgResultBox.children.find((c) => c.className === "mg-summary");
  if (!summaryList || summaryList.children.length !== 1 || summaryList.children[0].textContent !== "⭐ 5/20 món hoàn hảo")
    out.push("the Bánh Mì summary lines are not listed (as textContent) in the result box");
  // khách quen: paid once per neighbour, even if reported twice
  let regPaid = 0;
  let toasts = 0;
  const regState = { banhMiRegulars: {} };
  let onReg;
  try {
    onReg = new Function("state", "addRewards", "showToast", "saveState",
      `${(app.match(/const BANHMI_REGULAR_CANDY = \d+;/) || [""])[0]}
${extractFunction(app, "handleBanhMiRegulars")}
return handleBanhMiRegulars;`)(regState, (xp, c) => { regPaid += c; }, () => { toasts++; }, () => {});
  } catch (e) {
    out.push(`cannot load handleBanhMiRegulars (${e.message})`);
  }
  if (onReg) {
    onReg({ chi_mai: { stars: 4, regular: false } }, null);
    onReg({ chi_mai: { stars: 5, regular: true } }, { id: "chi_mai", name: "Chị Mai" });
    onReg({ chi_mai: { stars: 5, regular: true } }, { id: "chi_mai", name: "Chị Mai" });
    onReg({ chi_mai: { stars: 4, regular: false } }, null);
    if (regPaid !== bmReg) out.push(`becoming khách quen twice paid ${regPaid}, want ${bmReg} once`);
    if (toasts !== 1) out.push(`${toasts} khách quen toasts, want 1`);
    if (!regState.banhMiRegulars.chi_mai || !regState.banhMiRegulars.chi_mai.regular) out.push("khách quen status was lost when the stars dropped");
  }
  if (!/banhMiRegulars: \{\}/.test(app.slice(0, app.indexOf("ownedDecor:"))) || !/NESTED_KEYS = \[[^\]]*"banhMiRegulars"/.test(app))
    out.push("banhMiRegulars must be in DEFAULT_STATE and NESTED_KEYS");
  if (!/getRegulars:[\s\S]{0,80}banhMiRegulars/.test(app) || !/onRegularsChange:[\s\S]{0,80}handleBanhMiRegulars/.test(app))
    out.push("BanhMiGame.init must read and save the regulars through app.js");
  const di = app.slice(app.indexOf("dailyInteractions: {"), app.indexOf("dailyStudy: {"));
  if (!/arcadeCandy: 0/.test(di)) out.push("arcadeCandy missing from DEFAULT_STATE.dailyInteractions (daily reset)");
  if (!/arcadeFirstRuns: \[\]/.test(di)) out.push("arcadeFirstRuns missing from DEFAULT_STATE.dailyInteractions");
  if (!/banhMiCandy: 0/.test(di)) out.push("banhMiCandy missing from DEFAULT_STATE.dailyInteractions (daily reset)");
  if (!/state\.dailyInteractions = \{ \.\.\.freshDefaults\(\)\.dailyInteractions/.test(extractFunction(app, "syncDailyReset")))
    out.push("syncDailyReset must deep-copy dailyInteractions (it holds an array; a shallow copy shares it between days)");
  return out;
})());
check("study candy: one STUDY_CANDY table per module, used by every reward and its text", ["js/chinese.js", "js/english.js"].flatMap((f) => {
  const s = read(f);
  const out = [];
  const m = s.match(/const STUDY_CANDY = (\{[^}]*\});/);
  if (!m) return [`${f} lacks STUDY_CANDY`];
  // eslint-disable-next-line no-new-func
  const t = Function(`return (${m[1]});`)();
  ["daily", "quiz", "match"].forEach((k) => { if (!(t[k] >= 1 && t[k] <= 8)) out.push(`${f}: STUDY_CANDY.${k} = ${t[k]}, keep 1–8`); });
  [...s.matchAll(/grantStudyReward\("(\w+)", \d+, ([^)]+)\)/g)].forEach(([, kind, candy]) => {
    if (candy.trim() !== `STUDY_CANDY.${kind}`) out.push(`${f}: ${kind} reward pays ${candy} instead of STUDY_CANDY.${kind}`);
  });
  (s.match(/\+\d+ 🍬/g) || []).forEach((x) => out.push(`${f}: hard-coded "${x}" in a reward text (use STUDY_CANDY)`));
  return out;
}));
check("wardrobe: every outfit has a look, saved state is safe, room draws what is worn", (() => {
  const out = [];
  const win = {};
  // eslint-disable-next-line no-new-func
  Function("window", sprites)(win);
  const looks = win.PixelSprites.OUTFIT_IDS || [];
  const outfits = data.outfits || [];
  outfits.forEach((o) => {
    if (!looks.includes(o.id)) out.push(`${o.id} has no look in sprites.js OUTFITS`);
    if (!["ngoc", "khanh", "bong"].includes(o.who)) out.push(`${o.id}: who = ${o.who}`);
    if (!(o.price > 0)) out.push(`${o.id}: no price`);
  });
  looks.filter((id) => !outfits.some((o) => o.id === id)).forEach((id) => out.push(`sprites.js look ${id} is not sold`));
  ids(outfits).forEach((id) => out.push(`duplicate outfit id ${id}`));
  if (!/const ARRAY_KEYS = \[[^\]]*"ownedOutfits"/.test(app)) out.push("ownedOutfits not in ARRAY_KEYS (reset would keep purchases)");
  if (!/const NESTED_KEYS = \[[^\]]*"wornOutfits"/.test(app)) out.push("wornOutfits not in NESTED_KEYS");
  ["drawKhanh(ctx, khanh.x, khanh.y, kState, frame, worn.khanh, kExtra)", "drawNgoc(ctx, ngoc.x, ngoc.y, nDir, nState, frame, worn.ngoc, nExtra)",
    "frame, worn.bong)", "side < 0, worn.khanh, worn.ngoc)", "drawBeanBagCouple(ctx, frame, worn.khanh, worn.ngoc,",
    "drawMirrorReflection(ctx, scene.who, frame, worn[scene.who])"].forEach((call) => { if (!room.includes(call)) out.push(`room.js does not pass outfits: ${call}`); });
  return out;
})());
check("shared plant: stages ascend, visits counted once per day, drawn and tappable", (() => {
  const out = [];
  const st = data.plantStages || [];
  if (!st.length || st[0].days !== 0) out.push("plantStages must start at 0 days");
  st.forEach((s, i) => { if (i && s.days <= st[i - 1].days) out.push(`plantStage ${s.name} (${s.days}) not after ${st[i - 1].name}`); });
  const reset = extractFunction(app, "syncDailyReset");
  if (!/state\.lastVisitDate !== visitKey/.test(reset) || !/state\.visitDays = \(state\.visitDays \|\| 0\) \+ 1/.test(reset)) out.push("syncDailyReset does not count one visit per day");
  if (!/drawSharedPlant\(state, specialDay\)/.test(room)) out.push("room.js does not draw the plant");
  if (!/onInteractFn\("plant"\)/.test(room) || !/who === "plant"/.test(app)) out.push("tapping the plant does nothing");
  if (/addRewards/.test(extractFunction(app, "speakPlant"))) out.push("the plant pays rewards (visits already pay via quests)");
  return out;
})());
check("photo wall: on-device only, safe captions, hung in the room", (() => {
  const src = read("js/photos.js");
  const out = [];
  if (/innerHTML/.test(src)) out.push("photos.js uses innerHTML (captions are user text)");
  if (/fetch\(|XMLHttpRequest|sendBeacon/.test(src)) out.push("photos.js talks to the network (photos must stay on the device)");
  if (!/indexedDB\.open\(/.test(src)) out.push("photos.js does not use IndexedDB");
  if (!/drawPhotoString\(\)/.test(room) || !/PhotoWall\.getRoomThumbs\(\)/.test(room)) out.push("room.js does not hang the photos");
  if (!/onInteractFn\("photos"\)/.test(room) || !/PhotoWall\.open\(\)/.test(app)) out.push("tapping the photo string does nothing");
  return out;
})());
const yearBook = (() => {
  const win = { GAME_DATA: data };
  // eslint-disable-next-line no-new-func
  Function("window", read("js/yearbook.js"))(win); // no DOM needed: only the open book touches it
  return win.YearBook;
})();
check("Một năm của hai đứa: every page comes from the save, a page without data is left out, never a zero", (() => {
  const out = [];
  const defaults = extractLiteral(app, "const DEFAULT_STATE =");
  const photo = (i) => ({ id: `p${i}`, image: "data:,", caption: i % 2 ? `ghi chú ${i}` : "", createdAt: Date.UTC(2027, 0, i, 5) });
  const allMoments = data.moments.map((m) => m.id);
  const ask = data.yearBook.answers.questions;
  const answers = { "2026-12-18": { q: ask[1], text: "  hôm đó  " }, "2027-01-20": { q: ask[0], text: "hai đứa ơi" }, "2027-01-25": { q: ask[2], text: "hiền" }, "2027-02-01": { q: ask[3], text: "một ngày" } };
  // the pages of the save are checked without the letter, whether Khánh has written it by now or not
  const withLetter = (letter) => ({ ...data, yearBook: { ...data.yearBook, letter } });
  const build = (state, photos = [], letter = null) => yearBook.build({ ...defaults, visitDays: 2, ...state }, photos, withLetter(letter));
  const kinds = (pages) => pages.map((p) => p.kind).join(" ");
  const expect = (name, pages, want) => { if (kinds(pages) !== want) out.push(`${name}: pages "${kinds(pages)}", want "${want}"`); };

  // the first day on a phone: no book at all, not a cover on its own nor a page of what has just happened
  expect("brand-new save", build({ visitDays: 1 }), "");
  expect("first day, a few things done", build({ visitDays: 1, hugCount: 2, bestHide: 40, seenMoments: ["hug"], dailyAnswers: { "2027-02-11": answers["2027-01-25"] } }, [photo(1)]), "");
  expect("empty object", yearBook.build({}, [], withLetter(null)), "");
  // one kind of data at a time
  expect("two visits", build({}), "cover numbers");
  expect("one moment", build({ seenMoments: ["hug"] }), "cover numbers moments");
  expect("one answer", build({ dailyAnswers: { "2027-01-25": answers["2027-01-25"] } }), "cover numbers answers");
  expect("one photo", build({}, [photo(1)]), "cover numbers photos");
  const [, few] = build({ bestHide: 40 });
  if (few.counts.map((c) => c.n).join() !== "2" || few.bests.map((b) => b.n).join() !== "40") out.push(`two visits and a record: ${JSON.stringify(few)}`);
  // everything
  const full = { visitDays: 78, hugCount: 128, petCount: 96, bestScore: 320, bestHide: 75, seenMoments: allMoments, dailyAnswers: answers };
  const pages = build(full, [1, 2, 3, 4, 5, 6].map(photo));
  expect("full save", pages, "cover numbers moments answers photos");
  const [, numbers, moments, said, photos] = pages;
  if (numbers.counts.map((c) => c.n).join() !== "78,128,96") out.push(`counts: ${numbers.counts.map((c) => c.n)}`);
  if (numbers.bests.map((b) => b.n).join() !== "320,75") out.push(`records shown: ${numbers.bests.map((b) => b.n)}`);
  if (moments.items.length !== 6 || new Set(moments.items.map((m) => m.group)).size !== 6) out.push(`moments: ${moments.items.map((m) => m.id)}, want 6 from 6 groups`);
  if (!moments.lead.includes(` ${allMoments.length} `)) out.push(`moments lead: ${moments.lead}`);
  if (said.items.map((a) => a.text).join("|") !== "hai đứa ơi|hôm đó|hiền") out.push(`answers: ${JSON.stringify(said.items)}`);
  if (!said.items[0].asked.startsWith(`20/1 · ${data.dailyQuestions[ask[0]]}`)) out.push(`answer heading: ${said.items[0].asked}`);
  if (photos.items.length !== 3 || photos.items.some((p) => !p.caption)) out.push(`photos: ${JSON.stringify(photos.items)}`);
  // the newest of a group first, unknown ids ignored, and no "có cả mấy cái này" when the page shows them all
  const two = build({ seenMoments: ["cuoi", "gone_moment", "party"] })[2];
  if (two.items.map((m) => m.id).join() !== "party,cuoi" || / này:/.test(two.lead) || !two.lead.includes(" 2 ")) out.push(`two moments: ${two.items.map((m) => m.id)} / ${two.lead}`);

  // damaged saves: nothing odd reaches a page
  const odd = { hugCount: -3, petCount: NaN, bestScore: null, bestHide: Infinity, seenMoments: [null, 5], dailyAnswers: { "2027-01-01": null, "2027-01-02": { q: ask[0] }, "2027-01-03": { q: 999, text: "lạc" }, "2027-01-04": { q: ask[1], text: "   " } } };
  const bad = build(odd, [{}, null]);
  expect("damaged save", bad, "cover numbers");
  if (bad[1].counts.length !== 1 || bad[1].bests.length) out.push(`damaged save shows ${JSON.stringify(bad[1])}`);
  expect("damaged save without its days", build({ ...odd, visitDays: "12" }, [{}, null]), "");

  // her words are never cut; a long answer takes the place of others instead
  const long = "chữ ".repeat(75).trim();
  const one = build({ dailyAnswers: { "2027-01-20": { q: ask[0], text: long }, "2027-01-25": { q: ask[2], text: long } } })[2];
  if (one.items.length !== 1 || one.items[0].text !== long) out.push(`a long answer: ${one.items.length} shown, ${one.items[0].text.length} of ${long.length} characters`);

  // Khánh's letter is the last page once it is written, and enough on its own; without a text there is no such page
  const letter = { id: "letter_year_1", title: "Thư", body: "Chữ của Khánh", sign: "Khánh" };
  expect("new save, letter written", build({ visitDays: 1 }, [], letter), "cover letter");
  expect("full save, letter written", build(full, [photo(1)], letter), "cover numbers moments answers photos letter");
  expect("letter without a text", build({ visitDays: 1 }, [], { ...letter, body: "" }), "");

  // previews ("nhieu" draws its photos, so it is tested in tests/browser.html): the missing letter leaves a marked page
  const preview = (kind, given, own) => { const p = yearBook.preview(kind, own, withLetter(given)); return yearBook.build(p.state, p.photos, p.data); };
  expect("preview trong", preview("trong", null), "cover letter");
  expect("preview it", preview("it", null), "cover numbers moments answers letter");
  expect("preview of this device", preview(undefined, null, { state: full, photos: [photo(1)] }), "cover numbers moments answers photos letter");
  if (!/đang chờ thư/.test(preview("trong", null)[1].body)) out.push("the preview does not say that the letter is missing");
  if (preview("trong", letter)[1].body !== letter.body) out.push("the preview hides the real letter");
  return out;
})());
check("Một năm của hai đứa: the words match the data, only kind questions, nothing saved, paid or sent", (() => {
  const out = [];
  const copy = data.yearBook;
  const [y, m, d] = data.anniversary.split("-");
  if (copy.cover.dates !== `${d}/${m}/${y} – ${d}/${m}/${Number(y) + 1}`) out.push(`cover dates "${copy.cover.dates}" do not match the anniversary ${data.anniversary}`);
  const defaults = extractLiteral(app, "const DEFAULT_STATE =");
  [...copy.numbers.counts, ...copy.numbers.bests].forEach(({ key }) => { if (defaults[key] !== 0) out.push(`${key} is not a counter in DEFAULT_STATE`); });
  const records = [...app.matchAll(/bestKey: "(\w+)"/g)].map((x) => x[1]).sort().join();
  if (copy.numbers.bests.map((b) => b.key).sort().join() !== records) out.push(`records: the book has ${copy.numbers.bests.map((b) => b.key)}, the arcade ${records}`);
  const groups = [...new Set(data.moments.map((x) => x.group))].sort().join();
  if ([...copy.moments.groups].sort().join() !== groups) out.push(`moment groups: the book has ${copy.moments.groups}, the data ${groups}`);
  if (new Set(copy.answers.questions).size !== copy.answers.questions.length) out.push("a question is listed twice");
  copy.answers.questions.forEach((q) => {
    const text = data.dailyQuestions[q];
    if (!text) out.push(`question ${q} does not exist`);
    else if (/mệt|buồn(?! cười)|dỗ| lo |khó chịu|giận/i.test(text)) out.push(`question ${q} can bring back a bad day: ${text}`);
  });
  if (copy.letter !== null) {
    ["id", "title", "body", "sign"].forEach((f) => { if (typeof copy.letter[f] !== "string" || !copy.letter[f].trim()) out.push(`the letter has no ${f}`); });
    if (data.secretLetters.some((l) => l.id === copy.letter.id)) out.push(`the letter shares its id with ${copy.letter.id}`);
  }
  const src = read("js/yearbook.js");
  if (/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(src)) out.push("yearbook.js builds HTML from strings (answers and captions are user text)");
  if (/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|new Image/.test(src)) out.push("yearbook.js talks to the network");
  if (/localStorage|GameState|addRewards|addXP|candy|\bsave\(/.test(src)) out.push("yearbook.js saves or pays something");
  if (/saveState|addRewards|state\.\w+ =/.test(extractFunction(app, "openYearBook"))) out.push("opening the book saves or pays something");
  if (!/if \(id === "modalYear"\) YearBook\.stop\(\)/.test(extractFunction(app, "closeModal"))) out.push("closing the book does not stop its picture");
  if (!/if \(bd\.id === "modalYear"\) return;/.test(app)) out.push("a stray tap beside the book closes it");
  return out;
})());
check("Một năm của hai đứa: Khánh's letter joins the other letters, not listed before the book has opened or its week is over", (() => {
  const out = [];
  const letter = { id: "letter_year_1", title: "Thư", body: "Chữ của Khánh", sign: "Khánh" };
  const lists = ({ phase, opened, read = [], written = letter }) => {
    const src = ["allLetters", "isLetterUnlocked", "getUnreadUnlockedLetters"].map((fn) => extractFunction(app, fn)).join("; ");
    // eslint-disable-next-line no-new-func
    return Function("window", "DATA", "state", `${src}; return { all: allLetters(), unread: getUnreadUnlockedLetters() };`)(
      { SpecialDays: { firstYear: () => phase } }, { secretLetters: [{ id: "letter_1", unlockLevel: 1 }], yearBook: { letter: written } },
      { level: 1, yearBookOpened: opened, readLetters: ["letter_1", ...read] });
  };
  [["before", false, false], ["open", false, false], ["open", true, true], ["after", false, true], ["after", true, true]].forEach(([phase, opened, want]) => {
    const { all, unread } = lists({ phase, opened });
    if (all.includes(letter) !== want || unread.includes(letter) !== want) out.push(`${phase}, book ${opened ? "opened" : "not opened"}: listed ${all.includes(letter)}, unread ${unread.includes(letter)}, want ${want}`);
  });
  if (lists({ phase: "open", opened: true, read: [letter.id] }).unread.length) out.push("read in the book, still unread in the list");
  if (lists({ phase: "after", opened: true, written: null }).all.length !== 1) out.push("a letter that is not written is listed");
  if ((app.match(/DATA\.secretLetters/g) || []).length !== (extractFunction(app, "allLetters").match(/DATA\.secretLetters/g) || []).length) out.push("app.js lists letters without allLetters()");
  if (!/page\.kind === "letter" && !preview\) markLetterRead\(page\.id\)/.test(extractFunction(app, "openYearBook"))) out.push("reaching the letter in the book does not mark it read, or a preview does");
  return out;
})());
check("Một năm của hai đứa: opens by itself once, in 11–17/02/2027 only, after the greeting", (() => {
  const out = [];
  const win = { GAME_DATA: { anniversary: data.anniversary } };
  // eslint-disable-next-line no-new-func
  Function("window", read("js/lunar.js"))(win);
  const want = { "2026-02-11": "before", "2026-12-25": "before", "2027-01-11": "before", "2027-02-10": "before", "2027-02-11": "open", "2027-02-14": "open",
    "2027-02-17": "open", "2027-02-18": "after", "2027-03-11": "after", "2028-02-11": "after" };
  Object.entries(want).forEach(([d, w]) => ["00:00:00", "23:59:59"].forEach((h) => {
    const got = win.SpecialDays.firstYear(new Date(`${d}T${h}`));
    if (got !== w) out.push(`firstYear(${d} ${h}) = ${got}, want ${w}`);
  }));
  // the real offerYearBook with everything around it stubbed
  const run = ({ phase = "open", opened = false, hidden = false, welcome = 0, modal = false, showing = "", pages = true }) => {
    const log = [];
    const state = { yearBookOpened: opened };
    const doc = { hidden, querySelector: () => (modal ? {} : null), getElementById: (id) => ({ classList: { contains: () => id !== showing } }) };
    // eslint-disable-next-line no-new-func
    Function("window", "document", "state", "pendingWelcomeDays", "setTimeout", "openYearBook", "saveState",
      `let yearBookHint = false; ${extractFunction(app, "offerYearBook")}; offerYearBook();`)({ SpecialDays: { firstYear: () => phase } }, doc, state, welcome,
      () => log.push("wait"), () => { log.push("open"); return pages; }, () => log.push(`save ${state.yearBookOpened}`));
    return log.join(", ");
  };
  [["in the week", {}, "open, save true"], ["an ordinary day", { phase: "before" }, ""], ["after the week", { phase: "after" }, ""], ["already opened", { opened: true }, ""],
    ["nothing to show", { pages: false }, "open"], ["Khánh is talking", { showing: "speechBubble" }, "wait"], ["a toast is up", { showing: "toast" }, "wait"],
    ["a window or a game is open", { modal: true }, "wait"], ["a welcome-back hug is coming", { welcome: 3 }, "wait"], ["the app is in the background", { hidden: true }, "wait"]]
    .forEach(([name, given, expected]) => { const got = run(given); if (got !== expected) out.push(`${name}: "${got}", want "${expected}"`); });
  if (/addRewards|candy/.test(extractFunction(app, "offerYearBook"))) out.push("the book pays");
  if (extractLiteral(app, "const DEFAULT_STATE =").yearBookOpened !== false) out.push("yearBookOpened is not in DEFAULT_STATE");
  if (!/whenPhotosRead\(offerYearBook\)/.test(extractFunction(app, "syncClockAndEvents"))) out.push("nothing offers the book when the day changes");
  if (!/state\.yearBookOpened && window\.SpecialDays\.firstYear\(\) === "open"/.test(extractFunction(app, "renderHUD"))) out.push("the day counter is not limited to that week");
  if (!/17\/02/.test(data.yearBook.again)) out.push("the hint does not say until when the book can be reopened");
  return out;
})());
check("new-feature achievements are re-checked on paths that pay no rewards", (() => {
  const out = [];
  if (!/if \(newVisit\) checkAchievements\(\)/.test(extractFunction(app, "syncDailyReset"))) out.push("a new visit day does not re-check achievements (visit_7, plant_bloom)");
  if (!/saveState\(\);\s*checkAchievements\(\); \/\/ wardrobe_trio/.test(app)) out.push("wearing an outfit does not re-check achievements");
  if (!/saveState\(\);\s*checkAchievements\(\); \/\/ meet_set/.test(app)) out.push("saving the meeting date does not re-check achievements");
  if (!/GameState\.checkAchievements\(\)/.test(extractFunction(read("js/photos.js"), "refresh"))) out.push("photos.js does not re-check achievements after the wall changes");
  return out;
})());
check("Sổ khoảnh khắc: every moment can happen, each is written once and only in view, safe rendering, one achievement", (() => {
  const out = [];
  const moments = data.moments || [];
  const ids = moments.map((m) => m.id);
  if (moments.length < 30) out.push(`only ${moments.length} moments`);
  if (new Set(ids).size !== ids.length) out.push("duplicate moment ids");
  moments.forEach((m) => { if (!m.emoji || !m.name || !m.hint || !m.group) out.push(`moment ${m.id} lacks emoji / name / hint / group`); });
  const groups = moments.map((m) => m.group).filter((g, i, a) => i === 0 || a[i - 1] !== g);
  if (new Set(groups).size !== groups.length) out.push(`moment groups are not contiguous: ${groups}`);
  (data.coupleActions || []).forEach((a) => {
    const m = moments.find((x) => x.id === `c_${a.id}`);
    if (!m) out.push(`no moment for the ${a.id} gesture`);
    else if (m.name !== a.name || m.emoji !== a.emoji || !m.hint.includes(`cấp ${a.level}`)) out.push(`moment c_${a.id} does not match its gesture (name / emoji / level ${a.level})`);
  });
  // run the real momentOf / markMoment / seenMomentCount
  const toasts = [];
  let modal = false;
  let saves = 0;
  let checks = 0;
  const sb = {
    DATA: data,
    state: { seenMoments: [] },
    document: { querySelector: () => (modal ? {} : null) },
    saveState: () => { saves++; },
    showToast: (t) => toasts.push(t),
    setTimeout: (fn) => fn(),
    checkAchievements: () => { checks++; }
  };
  require("vm").createContext(sb);
  require("vm").runInContext(["seenMomentCount", "momentOf", "markMoment"].map((n) => extractFunction(app, n)).join("\n") +
    "\nthis.momentOf = momentOf; this.markMoment = markMoment; this.seenMomentCount = seenMomentCount;", sb);
  const events = [
    [["khanh", { asleep: true, level: 1 }], "sleepyPoke"], [["ngoc", { asleep: true, level: 2 }], "sleepyPoke"],
    [["ngoc", { shy: true }], "shy"], [["ngoc", { reading: true }], "readWait"], [["ngoc", {}], ""], [["khanh", {}], ""],
    ...["stroll", "tea", "beanbag", "photo"].map((k) => [["together", { kind: k }], k]),
    [["mirror", { person: "bong" }], "mirror"], [["thunder", { asleep: false }], "thunder"], [["mck_vinyl", {}], "dance"],
    ...(data.coupleActions || []).map((a) => [["couple", { kind: a.id }], `c_${a.id}`]),
    ...["study", "banhmi", "answer", "memory", "hide"].map((k) => [["react", { kind: k }], `r_${k}`]),
    [["routine", { kind: "water" }], "water"], [["routine", { kind: "tea" }], "laptop"], [["routine", { kind: "zoom" }], "zoom"], [["routine", { kind: "box" }], "box"],
    [["routine", { kind: "lunch" }], "lunch"], [["routine", { kind: "dinner" }], "dinner"],
    [["sky", { kind: "wish" }], "star"], [["sky", { kind: "rainbow" }], "rainbow"], [["sky", { kind: "sparrow" }], "sparrow"], [["sky", { kind: "butterfly" }], "butterfly"],
    [["sky", { kind: "sparrowShoo" }], ""], [["bongGesture", { kind: "blink" }], "blink"], [["bongGesture", { kind: "pickup" }], "pickup"],
    [["bongGesture", { kind: "drop", where: "bed" }], ""], [["moment", { id: "stretch" }], "stretch"], [["plant", {}], ""],
    [["ghost", { kind: "answer" }], "escort"], [["ghost", { kind: "hum" }], "hum"], [["ghost", { kind: "answerNight" }], "nightTrip"], [["ghost", { kind: "clear" }], "bedCheck"], [["ghost", { kind: "reveal" }], "fright"], [["ghost", { kind: "hideAsleep" }], "fright"], [["ghost", { kind: "wake" }], ""], [["ghost", { kind: "call" }], ""], [["ghost", { kind: "ask" }], ""],
    ...["dodge", "push", "pop", "airmail", "pollen", "duet", "peek"].map((kind) => [["secret", { kind }], kind]),
    [["secret", { kind: "selfie", n: 300 }], "milestone"], [["secret", { kind: "candleDone", n: 10 }], "monthCandle"], [["secret", { kind: "candle", n: 10 }], ""], [["secret", { kind: "milestone", n: 300 }], ""],
    [["secret", { kind: "wish", t: "11:11" }], "wish1111"], [["secret", { kind: "wishAsleep", t: "22:22" }], "wish1111"], [["secret", { kind: "wishDone" }], ""],
    [["secret", { kind: "cuoi" }], "cuoi"], [["secret", { kind: "cuoiAsleep" }], "cuoi"],
    [["secret", { kind: "party" }], "party"], [["secret", { kind: "partyDone" }], ""], [["bongGesture", { kind: "laser" }], "laser"], [["bongGesture", { kind: "paw" }], "paw"], [["bong", { asleep: false, part: "belly" }], "bellyTrap"], [["bong", { asleep: false, part: "tail" }], ""], [["bong", { asleep: false }], ""]
  ];
  const reached = new Set();
  events.forEach(([[who, d], want]) => {
    const got = sb.momentOf(who, d);
    if (got !== want) out.push(`momentOf(${who}, ${JSON.stringify(d)}) = "${got}", want "${want}"`);
    if (got) reached.add(got);
  });
  ["hug", "smother", "bedHug", "welcome"].forEach((id) => { if (app.includes(`markMoment("${id}")`)) reached.add(id); else out.push(`nothing marks the "${id}" moment`); });
  ids.filter((id) => !reached.has(id)).forEach((id) => out.push(`moment "${id}" can never be seen`));
  if (!/onInteractFn\("moment", \{ id: "stretch" \}\)/.test(extractFunction(read("js/room.js"), "startNgocStretch"))) out.push("the morning stretch does not report its moment");
  // written once, never under a window, unknown ids ignored
  sb.markMoment("hug");
  sb.markMoment("hug");
  sb.markMoment("nope");
  sb.markMoment("");
  modal = true;
  sb.markMoment("tea");
  modal = false;
  if (sb.state.seenMoments.join() !== "hug") out.push(`seen after hug ×2, nope, "", tea under a window: ${sb.state.seenMoments}`);
  if (toasts.length !== 1 || !toasts[0].includes("Cái ôm") || !toasts[0].includes(`1/${moments.length}`)) out.push(`toasts: ${JSON.stringify(toasts)}`);
  if (saves !== 1 || checks !== 1) out.push(`a new moment saved ${saves}× / re-checked achievements ${checks}× (want 1 / 1)`);
  ids.slice(0, 20).forEach((id) => sb.markMoment(id));
  if (sb.seenMomentCount() !== 20) out.push(`seenMomentCount = ${sb.seenMomentCount()} after 20 moments`);
  // saved, the achievement, wiring, no innerHTML
  if (!/seenMoments: \[\]/.test(app) || !/const ARRAY_KEYS = \[[^\]]*"seenMoments"/.test(app)) out.push("seenMoments is not a saved array (DEFAULT_STATE + ARRAY_KEYS)");
  const ach = data.achievements.find((a) => a.id === "moments_20");
  if (!ach || ach.reward > 100) out.push("moments_20 achievement missing or too generous");
  if (!/moments_20: seenMomentCount\(\) >= 20/.test(extractFunction(app, "checkAchievements"))) out.push("checkAchievements does not check moments_20");
  if (!/\(who, detail = \{\}\) => \{\s*const fresh = isFreshLine\(who, detail\);[^\n]*\s*markMoment\(momentOf\(who, detail\)\);/.test(app)) out.push("the room's events are not written in the book");
  const render = extractFunction(app, "renderMoments");
  if (/innerHTML/.test(render) || !/textContent = seen \? m\.name : "\?\?\?"/.test(render)) out.push("renderMoments must use textContent and hide unseen names");
  ['data-panel="panelMoments"', 'id="panelMoments"', 'id="momentList"', 'id="momentCount"'].forEach((a) => { if (!html.includes(a)) out.push(`index.html missing ${a}`); });
  return out;
})());
check("lines: pickRandom never gives the same line twice in a row (also for lists written inline), the others equally likely", (() => {
  const problems = [];
  const src = read("js/app.js");
  const body = src.slice(src.indexOf("const lastPicks"), src.indexOf("function pickRandom("));
  // eslint-disable-next-line no-new-func
  const pickRandom = Function(`"use strict"; ${body}${extractFunction(src, "pickRandom")}; return pickRandom;`)();
  const lines = ["a", "b", "c"];
  let prev = "";
  const count = { a: 0, b: 0, c: 0 };
  for (let i = 0; i < 3000; i++) {
    const { item } = pickRandom(lines);
    if (item === prev) {
      problems.push(`the same line twice in a row (call ${i})`);
      break;
    }
    prev = item;
    count[item]++;
  }
  if (Object.values(count).some((n) => n < 800)) problems.push(`lines not spread evenly: ${JSON.stringify(count)}`);
  prev = "";
  for (let i = 0; i < 200; i++) {
    const { item } = pickRandom(["x1", "x2"]); // a fresh array each call, like the inline lists in app.js
    if (item === prev) {
      problems.push("an inline list repeated its last line");
      break;
    }
    prev = item;
  }
  if (pickRandom(["only"]).item !== "only" || pickRandom([]).item !== "") problems.push("one-item / empty lists broken");
  const own = pickRandom(lines, 1);
  if (own.idx === 1) problems.push("an explicit prevIdx was not avoided");
  return problems;
})());

check("fewer lines: each room scene keeps one line, said the first time and then only now and then (≥ 40 s apart); taps that pay or have nothing else to show still talk", (() => {
  const problems = [];
  const src = read("js/app.js");
  // (data = the GAME_DATA loaded at the top)
  // one line per scene: the extra steps of each scene were removed from the data
  const keys = (o) => Object.keys(o || {}).sort().join(",");
  if (keys(data.ghostLines) !== "ask,check,hideAsleep,hum,reveal,wake") problems.push(`ghostLines should be one line per scene, has ${keys(data.ghostLines)}`);
  ["partyDone", "wishDone", "candleDone"].forEach((k) => { if ((data.secretLines || {})[k]) problems.push(`secretLines.${k} still there`); });
  ["sparrowShoo", "butterflyShoo"].forEach((k) => { if ((data.skyLines || {})[k]) problems.push(`skyLines.${k} still there`); });
  if ((data.bongGestureLines || {}).pickup) problems.push("bongGestureLines.pickup still there (picking her up = only her meow)");
  // the rule itself, run on the real functions with a fake clock / dice / save
  const pick = (name) => extractFunction(src, name);
  const consts = ["CHATTER", "QUIET_ROOM", "ALWAYS_SAY", "LINE_MOMENT"].map((n) => {
    const at = src.indexOf(`const ${n} =`);
    return src.slice(at, src.indexOf(";", at) + 1);
  }).join("\n");
  const env = { now: 1e9, dice: 0.5, seen: [] };
  // eslint-disable-next-line no-new-func
  const api = Function("env", `"use strict";
    const Date = { now: () => env.now };
    const Math = Object.assign(Object.create(globalThis.Math), { random: () => env.dice });
    const state = { get seenMoments() { return env.seen; } };
    let lastLineAt = 0;
    const heardLines = new Set();
    ${consts}
    ${pick("momentOf")}
    ${pick("isFreshLine")}
    ${pick("wantsLine")}
    return { isFreshLine, wantsLine, heardLines, said: () => { lastLineAt = env.now; } };`)(env);
  if (!api.isFreshLine("ghost", { kind: "ask" })) problems.push("the escort's line is not new before the escort was ever seen");
  env.seen = ["escort", "fright", "party"];
  if (api.isFreshLine("ghost", { kind: "ask" }) || api.isFreshLine("ghost", { kind: "reveal" }) || api.isFreshLine("secret", { kind: "party" })) problems.push("a seen scene still counts as new");
  if (!api.isFreshLine("ghost", { kind: "wake" })) problems.push("the night trip's line is not new while the night trip is unseen");
  if (!api.isFreshLine("bong", { part: "head" })) problems.push("a line with no moment is not new the first time");
  api.heardLines.add("bong:head");
  if (api.isFreshLine("bong", { part: "head" })) problems.push("a line with no moment heard this visit still counts as new");
  if (!api.wantsLine(true)) problems.push("a new scene's line is not said");
  api.said();
  env.now += 20000;
  env.dice = 0;
  if (api.wantsLine(false)) problems.push("a line 20 s after the last one");
  env.now += 30000;
  if (!api.wantsLine(false)) problems.push("no line after 50 s with a lucky roll");
  env.dice = 0.5;
  if (api.wantsLine(false)) problems.push("a line on an unlucky roll (should be about one in three)");
  // wiring: freshness is read before the moment is written; every quiet path asks wantsLine; paying pets always talk
  const cb = src.slice(src.indexOf("RoomScene.init("), src.indexOf("RoomScene.init(") + 400);
  if (!/const fresh = isFreshLine\(who, detail\);[\s\S]*markMoment\(momentOf\(who, detail\)\)/.test(cb)) problems.push("freshness is not read before markMoment");
  const speak = pick("speakRoomMoment");
  if (!/QUIET_ROOM\.includes\(who\)[\s\S]{0,120}wantsLine\(fresh\)/.test(speak)) problems.push("speakRoomMoment does not ask wantsLine for the quiet scenes");
  if (!/if \(!paid && !wantsLine\(fresh\)\) return;/.test(pick("handlePetBong"))) problems.push("a pet that pays nothing always talks");
  if (!/wantsLine\(fresh\)/.test(pick("speakReact"))) problems.push("Khánh's reactions always talk");
  ["together", "thunder", "readDone", "routine", "sky", "bongGesture", "ghost", "secret"].forEach((w) => { if (!src.match(/const QUIET_ROOM = \[([^\]]*)\]/)[1].includes(`"${w}"`)) problems.push(`${w} lines are not quiet`); });
  ["mirror", "clock"].forEach((w) => { if (src.match(/const QUIET_ROOM = \[([^\]]*)\]/)[1].includes(`"${w}"`)) problems.push(`${w} became quiet (it answers a tap with nothing else to show)`); });
  return problems;
})());

check("letters only require decor counts that exist",
  data.secretLetters.filter((l) => (l.reqDecor || 0) > data.decorItems.length).map((l) => l.id));
check("unlock texts say what the code really asks for (the decor shop grew from 8 to 17 items and two texts did not)", (() => {
  const out = [];
  data.secretLetters.forEach((l) => {
    const want = [l.unlockLevel > 1 && `Cấp ${l.unlockLevel} `, l.reqHugs && `${l.reqHugs} lần`, l.reqDecor && `${l.reqDecor} món`, l.reqJars && `${l.reqJars} lần`];
    want.filter((x) => x && !l.unlockDesc.includes(x)).forEach((x) => out.push(`${l.id}: "${l.unlockDesc}" does not say "${x.trim()}"`));
    if (l.reqDecor && l.reqDecor < data.decorItems.length && /trọn bộ|đủ cả|tất cả/.test(l.unlockDesc)) out.push(`${l.id} promises the whole shop but asks for ${l.reqDecor} of ${data.decorItems.length}`);
  });
  ["decor_all", "wardrobe_all"].forEach((id) => {
    const a = data.achievements.find((x) => x.id === id);
    if (/\d/.test(a.desc)) out.push(`${id} names a number ("${a.desc}"); it means every item, whatever the shop holds`);
  });
  return out;
})());
check("check-in letter is unlocked from day 1 and app notifies unread letters on entry", (() => {
  const out = [];
  const l6 = data.secretLetters.find((l) => l.id === "letter_6");
  if (!l6) return ["letter_6 missing from GAME_DATA.secretLetters"];
  if (l6.unlockLevel !== 1 || l6.reqHugs || l6.reqDecor || l6.reqJars) out.push("letter_6 must be unlocked at level 1 with no extra requirements");
  if (!/^Em thân mến/i.test(l6.body.trim())) out.push("letter_6 must open with 'Em thân mến'");
  if (!/ổn/i.test(l6.body) || !/nhớ anh không/i.test(l6.body)) out.push("letter_6 missing expected check-in message");
  ["id=\"letterNotice\"", "id=\"btnOpenUnreadLetter\"", "id=\"btnDismissLetterNotice\""].forEach((attr) => {
    if (!html.includes(attr)) out.push(`index.html missing ${attr}`);
  });
  if (!/\.letter-notice-text\s*\{[^}]*min-width:\s*0/.test(css)) out.push(".letter-notice-text needs min-width: 0");
  if (!/updateLetterNotice\(unreadLetters\)/.test(extractFunction(app, "renderHUD"))) out.push("renderHUD does not call updateLetterNotice");
  // announced once: the notice under the header; the count on 💌 stays, no toast repeats it
  if (/showToast\([^;]*thư mới/.test(app)) out.push("a toast repeats the letter notice");
  if (!/letterDot\.textContent = String\(unreadLetters\.length\)/.test(extractFunction(app, "renderHUD"))) out.push("the 💌 button does not count the unread letters");
  return out;
})());
check("tone quiz: three wrong pinyin per word, differing from the answer only in tone marks", (() => {
  const zh = read("js/chinese.js");
  let fns;
  try {
    // eslint-disable-next-line no-new-func
    fns = new Function("shuffleArray", `${zh.match(/const TONE_VOWELS = [^;]+;/)[0]}
${extractFunction(zh, "toneMarks")}
${extractFunction(zh, "toneVariants")}
return { toneMarks, toneVariants };`)((a) => [...a].sort(() => Math.random() - 0.5));
  } catch (e) {
    return [`cannot load toneMarks/toneVariants (${e.message})`];
  }
  const plain = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const out = [];
  hskAll.filter((w) => w.lvl !== "love").forEach((w) => {
    const n = fns.toneMarks(w.pinyin).length;
    if (n < 1 || n > 4) return;
    for (let r = 0; r < 5; r++) {
      const v = fns.toneVariants(w.pinyin, 3);
      if (v.length !== 3 || new Set(v).size !== 3) out.push(`${w.hanzi} ${w.pinyin}: got ${JSON.stringify(v)}`);
      if (v.includes(w.pinyin)) out.push(`${w.hanzi}: a wrong option equals the answer`);
      if (v.some((x) => plain(x) !== plain(w.pinyin))) out.push(`${w.hanzi}: a variant changed more than the tone (${v.join(", ")})`);
    }
  });
  const toneable = hskAll.filter((w) => w.lvl !== "love" && fns.toneMarks(w.pinyin).length >= 1 && fns.toneMarks(w.pinyin).length <= 4).length;
  if (toneable < 100) out.push(`only ${toneable} HSK words can be tone questions`);
  return [...new Set(out)];
})());
check("English fill-in quiz finds the word (or its inflection) in every example", (() => {
  let cloze;
  try {
    // eslint-disable-next-line no-new-func
    cloze = new Function(`${extractFunction(read("js/english.js"), "clozeParts")} return clozeParts;`)();
  } catch (e) {
    return [`cannot load clozeParts (${e.message})`];
  }
  return enAll.filter((w) => {
    const c = cloze(w);
    return !c || !c.answer || `${c.before}${c.answer}${c.after}` !== w.example;
  }).map((w) => `${w.lvl}: ${w.word} → ${w.example}`);
})());
check("Ôn hôm nay lists only words that need review, and quiz modes share one quiz reward", ["js/chinese.js", "js/english.js"].flatMap((f) => {
  const src = read(f);
  const isZh = f.includes("chinese");
  const out = [];
  if ((src.match(/grantStudyReward\("quiz"/g) || []).length !== 1) out.push(`${f}: quiz modes must pay through one grantStudyReward("quiz") call`);
  if (!/data-tab="review"/.test(read("index.html").slice(read("index.html").indexOf(isZh ? "chinese-tabs-nav" : "english-tabs-nav")))) out.push(`${f}: no Ôn hôm nay tab in index.html`);
  if (!/tabKey === "review"\) renderReviewTab\(\)/.test(src)) out.push(`${f}: switchTab doesn't open the review tab`);
  const key = isZh ? "hanzi" : "word";
  const levels = isZh ? { hsk1: [], hsk2: [], love: [] } : { b1: [], b2: [], c1: [] };
  const lvlKeys = Object.keys(levels).filter((k) => k !== "love");
  for (let i = 0; i < 8; i++) levels[lvlKeys[i % lvlKeys.length]].push({ [key]: `w${i}`, meaning: `m${i}` });
  levels.love && levels.love.push({ [key]: "w0love" });
  const day = 86400000;
  const now = Date.now();
  const wrong = isZh ? { repetition: 0, mistakes: 2, dueDate: now + day } : { reps: 0, due: now + day, mistakes: 2 };
  const learned = isZh ? { repetition: 3, mistakes: 0, dueDate: now + 7 * day } : { reps: 3, due: now + 7 * day };
  const due = isZh ? { repetition: 2, mistakes: 0, dueDate: now - 1000 } : { reps: 2, due: now - 1000 };
  const srs = { w0: wrong, w1: learned, w2: due, w3: learned, w0love: wrong };
  try {
    // eslint-disable-next-line no-new-func
    const get = new Function(isZh ? "HSK_DATA" : "ENGLISH_DATA", "getSRSMap", `${extractFunction(src, "isWeakSRS")}
${extractFunction(src, "getReviewWords")}
return getReviewWords;`)(levels, () => srs);
    const got = get().map((w) => w[key]);
    if (got.join() !== "w0,w2") out.push(`${f}: review list = ${JSON.stringify(got)}, want ["w0","w2"] (wrong first, learned/new/love left out)`);
  } catch (e) {
    out.push(`${f}: cannot load getReviewWords (${e.message})`);
  }
  return out;
}));
check("study achievements: study days counted once a day (capped or not), feats and mastered words re-check", (() => {
  const out = [];
  let run;
  try {
    // eslint-disable-next-line no-new-func
    run = new Function("state", "STUDY_DAILY_LIMIT", "window", "addRewards", "saveState", "checkAchievements", "syncDailyReset",
      `${extractFunction(app, "grantStudyReward")} return grantStudyReward;`);
  } catch (e) {
    return [`cannot load grantStudyReward (${e.message})`];
  }
  const st = { dailyStudy: { count: 0 }, studyDays: 0, lastStudyDay: "" };
  let day = "2026-11-24";
  let checks = 0;
  const grant = run(st, 4, { SpecialDays: { localDateKey: () => day } }, () => {}, () => {}, () => checks++, () => {});
  const paid = [1, 2, 3, 4, 5, 6].map(() => grant("quiz", 10, 4).granted);
  if (paid.filter(Boolean).length !== 4) out.push(`quiz rewards paid ${paid.filter(Boolean).length} times in a day, want 4`);
  if (st.studyDays !== 1) out.push(`six lessons in one day counted ${st.studyDays} study days, want 1`);
  if (checks < 2) out.push("a capped study reward does not re-check achievements");
  day = "2026-11-25";
  st.dailyStudy.count = 4; // already capped today: the day must still count
  grant("match", 5, 3);
  if (st.studyDays !== 2) out.push(`a capped lesson on a new day counted ${st.studyDays} study days, want 2`);
  if (!/"studyFeats"/.test(app.slice(app.indexOf("const ARRAY_KEYS"), app.indexOf("const NESTED_KEYS")))) out.push("studyFeats missing from ARRAY_KEYS");
  if (!/markStudyFeat: \(id\) => markStudyFeat\(id\)/.test(app)) out.push("GameState.markStudyFeat is not exposed");
  ["js/chinese.js", "js/english.js"].forEach((f) => {
    const src = read(f);
    if (!/GameState\.checkAchievements\(\)/.test(extractFunction(src, "recordSRSReview"))) out.push(`${f}: a learned word does not re-check words_50 / words_200`);
    if (!/\bmasteredCount\b/.test(src.slice(src.lastIndexOf("return {")))) out.push(`${f}: masteredCount is not exported`);
    if (!/markStudyFeat\(`perfect_\$\{quizMode\}`\)/.test(src)) out.push(`${f}: a perfect fill-in / listening round is not reported`);
    if (!/markStudyFeat\("review_clear"\)/.test(src)) out.push(`${f}: clearing Ôn hôm nay is not reported`);
  });
  return out;
})());
check("English notebook reads the saved level whenever it opens (not only at start-up)", (() => {
  const en = read("js/english.js");
  return /loadSavedLevel\(\)/.test(extractFunction(en, "open")) ? null : "EnglishApp.open() does not re-read the saved level";
})());
check("study modules never pay rewards directly",
  ["js/chinese.js", "js/english.js"].flatMap((f) => {
    const s = read(f);
    return [/\.candy\s*[+-]?=/.test(s) && `${f} edits state.candy`, /window\.addRewards/.test(s) && `${f} calls window.addRewards`];
  }));

// ---------------------------------------------------------------------------------------------------------------
// Arcade: every card in the menu is fully wired (a missing piece = a game that never pauses, never saves its best, …)
check("every arcade game is wired: meta, best score, pause list, exit list, init", (() => {
  const out = [];
  const keys = [...html.matchAll(/class="arcade-card[^"]*" data-game="([a-z]+)"/g)].map((m) => m[1]);
  if (keys.length < 6) out.push(`only ${keys.length} arcade cards`);
  const metaSrc = app.slice(app.indexOf("const ARCADE_META = {"), app.indexOf("function stopAllGames"));
  const stopList = (app.match(/const games = \[([^\]]+)\]/) || [])[1] || "";
  const exitSrc = extractFunction(app, "handleAppExitOrHide");
  const menuSrc = extractFunction(app, "showArcadeMenu");
  const defaults = app.slice(app.indexOf("const DEFAULT_STATE = {"), app.indexOf("ownedDecor:"));
  keys.forEach((k) => {
    const block = (metaSrc.match(new RegExp(`\\n    ${k}: \\{([\\s\\S]*?)\\n    \\}`)) || [])[1];
    if (!block) return out.push(`${k}: no ARCADE_META entry`);
    const mod = (block.match(/mod: \(\) => (\w+)/) || [])[1];
    const bestKey = (block.match(/bestKey: "(\w+)"/) || [])[1];
    if (!mod) return out.push(`${k}: ARCADE_META has no mod`);
    if (!new RegExp(`\\b${mod}\\b`).test(stopList)) out.push(`${k}: ${mod} missing from stopAllGames (never suspended)`);
    if (!new RegExp(`\\b${mod}\\.isRunning\\(\\)`).test(exitSrc)) out.push(`${k}: ${mod} missing from handleAppExitOrHide`);
    if (!new RegExp(`${mod}\\.init\\(mgCanvas[\\s\\S]{0,200}handleArcadeGameOver\\("${k}"`).test(app)) out.push(`${k}: ${mod}.init does not report to handleArcadeGameOver("${k}")`);
    if (!bestKey || !new RegExp(`\\b${bestKey}: 0`).test(defaults)) out.push(`${k}: bestKey ${bestKey} not in DEFAULT_STATE`);
    const bestEl = (html.match(new RegExp(`data-game="${k}"[\\s\\S]*?id="(best\\w+Text)"`)) || [])[1];
    if (!bestEl || !menuSrc.includes(bestEl)) out.push(`${k}: best-score label not refreshed in showArcadeMenu`);
  });
  return out;
})());

check("one name for each thing: challenges call a game what its card calls it, daily tasks name the real button", (() => {
  const out = [];
  const names = extractLiteral(read("js/journey.js"), "const games = ");
  const metaSrc = app.slice(app.indexOf("const ARCADE_META = {"), app.indexOf("function stopAllGames"));
  Object.entries(names).forEach(([k, name]) => {
    const card = (html.match(new RegExp(`data-game="${k}"[\\s\\S]*?class="arcade-name">([^<]+)<`)) || [])[1] || "";
    const block = (metaSrc.match(new RegExp(`\\n    ${k}: \\{([\\s\\S]*?)\\n    \\}`)) || [])[1] || "";
    const title = (block.match(/\btitle: "([^"]+)"/) || [])[1] || "";
    const start = (block.match(/overlayTitle: "([^"]+)"/) || [])[1] || "";
    if (!card.includes(name)) out.push(`${k}: challenges say "${name}", the card says "${card}"`);
    if (!title.includes(name)) out.push(`${k}: challenges say "${name}", the game window says "${title}"`);
    // a start screen may open with a question or a shout instead of the name, never with another name
    if (!start.includes(name) && !/[?!]/.test(start)) out.push(`${k}: the start screen calls it "${start}"`);
  });
  const hug = (html.match(/id="btnHug"[\s\S]*?class="action-name">([^<]+)</) || [])[1] || "";
  if (!hug || !extractFunction(app, "todayGroups").includes(hug)) out.push(`the hug task does not name its button ("${hug}")`);
  return out;
})());

check("game start screens: a short intro, one-line hint, every other rule folded away", (() => {
  const out = [];
  const src = app.slice(app.indexOf("const ARCADE_META = {"), app.indexOf("function stopAllGames"));
  const games = src.split(/\n    (?=\w+: \{\r?\n      title:)/).slice(1);
  if (games.length !== 7) out.push(`found ${games.length} games, want 7`);
  games.forEach((g) => {
    const key = g.match(/^\w+/)[0];
    const text = (name) => (g.match(new RegExp(`\\b${name}: "([^"]+)"`)) || [])[1] || "";
    const rules = (g.match(/rules: \[([\s\S]*?)\r?\n      \]/) || [])[1] || "";
    if (!text("intro") || text("intro").length > 130) out.push(`${key}: the intro has ${text("intro").length} characters, want 1–130`);
    if (!text("hint") || text("hint").length > 45) out.push(`${key}: the hint has ${text("hint").length} characters, want 1–45 (one line)`);
    if ((rules.match(/\n        "/g) || []).length < 2) out.push(`${key}: no folded rules`);
  });
  if (!/<details class="mg-rules hidden" id="mgRules">/.test(html)) out.push("the rules are not folded");
  return out;
})());

check("Hôm nay: one button collects everything that is ready, each reward once, and the list shows what is paid", (() => {
  const vm = require("vm");
  const out = [];
  const st = { dailyQuests: { hugDone: false, feedDone: false, gameDone: false, claimed: false } };
  const box = { window: {}, console };
  Object.assign(box.window, { SpecialDays: { localDateKey: () => "2026-12-25" } });
  box.GameState = { get: () => st, updateTodayChip() {} };
  vm.createContext(box);
  vm.runInContext(read("js/journey.js"), box);
  const J = box.window.Journey;
  const num = (name) => Number((app.match(new RegExp(`const ${name} = (\\d+);`)) || [])[1]);
  const [QUEST_XP, QUEST_CANDY] = [num("QUEST_XP"), num("QUEST_CANDY")];
  let paid = [];
  let api;
  try {
    // eslint-disable-next-line no-new-func
    api = new Function("state", "Journey", "QUEST_XP", "QUEST_CANDY", "addRewards", `
const syncDailyReset = () => {}, AudioManager = { playClick() {}, playLevelUp() {} };
let said = ""; function renderToday(got = "") { said = got; }
${extractFunction(app, "todayGroups")}
${extractFunction(app, "claimToday")}
return { todayGroups, claim: () => { claimToday(); return said; } };`)(st, J, QUEST_XP, QUEST_CANDY, (xp, candy) => paid.push([xp, candy]));
  } catch (e) {
    return [`cannot load todayGroups/claimToday (${e.message})`];
  }
  const claim = () => { paid = []; const said = api.claim(); return { said, xp: paid.reduce((s, p) => s + p[0], 0), candy: paid.reduce((s, p) => s + p[1], 0) }; };
  const expect = (label, r, xp, candy) => {
    if (r.xp !== xp || r.candy !== candy) out.push(`${label}: paid ${r.xp} XP and ${r.candy} candy, want ${xp} and ${candy}`);
    if (xp && !r.said.includes(`+${xp} XP`)) out.push(`${label}: the message "${r.said}" does not say +${xp} XP`);
    if (candy && !r.said.includes(`+${candy} 🍬`)) out.push(`${label}: the message "${r.said}" does not say +${candy} 🍬`);
    if (!xp && !candy && r.said) out.push(`${label}: says "${r.said}" although nothing was paid`);
  };
  const [daily] = api.todayGroups();
  if (!daily.gift.includes(`+${QUEST_CANDY} 🍬`) || !daily.gift.includes(`+${QUEST_XP} XP`)) out.push(`the list says "${daily.gift}", the three tasks pay ${QUEST_CANDY} 🍬 and ${QUEST_XP} XP`);
  if (/\+\d+ (🍬|XP)/.test(html.slice(html.indexOf('id="modalToday"'), html.indexOf("Chinese HSK Learning")))) out.push("index.html types a reward that only the code knows");
  st.dailyQuests.hugDone = st.dailyQuests.feedDone = true;
  expect("two of three tasks", claim(), 0, 0);
  // the third day of the week comes from today's own claim, so one tap must be enough for both
  const book = J.calendar(st);
  book.week.days = ["2026-12-21", "2026-12-22"];
  book.week.games = ["catch", "hide", "nonla"];
  st.dailyQuests.gameDone = true;
  const first = claim();
  expect("three tasks + the week", first, QUEST_XP, QUEST_CANDY);
  if (book.trophies.length !== 1 || !first.said.includes(book.trophies[0])) out.push("the week's trophy was not handed over with the same tap");
  expect("a second tap", claim(), 0, 0);
  if (book.trophies.length !== 1) out.push("a second tap hung another trophy");
  [["errand", J.errands[book.today.errand]], ["score goal", J.missions[book.today.game]]].forEach(([, g]) => { book.today.progress[g.key] = g.goal; });
  expect("the two extras", claim(), 5, 0);
  book.visits = 14;
  expect("14 visits", claim(), 0, 20);
  if (book.gifts !== 2) out.push(`14 visits opened ${book.gifts} gifts, want 2`);
  for (let week = 0; week < 9; week++) {
    book.week.claimed = false;
    claim();
  }
  if (J.goals()[1].gift !== "+15 XP") out.push(`after ten weeks the weekly gift is still "${J.goals()[1].gift}"`);
  book.week.claimed = false;
  expect("a week with every trophy already hung", claim(), 15, 0);
  expect("everything taken", claim(), 0, 0);
  // journey.js only says what is due; app.js pays it in one place
  if (/candy \+=|addXP|addRewards/.test(read("js/journey.js").replace(/won\.candy \+=/g, ""))) out.push("journey.js pays by itself");
  return out;
})());

check("Ghép Cặp Kỷ Niệm: pays candy per pair and full victory bonus (not capped at 3)", (() => {
  const vm = require("vm");
  const out = [];
  const src = read("js/game_memory.js");
  const listeners = {};
  const texts = [];
  let rafCb = null;
  let nextTimerId = 1;
  let timers = [];
  const ctxStub = new Proxy({
    fillText(txt, x, y) { texts.push({ txt, x, y }); },
    measureText: () => ({ width: 30 })
  }, {
    get: (t, k) => (k in t ? t[k] : () => {}),
    set: (t, k, v) => { t[k] = v; return true; }
  });
  const canvas = {
    width: 240,
    height: 280,
    getContext: () => ctxStub,
    addEventListener: (type, fn) => { listeners[type] = fn; },
    removeEventListener: (type, fn) => { if (listeners[type] === fn) delete listeners[type]; },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 240, height: 280 })
  };
  const sb = {
    window: { AudioManager: new Proxy({}, { get: () => () => {} }) },
    AudioManager: new Proxy({}, { get: () => () => {} }),
    PixelSprites: { px() {} },
    requestAnimationFrame: (cb) => { rafCb = cb; return 1; },
    cancelAnimationFrame: () => { rafCb = null; },
    setTimeout: (fn, ms) => { const id = nextTimerId++; timers.push({ id, fn, ms }); return id; },
    clearTimeout: (id) => { timers = timers.filter((t) => t.id !== id); },
    console
  };
  vm.createContext(sb);
  vm.runInContext(src, sb);
  const M = sb.window.MemoryGame;
  const hud = [];
  const overs = [];
  M.init(canvas, { onHudUpdate: (h) => hud.push(h), onGameOver: (r) => overs.push(r) });
  M.start();
  let now = 1000;
  const step = (ms) => {
    for (let e = 0; e < ms; e += 1000 / 60) {
      now += 1000 / 60;
      const cb = rafCb;
      rafCb = null;
      if (cb) cb(now);
    }
  };
  texts.length = 0;
  step(20);
  // Capture the 16 card coordinates by their emoji (row y+20 = 64, 120, 176, 232)
  const byIcon = {};
  texts.filter((t) => t.y >= 60 && t.y <= 236 && (Math.round(t.y) - 64) % 56 === 0).forEach((t) => {
    const k = `${Math.round(t.x)},${Math.round(t.y)}`;
    if (!byIcon[t.txt]) byIcon[t.txt] = [];
    if (!byIcon[t.txt].some((p) => p.k === k)) byIcon[t.txt].push({ k, x: t.x, y: t.y });
  });
  const pairs = Object.values(byIcon).filter((pts) => pts.length === 2);
  if (pairs.length !== 8) return [`captured ${pairs.length} pairs during peek, want 8`];
  step(2000); // end 2s peek
  const tap = (p) => listeners.pointerdown({ clientX: p.x, clientY: p.y, preventDefault() {} });
  pairs.forEach(([a, b]) => { tap(a); tap(b); });
  while (timers.length) { const t = timers.shift(); t.fn(); }
  if (overs.length !== 1) out.push(`perfect run called onGameOver ${overs.length} times`);
  else {
    const r = overs[0];
    if (r.candies < 10) out.push(`perfect clear paid ${r.candies} candy (still capped low; want >= 10)`);
    const maxHud = Math.max(...hud.map((h) => h.candies));
    if (r.candies < maxHud) out.push(`victory paid ${r.candies} < HUD max ${maxHud}`);
  }
  return out;
})());

// Quán Bánh Mì Cay: run the real game headless (stub canvas/audio/sprites, manual requestAnimationFrame).
const banhMiHarness = (() => {
  const vm = require("vm");
  const src = read("js/game_banhmi.js");
  const make = (opts = {}) => {
    let seed = opts.seed || 7;
    const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const listeners = {};
    const winListeners = {};
    let rafCb = null;
    const ctxStub = new Proxy({ measureText: () => ({ width: 30 }) }, {
      get: (t, k) => (k in t ? t[k] : () => {}),
      set: (t, k, v) => { t[k] = v; return true; }
    });
    const canvas = {
      width: 240,
      height: 280,
      getContext: () => ctxStub,
      addEventListener: (type, fn) => { listeners[type] = fn; },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 240, height: 280 })
    };
    const sounds = [];
    const sb = {
      window: { addEventListener: (type, fn) => { winListeners[type] = fn; } },
      Math: Object.assign(Object.create(Math), { random: rand }),
      AudioManager: new Proxy({}, { get: (t, k) => () => sounds.push(k) }),
      PixelSprites: { px() {}, drawKhanh() {}, drawBong() {}, drawSkyBands() {}, drawSun() {}, drawSoftCloud() {}, cloudX: () => 0 },
      requestAnimationFrame: (cb) => { rafCb = cb; return 1; },
      cancelAnimationFrame: () => { rafCb = null; },
      console
    };
    vm.createContext(sb);
    vm.runInContext(src, sb);
    const G = sb.window.BanhMiGame;
    const result = { overs: [], regularCalls: [] };
    G.init(canvas, {
      onHudUpdate() {},
      onGameOver: (r) => result.overs.push(r),
      getRegulars: () => opts.regulars || {},
      onRegularsChange: (regs, became) => result.regularCalls.push({ regs, became })
    });
    let t = 0;
    let stepHook = null;
    const run = (ms, hz = 60) => {
      const step = 1000 / hz;
      for (let e = 0; e < ms; e += step) {
        t += step;
        const cb = rafCb;
        rafCb = null;
        if (cb) cb(t);
        if (stepHook) stepHook(G.snapshot(), t);
      }
    };
    const tap = (x, y) => listeners.pointerdown({ clientX: x, clientY: y, preventDefault() {} });
    const tapIng = (id) => {
      const b = G.snapshot().layout.buttons.find((x) => x.id === id);
      tap(b.x, b.y);
    };
    const tapStove = () => tap(G.snapshot().layout.stove.x, G.snapshot().layout.stove.y);
    const tapCustomer = (c) => tap(c.x, G.snapshot().layout.customerY);
    const g = { G, run, tap, tapIng, tapStove, tapCustomer, result, winListeners, sounds, now: () => t };
    g.setStepHook = (fn) => { stepHook = fn; }; // called with a snapshot after every frame
    // Build one item of an order (bread, fillings in the bubble's order, eggs from the stove) and hand it over
    g.serveItem = (c, item) => {
      if (item.kind === "tra") g.tapIng("tra");
      else {
        g.tapIng("banh");
        let prev = "";
        item.fillings.forEach((f) => {
          if (f === "trung") {
            const st = G.snapshot().stove.state;
            if (st === "burnt") g.tapStove();
            if (st === "empty" || st === "burnt") g.tapStove();
            for (let i = 0; i < 50 && G.snapshot().stove.state !== "ready"; i++) run(100);
            g.tapStove();
          } else {
            if (f === prev) run(300); // a second portion (×2) is a separate tap, not a slip
            g.tapIng(f);
          }
          prev = f;
        });
      }
      g.tapCustomer(c);
    };
    // Serve every waiting customer until `until(snapshot)` is true (or the run ends)
    g.serveUntil = (until, maxMs = 240000, onEach) => {
      for (let ms = 0; ms < maxMs && G.isRunning(); ms += 100) {
        const s = G.snapshot();
        if (until(s)) return true;
        const c = s.customers.find((x) => x.state === "wait");
        if (c) {
          if (onEach) onEach(c);
          const item = G.snapshot().customers.find((x) => x.slot === c.slot).items.find((it) => !it.done);
          if (item) g.serveItem(c, item);
        }
        run(100);
      }
      return until(G.snapshot());
    };
    return g;
  };
  return { make, src };
})();

check("Quán Bánh Mì Cay: serve, wrong order, fillings need bread, 3 angry customers end the run, 60 Hz = 120 Hz", (() => {
  const { make, src } = banhMiHarness;
  const out = [];

  // 1) serve the first customer correctly
  const a = make();
  a.G.start();
  a.run(1200);
  let s = a.G.snapshot();
  const first = s.customers.find((c) => c.state === "wait");
  if (!first) return ["no customer waiting after 1.2 s"];
  a.tapIng("pate"); // a filling without bread does nothing
  if (a.G.snapshot().tray) out.push("a filling without bread started a sandwich");
  a.tapStove(); // the egg stove is locked at the start
  if (a.G.snapshot().stove.state !== "empty") out.push("the egg stove worked before 6 orders");
  if (first.items.length !== 1) out.push(`the first customer ordered ${first.items.length} items (combo orders come later)`);
  const item = first.items[0];
  if (item.kind === "tra") a.tapIng("tra");
  else {
    a.tapIng("banh");
    [...item.fillings].reverse().forEach((f) => a.tapIng(f)); // any order of fillings is fine
    a.tapIng(item.fillings[0]); // before 8 orders a second tap on a filling adds nothing
    if (a.G.snapshot().tray.fillings.length !== item.fillings.length) out.push("a filling was added twice before ×2 unlocked");
  }
  a.tapCustomer(first);
  s = a.G.snapshot();
  if (s.served !== 1 || s.score <= 0) out.push(`correct delivery gave served ${s.served}, score ${s.score}`);
  if (s.tray) out.push("tray not emptied after delivery");

  // 2) a wrong order costs patience, not points
  a.run(5000);
  s = a.G.snapshot();
  const next = s.customers.find((c) => c.state === "wait");
  if (!next) out.push("no second customer");
  else {
    const before = s.score;
    if (next.items[0].kind === "tra") a.tapIng("banh");
    else a.tapIng("tra");
    a.tapCustomer(next);
    const after = a.G.snapshot();
    const n2 = after.customers.find((c) => c.slot === next.slot);
    if (after.score !== before) out.push("a wrong order changed the score");
    if (after.combo !== 0) out.push("a wrong order kept the combo");
    if (!n2 || n2.patience > next.patience - Math.round(next.patienceMax * 0.2)) out.push("a wrong order did not cost patience");
  }

  // 3) nobody served: moods sink, three customers leave angry, the run ends exactly once
  let sawSad = false;
  let sawIdle = false;
  for (let ms = 0; ms < 120000; ms += 250) {
    a.run(250);
    a.G.snapshot().customers.filter((c) => c.state === "wait").forEach((c) => {
      const f = c.patience / c.patienceMax;
      if (f < 0.24 && c.mood === "sad") sawSad = true;
      if (f > 0.51 && c.mood === "idle") sawIdle = true;
      if ((f < 0.24 && c.mood !== "sad") || (f > 0.51 && c.mood !== "idle")) out.push(`mood ${c.mood} at ${Math.round(f * 100)} % patience`);
    });
  }
  if (!sawSad || !sawIdle) out.push(`moods: saw idle ${sawIdle}, sad ${sawSad}`);
  s = a.G.snapshot();
  if (a.G.isRunning()) out.push(`still running after 2 idle minutes (lives ${s.lives})`);
  if (a.result.overs.length !== 1) out.push(`onGameOver called ${a.result.overs.length} times`);
  else {
    const r = a.result.overs[0];
    if (typeof r.score !== "number" || !r.reason) out.push("game-over result lacks score/reason");
    if (typeof r.served !== "number" || typeof r.khanhServed !== "number") out.push("game-over result lacks served/khanhServed (Quán Bánh Mì achievements)");
    if (!Array.isArray(r.summary) || !r.summary.some((l) => /hoàn hảo/.test(l))) out.push("game-over result lacks the end-of-run summary");
  }
  const over = extractFunction(app, "handleArcadeGameOver");
  const statsAt = over.indexOf("state.bestBanhMiServed");
  if (statsAt < 0 || !/state\.banhMiKhanhServed/.test(over)) out.push("handleArcadeGameOver does not save the Bánh Mì stats");
  else if (statsAt > over.indexOf("addRewards(")) out.push("Bánh Mì stats are saved after addRewards, so the achievement check misses this run");
  if (s.lives !== 0) out.push(`lives ${s.lives} at the end, want 0`);

  // 4) keys are ignored while not running (rule 6)
  let prevented = false;
  a.winListeners.keydown({ key: "1", target: {}, preventDefault: () => { prevented = true; } });
  if (prevented) out.push("keydown handled while the game is not running");

  // 5) fixed-step timing: 1 s at 120 Hz drains the same patience as 1 s at 60 Hz
  const drain = (hz) => {
    const g = make();
    g.G.start();
    g.run(1200);
    const c0 = g.G.snapshot().customers.find((c) => c.state === "wait");
    g.run(1000, hz);
    const c1 = g.G.snapshot().customers.find((c) => c.slot === c0.slot);
    return c0.patience - c1.patience;
  };
  const d60 = drain(60);
  const d120 = drain(120);
  // (±3 steps of float rounding in this loop; a frame-counting bug would drain ~120 at 120 Hz)
  if (Math.abs(d60 - d120) > 3 || d60 < 55) out.push(`patience drained ${d60} at 60 Hz vs ${d120} at 120 Hz`);

  // 6) suspended runs do not move
  const p = make();
  p.G.start();
  p.run(1200);
  const w0 = p.G.snapshot().customers.find((c) => c.state === "wait");
  p.G.suspend();
  p.run(3000);
  const w1 = p.G.snapshot().customers.find((c) => c.slot === w0.slot);
  if (!p.G.isPaused() || w1.patience !== w0.patience) out.push("patience kept draining while suspended");
  p.G.resume();
  p.run(500);
  if (p.G.snapshot().customers.find((c) => c.slot === w0.slot).patience >= w0.patience) out.push("resume did not continue the run");
  if (/setTimeout|setInterval/.test(src)) out.push("game_banhmi.js uses setTimeout/setInterval (use update() steps)");
  return out;
})());

check("Quán Bánh Mì Cay: unlocks, combo ×, egg stove, ×2 fillings, two-item orders, special, rush, khách quen", (() => {
  const { make } = banhMiHarness;
  const out = [];
  const g = make({ regulars: { chi_mai: { stars: 4, regular: false }, anh_tuan: { stars: 2, regular: false } } });
  g.G.start();
  g.run(1000);

  // Bubbles stay small: at most 4 icons (6 for the special), never a 5th filling for normal customers
  const seen = new Set();
  let refillChecked = false;
  const watch = (c) => {
    const key = `${c.slot}:${c.kind}:${c.patienceMax}`;
    if (!seen.has(key)) {
      seen.add(key);
      const pending = c.items;
      const bread = pending.find((it) => it.kind === "banh");
      const icons = (bread ? (bread.full ? 2 : new Set(bread.fillings).size) : 0) + (pending.some((it) => it.kind === "tra") ? 1 : 0);
      if (icons > (c.kind === "special" ? 6 : 4)) out.push(`${c.kind}'s bubble needs ${icons} icons`);
      if (c.items.length > 1 && g.G.snapshot().served < 5) out.push(`a ${c.items.length}-item order before 5 orders served`);
    }
    // Two-item order: let patience fall, deliver one item, patience comes back (~30 %)
    if (!refillChecked && c.items.filter((it) => !it.done).length >= 2) {
      refillChecked = true;
      for (let i = 0; i < 200 && g.G.snapshot().customers.find((x) => x.slot === c.slot).patience > c.patienceMax * 0.55; i++) g.run(100);
      const before = g.G.snapshot().customers.find((x) => x.slot === c.slot);
      g.serveItem(before, before.items.find((it) => !it.done));
      const after = g.G.snapshot().customers.find((x) => x.slot === c.slot);
      if (!after || after.state !== "wait") out.push("a two-item customer left after the first item");
      else if (after.patience < before.patience + before.patienceMax * 0.25) out.push(`patience ${before.patience} → ${after.patience} after the first of two items (want ~+30 %)`);
    }
  };

  // Serve correctly until 6 orders: no egg stove before, egg stove after
  g.serveUntil((s) => s.served >= 5, 240000, watch);
  if (g.G.snapshot().eggUnlocked) out.push("egg stove unlocked before 6 orders");
  g.serveUntil((s) => s.served >= 6, 60000, watch);
  let s = g.G.snapshot();
  if (!s.eggUnlocked) out.push("egg stove still locked after 6 orders");
  if (s.combo < 6 || s.mult !== 1.5) out.push(`combo ${s.combo}, multiplier ×${s.mult} after 6 right deliveries in a row (want ×1.5)`);

  // Egg: fry → ready after 3 s → taking it needs bread → burnt after 4 more s → pan clean 1.5 s later
  if (g.G.snapshot().tray) g.tapIng("bo");
  if (g.G.snapshot().stove.state === "burnt") g.run(1600);
  if (g.G.snapshot().stove.state === "ready") { g.tapIng("banh"); g.tapStove(); g.tapIng("bo"); }
  g.tapStove();
  if (g.G.snapshot().stove.state !== "cooking") out.push(`tapping the stove gave ${g.G.snapshot().stove.state}, want cooking`);
  g.run(2900);
  if (g.G.snapshot().stove.state !== "cooking") out.push("the egg was ready before 3 s");
  g.run(200);
  if (g.G.snapshot().stove.state !== "ready") out.push("the egg was not ready after 3 s");
  g.tapStove(); // no bread in hand: the egg stays in the pan
  if (g.G.snapshot().stove.state !== "ready" || g.G.snapshot().tray) out.push("an egg was taken without bread");
  g.run(4100);
  if (g.G.snapshot().stove.state !== "burnt") out.push("an egg left 4 s after it was ready did not burn");
  g.run(1600);
  if (g.G.snapshot().stove.state !== "empty") out.push("the pan was not cleaned 1.5 s after the egg burnt");
  // the same timing at 120 Hz
  g.tapStove();
  g.run(3100, 120);
  if (g.G.snapshot().stove.state !== "ready") out.push("egg timing depends on the frame rate");
  g.tapIng("banh");
  g.tapStove();
  if (!(g.G.snapshot().tray && g.G.snapshot().tray.fillings.includes("trung"))) out.push("a ready egg did not go into the bánh mì");
  g.tapIng("bo");

  // ×2: after 8 orders a second tap on a filling adds a second portion, but a slip within 0.2 s does not
  g.serveUntil((s2) => s2.served >= 8, 120000, watch);
  if (!g.G.snapshot().doublesUnlocked) out.push("×2 fillings still locked after 8 orders");
  if (g.G.snapshot().tray) g.tapIng("bo");
  g.tapIng("banh");
  g.tapIng("pate");
  g.run(50);
  g.tapIng("pate");
  if (g.G.snapshot().tray.fillings.length !== 1) out.push("a double-tap within 0.2 s added a second portion");
  g.run(300);
  g.tapIng("pate");
  if (g.G.snapshot().tray.fillings.join() !== "pate,pate") out.push(`second portion: tray ${g.G.snapshot().tray.fillings.join()}`);
  g.run(300);
  g.tapIng("pate");
  if (g.G.snapshot().tray.fillings.length !== 2) out.push("a third portion of the same filling was added");
  g.tapIng("bo");

  // The special customer comes once from 10 orders and pays its bonus candy
  const candyBefore = g.G.snapshot().candies;
  g.serveUntil((s2) => s2.special.served, 180000, watch);
  s = g.G.snapshot();
  if (!s.special.spawned || !s.special.served) out.push(`special customer: spawned ${s.special.spawned}, served ${s.special.served}`);
  if (s.candies - candyBefore < 5) out.push(`serving the special paid ${s.candies - candyBefore} candy in the run, want >= 5`);

  // Rush: warning → 20 s "on" (more customers) → 5 s calm with no new customers → waiting again (watched every frame)
  const starts = {};
  const order = [];
  let spawnsInCalm = 0;
  const n = g.G.snapshot().rush.count + 1; // the next rush, whatever phase this run is in now
  let lastId = Math.max(0, ...g.G.snapshot().customers.map((c) => c.id));
  g.setStepHook((s2, now) => {
    const key = `${s2.rush.state}${s2.rush.count}`;
    if (!(key in starts)) {
      starts[key] = now;
      order.push(s2.rush.state);
    }
    const newest = Math.max(lastId, ...s2.customers.map((c) => c.id));
    if (newest > lastId && s2.rush.state === "calm" && s2.rush.count === n) spawnsInCalm += newest - lastId;
    lastId = newest;
  });
  g.serveUntil((s2) => s2.rush.count >= n && s2.rush.state === "wait", 200000, watch);
  g.setStepHook(null);
  if (order.join(">").indexOf("warn>on>calm>wait") < 0) out.push(`rush states ${order.join(" → ")}`);
  else {
    const onMs = starts[`calm${n}`] - starts[`on${n}`];
    const calmMs = starts[`wait${n}`] - starts[`calm${n}`];
    if (Math.abs(onMs - 20000) > 50) out.push(`rush lasted ${Math.round(onMs)} ms, want 20 s`);
    if (Math.abs(calmMs - 5000) > 50) out.push(`calm after the rush lasted ${Math.round(calmMs)} ms, want 5 s`);
  }
  if (spawnsInCalm) out.push(`${spawnsInCalm} new customers walked in during the calm after a rush`);
  if (!refillChecked) out.push("never met a two-item order to check the patience refill");

  // Khách quen: Chị Mai had 4 stars; one quick order makes her a regular (reported once with `became`)
  g.serveUntil((s2) => s2.regulars.chi_mai.regular, 200000, watch);
  const becameCalls = g.result.regularCalls.filter((c) => c.became && c.became.id === "chi_mai");
  if (!g.G.snapshot().regulars.chi_mai.regular) out.push("Chị Mai never became khách quen");
  if (becameCalls.length !== 1) out.push(`Chị Mai's khách quen was reported ${becameCalls.length} times`);
  if (!g.result.regularCalls.some((c) => c.regs.anh_tuan && c.regs.anh_tuan.stars > 2)) out.push("Anh Tuấn's stars never went up");
  if (g.G.getPeople().length !== 6 || !g.G.getTodaySpecial().name) out.push("getPeople / getTodaySpecial broken");
  // Today's special follows the local day and cycles through the list
  const names = new Set();
  for (let d = 0; d < 7; d++) names.add(g.G.getTodaySpecial(new Date(2026, 11, 1 + d, 12)).name);
  if (names.size !== 7) out.push(`7 days gave ${names.size} different specials`);
  if (g.G.getTodaySpecial(new Date(2026, 11, 3, 0, 30)).name !== g.G.getTodaySpecial(new Date(2026, 11, 3, 23, 30)).name)
    out.push("the special changes during the day");

  // A finished run reports the summary with the special, rush and egg lines
  g.G.stop();
  const h = make();
  h.G.start();
  h.serveUntil((s2) => s2.special.served && s2.rush.count >= 1, 300000);
  h.run(300000); // stop serving: the shop closes
  const r = h.result.overs[0];
  if (!r) out.push("the long run never ended");
  else {
    ["món đặc biệt", "giờ tan học", "trứng"].forEach((word) => {
      if (!r.summary.some((l) => l.toLowerCase().includes(word))) out.push(`summary has no "${word}" line: ${r.summary.join(" | ")}`);
    });
  }
  return out;
})());

check("Quán Bánh Mì Cay: one 2.5-minute shift — the bell closes the shop once, nobody left waiting costs a life, the clock is fixed-step and stops while paused", (() => {
  const { make, src } = banhMiHarness;
  const out = [];

  // 1) A careful player serves the whole shift: the bell rings at 2:30, the result comes 1.5 s later, exactly once
  const g = make({ seed: 5 });
  g.G.start();
  if (g.G.getHud().timeLeft !== 150) out.push(`getHud().timeLeft is ${g.G.getHud().timeLeft} at the start, want 150`);
  const t0 = g.now();
  let bellAt = 0;
  let bellSnap = null;
  g.setStepHook((s, now) => { if (!bellAt && s.closed) { bellAt = now; bellSnap = s; } });
  g.serveUntil((s) => s.shiftLeft <= 600, 170000); // serve until 10 s before the bell, then watch frame by frame
  for (let i = 0; i < 1200 && g.G.isRunning() && !g.G.snapshot().closed; i++) g.run(1000 / 60);
  g.setStepHook(null);
  if (!bellAt) out.push(`the bell never rang (running ${g.G.isRunning()}, lives ${g.G.snapshot().lives}, served ${g.G.snapshot().served})`);
  else {
    if (Math.abs(bellAt - t0 - 150000) > 50) out.push(`the bell rang after ${Math.round(bellAt - t0)} ms, want 150000`);
    if (bellSnap.lives <= 0) out.push("the careful player had already lost the run before the bell");
    if (g.result.overs.length) out.push("the result came at the bell, before the 1.5 s close");
    // after the bell: patience frozen, no life lost, nobody new comes, taps do nothing
    const waiting = g.G.snapshot().customers.filter((c) => c.state === "wait");
    const trayBefore = JSON.stringify(g.G.snapshot().tray);
    const lastId = Math.max(0, ...g.G.snapshot().customers.map((c) => c.id));
    g.tapIng(g.G.snapshot().tray ? "bo" : "banh");
    if (JSON.stringify(g.G.snapshot().tray) !== trayBefore) out.push("a tap after the bell still changed the tray");
    g.run(1000);
    if (g.result.overs.length) out.push("the result came less than 1.5 s after the bell");
    const mid = g.G.snapshot();
    waiting.forEach((c) => {
      const now = mid.customers.find((x) => x.id === c.id);
      if (now && now.patience !== c.patience) out.push(`${c.kind}'s patience kept falling after the bell (${c.patience} → ${now.patience})`);
    });
    if (mid.lives !== bellSnap.lives) out.push(`lives ${bellSnap.lives} → ${mid.lives} after the bell`);
    if (Math.max(0, ...mid.customers.map((c) => c.id)) > lastId) out.push("a customer walked in after the bell");
    g.run(1000);
    const overs = g.result.overs;
    if (overs.length !== 1) out.push(`onGameOver called ${overs.length} times after the bell, want once ~1.5 s later`);
    else {
      if (!/Hết ca/.test(overs[0].reason)) out.push(`reason after the bell: "${overs[0].reason}"`);
      if (!/trọn cả ca/.test(overs[0].summary[0] || "")) out.push(`first summary line after the bell: "${overs[0].summary[0]}"`);
      if (overs[0].served !== bellSnap.served) out.push(`served ${overs[0].served} reported, ${bellSnap.served} at the bell`);
    }
    if (g.G.isRunning()) out.push("still running after the bell");
  }

  // 2) Three angry customers close the shop early: not the bell, says when
  const e = make();
  e.G.start();
  e.run(140000);
  const er = e.result.overs[0];
  if (!er) out.push("an idle shift did not close early");
  else {
    if (e.G.snapshot().closed) out.push("an early close was reported as the bell");
    if (!/đóng cửa sớm/.test(er.summary[0] || "") || !/phút \d:\d\d/.test(er.summary[0] || "")) out.push(`first summary line of an early close: "${er.summary[0]}"`);
    if (/Hết ca/.test(er.reason)) out.push(`early close reason says the shift ended: "${er.reason}"`);
  }

  // 3) Fixed-step clock: 10 s at 60 Hz and at 120 Hz take the same 600 steps; suspended, it stops
  const tick = (hz) => {
    const h = make();
    h.G.start();
    h.run(10000, hz);
    return h.G.snapshot().shiftLeft;
  };
  const l60 = tick(60);
  const l120 = tick(120);
  if (Math.abs(l60 - 8400) > 3 || Math.abs(l120 - 8400) > 3) out.push(`after 10 s the shift had ${l60} steps left at 60 Hz, ${l120} at 120 Hz (want 8400)`);
  const p = make();
  p.G.start();
  p.run(2000);
  const before = p.G.snapshot().shiftLeft;
  p.G.suspend();
  p.run(8000);
  if (p.G.snapshot().shiftLeft !== before) out.push("the shift clock ran while the game was suspended");
  if (p.G.getHud().timeLeft !== Math.ceil(before / 60)) out.push(`paused getHud().timeLeft ${p.G.getHud().timeLeft}, want ${Math.ceil(before / 60)}`);
  p.G.resume();
  p.run(1000);
  if (p.G.snapshot().shiftLeft >= before) out.push("the shift clock did not go on after resume");

  // 4) It shows: the clock on the awning, the shift in the card / start screen, the time left when paused
  if (!/function drawBackground[\s\S]*?clockText\(shiftLeft\)/.test(src)) out.push("the awning does not draw the shift clock");
  const meta = (app.slice(app.search(/    banhmi: \{\r?\n      title:/)).match(/intro: "([^"]+)"/) || [])[1] || "";
  if (!/2 phút rưỡi/.test(meta)) out.push("the Bánh Mì start screen does not mention the 2.5-minute shift");
  if (!/data-game="banhmi"[\s\S]{0,300}2 phút rưỡi/.test(read("index.html"))) out.push("the Bánh Mì card does not mention the 2.5-minute shift");
  if (!/pausedHud\.timeLeft/.test(app) || !/ca còn/.test(app)) out.push("the paused overlay does not say how much of the shift is left");
  return out;
})());

// Room at bedtime: run the real room.js + sprites.js headless with a fake clock, a recording canvas and manual rAF.
// Every fillRect is tagged with the sprite that drew it (decor id, "bed" for the sleepers, "bong" for curled-up Bông,
// "stand:<who>" for the standing characters), so overlaps can be measured on the real render.
const roomHarness = (() => {
  const vm = require("vm");
  const roomSrc = read("js/room.js");
  const spritesSrc = read("js/sprites.js");
  const RealDate = Date;
  const make = (opts = {}) => {
    let seed = opts.seed || 11;
    const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const clock = { now: new RealDate(2026, 11, 3, ...(opts.at || [23, 30])).getTime() };
    class FakeDate extends RealDate {
      constructor(...a) { if (a.length) super(...a); else super(clock.now); }
      static now() { return clock.now; }
    }
    let tag = null;
    let recording = false;
    const cells = new Map(); // tag → Set of y * 240 + x
    // A plain object, not a Proxy: these checks draw hundreds of millions of rectangles and every trap cost time.
    const ctx = {
      fillStyle: "", globalAlpha: 1,
      fillRect(x, y, w, h) {
        if (!recording || !tag) return;
        if (!cells.has(tag)) cells.set(tag, new Set());
        const set = cells.get(tag);
        for (let yy = Math.max(0, y); yy < Math.min(200, y + h); yy++) for (let xx = Math.max(0, x); xx < Math.min(240, x + w); xx++) set.add(yy * 240 + xx);
      },
      measureText: () => ({ width: 10 })
    };
    ["createLinearGradient", "createRadialGradient", "createPattern"].forEach((k) => { ctx[k] = () => ({ addColorStop() {} }); });
    ["save", "restore", "translate", "scale", "rotate", "beginPath", "closePath", "moveTo", "lineTo", "arc", "rect", "fill", "stroke", "clip",
      "clearRect", "strokeRect", "fillText", "strokeText", "drawImage", "setTransform"].forEach((k) => { ctx[k] = () => {}; });
    const canvasListeners = {};
    const docListeners = {};
    let rafCb = null;
    const canvas = {
      width: 240,
      height: 200,
      getContext: () => ctx,
      addEventListener: (type, fn) => { canvasListeners[type] = fn; },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 240, height: 200 })
    };
    let t = 0;
    const sb = {
      Math: Object.assign(Object.create(Math), { random: rand }),
      Date: FakeDate,
      console,
      performance: { now: () => t },
      requestAnimationFrame: (cb) => { rafCb = cb; return 1; },
      cancelAnimationFrame: () => { rafCb = null; },
      setTimeout: (fn) => { fn(); return 0; },
      clearTimeout() {},
      document: {
        visibilityState: "visible",
        addEventListener: (type, fn) => { docListeners[type] = fn; },
        querySelector: () => (opts.modal && opts.modal.open ? {} : null) // opts.modal = { open } fakes a modal over the room
      },
      GAME_DATA: data,
      SpecialDays: { getActive: () => null, daysUntil: () => null, localDateKey: () => "2026-12-03", milestone: () => opts.milestone || null },
      matchMedia: () => ({ matches: Boolean(opts.reduceMotion), addEventListener() {} })
    };
    if (opts.weather) sb.WeatherEngine = { getWeather: () => opts.weather };
    if (opts.moon) sb.Amlich = { moonAge: () => opts.moon }; // e.g. { age: 14.8, phase: 0.5, lit: 1 } = full moon
    sb.window = sb;
    vm.createContext(sb);
    // Math as a closure variable: a global of a vm context is looked up through an interceptor on every use (4 per rectangle)
    vm.runInContext(`(function (Math) {${spritesSrc}\n})(Math)`, sb);
    // tag what each sprite function draws
    const S = sb.PixelSprites;
    const wrap = (name, tagOf) => {
      const fn = S[name];
      S[name] = function (...a) { const prev = tag; tag = tagOf(a); try { return fn.apply(this, a); } finally { tag = prev; } };
    };
    wrap("drawDecor", (a) => `decor:${a[1]}`);
    ["drawBedSleeper", "drawBedHugArm", "drawFoldedGlasses"].forEach((n) => wrap(n, () => "bed"));
    wrap("drawBongCurled", () => "bong");
    wrap("drawNgoc", () => "stand:ngoc");
    wrap("drawKhanh", () => "stand:khanh");
    wrap("drawBeanBagCouple", () => "seat");
    wrap("drawMirrorReflection", () => "reflection");
    wrap("drawKhanhLaptop", () => "laptop");
    wrap("drawCardboardBox", () => "box");
    wrap("drawSeatedMeal", (a) => `meal:${a[1]}`);
    wrap("drawMealTray", () => "tray");
    [["drawSkyBands", "bands"], ["drawStars", "stars"], ["drawSoftCloud", "cloud"], ["drawSun", "sun"], ["drawMoon", "moon"], ["drawCloseMoon", "closeMoon"], ["drawCuoi", "cuoi"]].forEach(([n, k]) => wrap(n, () => `sky:${k}`));
    vm.runInContext(`(function (Math, PixelSprites) {${roomSrc}\n})(Math, PixelSprites)`, sb);
    const R = sb.RoomScene;
    const state = {
      placedDecor: opts.placed || [],
      ownedDecor: opts.placed || [],
      wornOutfits: Object.assign({ ngoc: "", khanh: "", bong: "" }, opts.worn || {}),
      candy: 0, level: 3, visitDays: 5, nextMeetDate: "", ownedOutfits: []
    };
    const taps = [];
    R.init(canvas, () => state, (who, detail = {}) => taps.push({ who, ...detail }));
    let stepHook = null;
    const run = (ms, hz = 60) => {
      const step = 1000 / hz;
      for (let e = 0; e < ms; e += step) {
        t += step;
        clock.now += step;
        const cb = rafCb;
        rafCb = null;
        if (cb) cb(t);
        if (stepHook) stepHook(R.snapshot(), clock.now);
      }
    };
    const tap = (p) => canvasListeners.click({ clientX: p.x, clientY: p.y });
    // pointer events (holding / dragging); a real browser fires "click" after pointerup, so call tap() after it yourself
    const pointer = (type, p, id = 1) => canvasListeners[type] && canvasListeners[type]({ clientX: p.x, clientY: p.y, pointerId: id, button: 0 });
    const tapWho = (who) => tap(R.snapshot().tap[who]);
    // record one rendered frame (the next rAF) into `cells`
    const record = () => { recording = true; run(1000 / 60); recording = false; }; // adds to `cells` (clear it first for one frame)
    // run until pred(snapshot) holds (or maxMs passes); returns whether it did
    const until = (pred, maxMs = 60000, hz = 60) => {
      for (let e = 0; e < maxMs; e += 1000 / hz) { run(1000 / hz, hz); if (pred(R.snapshot())) return true; }
      return false;
    };
    const setTime = (h, m, s = 0) => { clock.now = new RealDate(2026, 11, 3, h, m, s).getTime(); };
    const comeBack = () => docListeners.visibilitychange && docListeners.visibilitychange();
    return { R, run, until, tap, tapWho, pointer, taps, record, cells, setTime, comeBack, clock, set hook(fn) { stepHook = fn; } };
  };
  return { make };
})();
check("playful approach: ask, dodge or two steps back, then laugh; both sides stop, never chase", (() => {
  const out = [];
  for (const [seed, expected, ask] of [[1, "dodge", "kiss"], [2, "dodge", "hug"], [3, "push", "kiss"]]) {
    const g = roomHarness.make({ seed, at: [10, 0] });
    g.run(100);
    g.tap({ x: 180, y: 150 });
    if (!g.until(() => g.R.startActivity("tease"), 2500)) { out.push("could not start approach"); continue; }
    if (!g.until((x) => x.scene.phase === "ask", 2500)) out.push("no pause to ask");
    const a = g.R.snapshot();
    if (a.look.khanh[1].request !== ask) out.push("wrong request");
    if (!g.until((x) => x.scene.phase === expected, 1200)) out.push("missing " + expected);
    const b = g.R.snapshot();
    if (expected === "push" && !b.look.ngoc[1].push) out.push("no palms");
    if (!g.until((x) => x.scene.phase === "laugh", 2000)) out.push("no laugh");
    const c = g.R.snapshot();
    if ((c.khanh.x - b.khanh.x) * b.scene.side > 0) out.push("he chased her");
    if (expected === "dodge" && (Math.abs(c.ngoc.x - b.ngoc.x) < 12 || c.khanh.x !== b.khanh.x)) out.push("no dodge");
    if (expected === "push" && (Math.abs(c.khanh.x - b.khanh.x) < 12 || c.ngoc.x !== b.ngoc.x)) out.push("no retreat");
    if (!g.until((x) => !x.scene.kind, 1800) || g.taps.filter((e) => e.kind === expected).length !== 1) out.push("bad finish");
  }
  const night = roomHarness.make({ at: [23, 30] });
  if (night.R.startActivity("tease")) out.push("woke them up");
  return out;
})());

check("interactive props: pop three separate bubbles, intercept the plane, flower and duet, then stop cleanly", (() => {
  const out = [];
  for (const [kind, secret] of Object.entries({ bubbles: "pop", plane: "airmail", flower: "pollen", earbuds: "duet" })) {
    const g = roomHarness.make({ at: [10, 0], reduceMotion: kind === "bubbles" });
    g.run(250);
    g.R.startCouple(kind);
    const count = kind === "bubbles" ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const ready = ({ scene }) => scene.phase === "act" && scene.props.some((p) => p.pinned ?? p.flying ?? true);
      if (!g.until(ready, 7000)) { out.push(kind + ": no prop"); break; }
      g.tap(g.R.snapshot().scene.props[0]);
    }
    if (g.R.snapshot().scene.surprise !== secret || g.taps.filter((e) => e.who === "secret" && e.kind === secret).length !== 1) out.push(kind + ": secret missing");
    g.run(150);
    g.R.triggerHug();
    if (g.R.snapshot().scene.props.length) out.push(kind + ": lingering hit target");
  }
  return out;
})());

check("after returning from the arcade: Bông hides in a bag, a matching pair flips, once and only in view", (() => {
  const out = [];
  for (const kind of ["memory", "hide"]) {
    const modal = { open: true };
    const g = roomHarness.make({ at: [10, 0], modal });
    g.R.react(kind);
    g.R.react(kind);
    g.run(1200);
    if (g.taps.some((e) => e.who === "react")) out.push(kind + ": started under modal");
    modal.open = false;
    if (!g.until((x) => kind === "hide" ? x.bong.phase === "hide" : x.scene.phase === "flip", 10000)) out.push(kind + ": never started");
    if (kind === "hide") {
      g.tapWho("bong");
      if (g.R.snapshot().bong.phase !== "peek" || !g.taps.some((e) => e.kind === "peek")) out.push("no peek");
    }
    g.run(4600);
    if (g.taps.filter((e) => e.who === "react" && e.kind === kind).length !== 1 ||
      g.R.snapshot().scene.kind === "cards" || g.R.snapshot().bong.toy === "paperBag") out.push(kind + ": did not finish once");
  }
  return out;
})());

check("four-corner code: top left → top right → bottom right → bottom left within 4 s starts a secret dance party (all three dance, the fairy lights change colour, the record plays); wrong order or too slow = nothing, the taps go on as usual; not at night; calm under reduced motion; nothing pays (60 Hz = 120 Hz)", (() => {
  const out = [];
  const make = roomHarness.make;
  const snap = (g) => g.R.snapshot();
  const TL = { x: 5, y: 5 }, TR = { x: 235, y: 5 }, BR = { x: 235, y: 195 }, BL = { x: 5, y: 192 };
  const parties = (g) => g.taps.filter((t) => t.who === "secret" && t.kind === "party");
  const code = (g, seq, gap, hz = 60) => seq.forEach((p, i) => { if (i) g.run(gap, hz); g.tap(p); });
  const decor = ["fairy_lights", "mck_vinyl", "plant"];
  const danceMs = {};
  for (const hz of [60, 120]) {
    const g = make({ at: [15, 0], seed: 4, placed: decor });
    g.run(300, hz);
    g.until((s) => s.bong.mode === "free", 30000, hz);
    const n = g.taps.length;
    code(g, [TL, TR, BR, BL], 500, hz);
    if (snap(g).scene.kind !== "party") { out.push(`the four corners in order did not start the party (${hz} Hz): ${snap(g).scene.kind}`); continue; }
    if (g.taps.slice(n).some((t) => t.who === "plant")) out.push("the fourth tap (bottom left) also tapped the plant");
    if (snap(g).bong.toy !== "party") out.push(`Bông did not join the party (${snap(g).bong.mode}/${snap(g).bong.toy})`);
    const seen = new Set();
    let t0 = null, t1 = null, lights = false, bongHop = false;
    g.hook = (s, now) => {
      if (s.scene.kind !== "party") return;
      if (s.scene.phase === "dance") {
        if (t0 === null) t0 = now;
        t1 = now;
        seen.add(`${s.look.khanh[0]}/${s.look.ngoc[0]}`);
        if (s.party.lights) lights = true;
        if (s.bong.state === "happy") bongHop = true;
      }
    };
    g.run(14000, hz);
    g.hook = null;
    danceMs[hz] = t1 - t0;
    if (hz !== 60) continue;
    if (!seen.has("dance/dance") || seen.size !== 1) out.push(`while dancing they looked ${[...seen]} (want dance/dance)`);
    if (!lights) out.push("the party lights never came on");
    if (!bongHop) out.push("Bông did not hop to the music");
    if (snap(g).scene.kind) out.push(`the party never ended (${snap(g).scene.kind}/${snap(g).scene.phase})`);
    if (snap(g).bong.toy === "party") out.push("Bông kept dancing after the party");
    const said = g.taps.filter((t) => t.who === "secret").map((t) => t.kind);
    if (said.join() !== "party,partyDone") out.push(`party lines: ${said} (want party, partyDone)`);
  }
  if (!(danceMs[60] > 7500 && danceMs[60] < 8500 && Math.abs(danceMs[60] - danceMs[120]) <= 50)) out.push(`dance ${danceMs[60]} ms at 60 Hz vs ${danceMs[120]} at 120 Hz (want ~8 s both)`);
  // wrong order, too slow, a stray tap in between: nothing, and the last tap is the plant's as usual
  for (const [label, seq, gap] of [["wrong order", [TL, BR, TR, BL], 400], ["too slow", [TL, TR, BR, BL], 1500], ["a tap in the middle", [TL, TR, { x: 120, y: 100 }, BR, BL], 300]]) {
    const g = make({ at: [15, 0], seed: 4, placed: decor });
    g.run(300);
    code(g, seq, gap);
    g.run(100);
    if (snap(g).scene.kind === "party" || parties(g).length) out.push(`${label}: the party started`);
    if (!g.taps.some((t) => t.who === "plant")) out.push(`${label}: the bottom-left tap did not reach the plant`);
  }
  // starting over from the top left mid-code still works
  let g = make({ at: [15, 0], seed: 4 });
  g.run(300);
  code(g, [TL, TR, TL, TR, BR, BL], 400);
  if (snap(g).scene.kind !== "party") out.push("top left again mid-code did not start the code over");
  // not at night (asleep): nothing
  g = make({ at: [23, 30], seed: 4 });
  g.run(300);
  code(g, [TL, TR, BR, BL], 400);
  if (snap(g).scene.kind === "party" || parties(g).length) out.push("the party started at bedtime");
  // reduced motion: they still dance, but no sweeping lights / colour cycling
  g = make({ at: [15, 0], seed: 4, placed: decor, reduceMotion: true });
  g.run(300);
  code(g, [TL, TR, BR, BL], 400);
  let calmLights = false;
  g.hook = (s) => { if (s.party.lights) calmLights = true; };
  g.run(12000);
  g.hook = null;
  if (!parties(g).length) out.push("no party under reduced motion");
  if (calmLights) out.push("the party lights flashed under reduced motion");
  const room = read("js/room.js");
  if (!/drawDecor\(ctx, "fairy_lights", frame, placed, \{ party: partyLights\(\) \}\)/.test(room)) out.push("the fairy lights do not know about the party");
  if (!/if \(opts\.party\)/.test(read("js/sprites.js"))) out.push("the fairy lights sprite has no party colours");
  if (!/drawPartyLights\(\);/.test(room)) out.push("the party lights are not drawn");
  const sl = data.secretLines || {};
  ["party"].forEach((k) => { if ((sl[k] || []).length < 3) out.push(`secretLines.${k} has < 3 lines`); });
  return out;
})());
check("left alone: after 2 minutes with no touch (room in view) Bông walks up to the front and pats the screen, leaving paw prints that fade; any touch starts the 2 minutes again; not under a window, not at night; nothing pays (60 Hz = 120 Hz)", (() => {
  const out = [];
  const make = roomHarness.make;
  const snap = (g) => g.R.snapshot();
  const paws = (g) => g.taps.filter((t) => t.who === "bongGesture" && t.kind === "paw");
  // when does she start, at 60 and 120 Hz (she may finish something of her own first)
  const startAt = {};
  for (const hz of [60, 120]) {
    const g = make({ at: [15, 0], seed: 4 });
    g.run(115000, hz);
    if (snap(g).bong.toy === "paw" || paws(g).length) out.push(`she pawed the screen before 2 minutes (${hz} Hz)`);
    let t = null;
    g.hook = (s, now) => { if (t === null && s.bong.toy === "paw") t = now; };
    g.run(25000, hz);
    g.hook = null;
    startAt[hz] = t === null ? null : t - new Date(2026, 11, 3, 15, 0).getTime();
  }
  if (startAt[60] === null || startAt[60] < 119900 || startAt[60] > 140000) out.push(`left alone she started at ${startAt[60]} ms (want from 120 s)`);
  if (startAt[60] !== null && Math.abs(startAt[60] - startAt[120]) > 50) out.push(`start at 60 Hz ${startAt[60]} vs 120 Hz ${startAt[120]} ms`);
  // the whole visit: up to the front, up on her hind legs patting, prints left on the glass, back to her strip, prints fade
  let g = make({ at: [15, 0], seed: 5, placed: ["bean_bag"] }); // (seed 5: she starts over by the bean bag, x 162)
  g.run(119000);
  const seen = new Set();
  let maxY = 0, maxPrints = 0, frontX = null;
  g.hook = (s) => {
    if (s.bong.toy !== "paw") return;
    seen.add(s.bong.phase + ":" + s.bong.state);
    maxY = Math.max(maxY, s.bong.y);
    maxPrints = Math.max(maxPrints, s.paw.prints.length);
    if (s.bong.phase === "pat") frontX = s.bong.x;
  };
  if (!g.until((s) => s.bong.toy === "paw", 30000)) out.push("left alone 2.5 minutes she never came to the screen");
  if (!g.until((s) => s.bong.toy !== "paw", 20000)) out.push("she never left the screen");
  g.hook = null;
  ["walk:walk", "pat:reach", "back:walk"].forEach((k) => { if (!seen.has(k)) out.push(`never saw ${k} (${[...seen]})`); });
  if (maxY < 193) out.push(`she only came down to y ${maxY} (want the front, 194)`);
  if (maxPrints < 3) out.push(`${maxPrints} paw prints on the glass (want a few)`);
  if (frontX === null || frontX > 146) out.push(`at the front she stood at x ${frontX} (the bean bag is at 156+)`);
  if (paws(g).length !== 1) out.push(`the visit reported ${paws(g).length}× (want once)`);
  if (snap(g).bong.mode !== "free" || snap(g).bong.y !== 164) out.push(`afterwards Bông ${snap(g).bong.mode} at y ${snap(g).bong.y}`);
  if (!snap(g).paw.prints.length) out.push("the paw prints were gone as soon as she left");
  g.run(8000);
  if (snap(g).paw.prints.length) out.push("the paw prints never faded");
  // a touch starts the 2 minutes again; the page-level listeners are there too
  g = make({ at: [15, 0], seed: 4 });
  g.run(100000);
  g.tap({ x: 4, y: 4 });
  g.run(30000);
  if (paws(g).length || snap(g).bong.toy === "paw") out.push("a tap 30 s ago did not start the 2 minutes again");
  if (!g.until((s) => s.bong.toy === "paw", 120000)) out.push("after a tap, 2 more minutes alone and she never came");
  const room = read("js/room.js");
  if (!/document\.addEventListener\("pointerdown", touchedApp, true\)/.test(room) || !/document\.addEventListener\("keydown", touchedApp, true\)/.test(room)) out.push("a touch or a key elsewhere on the page does not count");
  if (!/drawPawPrints\(\);\s*\/\/ 6\. Thunder/.test(room)) out.push("the paw prints are not drawn over the room");
  // not under a window, not at night
  const covered = make({ at: [15, 0], seed: 4, modal: { open: true } });
  covered.run(180000);
  if (paws(covered).length || snap(covered).bong.toy === "paw") out.push("she pawed the screen under a window");
  const night = make({ at: [23, 30], seed: 4 });
  night.run(150000);
  if (paws(night).length) out.push("she pawed the screen at night");
  if (!((data.bongGestureLines || {}).paw || []).length) out.push("bongGestureLines.paw missing");
  return out;
})());
check("laser dot: a finger held still on the open floor for 0.5 s, then dragged → a red dot; Bông trots after it, crouches, pounces and pins it; let go → she looks round, then plays on; a quick tap still sends Khánh, a finger that moves first lets the page scroll; nothing pays (60 Hz = 120 Hz)", (() => {
  const out = [];
  const make = roomHarness.make;
  const snap = (g) => g.R.snapshot();
  const settle = (g, hz = 60) => g.until((s) => s.bong.mode === "free" && s.bong.state === "idle" && s.bong.x >= 80 && s.bong.x <= 160 && s.khanh.mode === "free", 90000, hz);
  // a spot on the open floor well away from Bông (y 182 is below everyone's feet)
  const floorAway = (s, d = 60) => ({ x: s.bong.x < 120 ? Math.min(210, s.bong.x + d) : Math.max(40, s.bong.x - d), y: 182 });
  const lasers = (g) => g.taps.filter((t) => t.who === "bongGesture" && t.kind === "laser");
  let g = make({ at: [10, 0], seed: 4 });
  g.run(300);
  if (!settle(g)) out.push("Bông never stood still");
  let p = floorAway(snap(g));
  g.pointer("pointerdown", p);
  g.run(350);
  if (snap(g).laser.on) out.push("the dot came on before the finger had been still for 0.5 s");
  g.run(300);
  if (!snap(g).laser.on || snap(g).bong.toy !== "laser") out.push(`held 0.65 s on the floor: laser ${snap(g).laser.on}, Bông ${snap(g).bong.mode}/${snap(g).bong.toy}`);
  // she trots over, crouches, pounces (up in the air) and lands with both paws on it
  const seen = new Set();
  let minY = 164;
  g.hook = (s) => { if (s.bong.toy === "laser") { seen.add(s.bong.phase + ":" + s.bong.state); minY = Math.min(minY, s.bong.y); } };
  if (!g.until((s) => s.bong.phase === "pin", 8000)) out.push(`she never pinned the dot (${[...seen]})`);
  g.run(100);
  g.hook = null;
  ["stalk:walk", "crouch:crouch", "pounce:pounce", "pin:pin"].forEach((k) => { if (!seen.has(k)) out.push(`never saw ${k} while chasing (${[...seen]})`); });
  if (minY > 156) out.push(`the pounce stayed on the floor (highest y ${minY})`);
  const paws = (s) => s.bong.x + s.bong.dir * 6;
  if (Math.abs(paws(snap(g)) - p.x) > 6) out.push(`her paws landed at ${Math.round(paws(snap(g)))} for a dot at ${p.x}`);
  if (snap(g).laser.y < 154 || snap(g).laser.y > 165) out.push(`the dot left Bông's strip of floor (y ${snap(g).laser.y})`);
  if (lasers(g).length !== 1) out.push(`first pounce reported ${lasers(g).length}× (want once)`);
  // drag the dot to the other side: after it again, still one report a session
  const p2 = { x: p.x < 120 ? p.x + 70 : p.x - 70, y: 172 };
  g.pointer("pointermove", p2);
  if (snap(g).laser.x !== p2.x || snap(g).laser.y !== p2.y - 10) out.push(`the dot did not follow just above the finger (${snap(g).laser.x}, ${snap(g).laser.y} for ${p2.x}, ${p2.y})`);
  if (!g.until((s) => s.bong.phase === "pin" && Math.abs(paws(s) - p2.x) <= 6, 8000)) out.push("she did not chase the dot to its new place");
  if (lasers(g).length !== 1) out.push(`a second pounce reported again (${lasers(g).length})`);
  // let go: the dot is gone, the click after it is swallowed, she looks round, then she is free again
  const k0 = snap(g).khanh.targetX;
  g.pointer("pointerup", p2);
  g.tap(p2);
  if (snap(g).khanh.targetX !== k0) out.push(`the click after letting go sent Khánh to the floor (${k0} → ${snap(g).khanh.targetX})`);
  if (snap(g).laser.on) out.push("the dot stayed on after the finger left");
  g.run(100);
  if (snap(g).bong.phase !== "search") out.push(`let go: Bông ${snap(g).bong.phase} (want looking round for it)`);
  if (!g.until((s) => s.bong.mode === "free", 4000)) out.push("she never stopped looking for the dot");
  // a quick tap on the floor still sends Khánh there, no dot
  settle(g);
  p = floorAway(snap(g), 40);
  g.pointer("pointerdown", p);
  g.run(120);
  g.pointer("pointerup", p);
  g.tap(p);
  const want = Math.max(76, Math.min(182, Math.round(p.x)));
  if (snap(g).khanh.targetX !== want) out.push(`a quick floor tap no longer sends Khánh (target ${snap(g).khanh.targetX}, want ${want})`);
  g.run(800);
  if (snap(g).laser.on || snap(g).bong.toy === "laser") out.push("a quick tap on the floor lit the dot");
  // a finger that moves before the half second (scrolling the page): no dot
  settle(g);
  p = floorAway(snap(g));
  g.pointer("pointerdown", p);
  g.run(150);
  g.pointer("pointermove", { x: p.x, y: p.y - 10 });
  g.run(800);
  if (snap(g).laser.on) out.push("a finger that moved first (a scroll) still lit the dot");
  g.pointer("pointerup", { x: p.x, y: p.y - 10 });
  // the hold takes as long at 120 Hz
  const holdMs = {};
  for (const hz of [60, 120]) {
    const h = make({ at: [10, 0], seed: 4 });
    h.run(300, hz);
    settle(h, hz);
    const q = floorAway(snap(h));
    let t0 = null, t1 = null;
    h.hook = (s, now) => { if (t0 === null) t0 = now; if (t1 === null && s.laser.on) t1 = now; };
    h.pointer("pointerdown", q);
    h.run(1000, hz);
    holdMs[hz] = t1 - t0;
  }
  if (!(holdMs[60] >= 450 && holdMs[60] <= 560 && Math.abs(holdMs[60] - holdMs[120]) <= 20)) out.push(`hold before the dot: ${holdMs[60]} ms at 60 Hz vs ${holdMs[120]} at 120 Hz (want 0.5 s both)`);
  // not at bedtime (Bông asleep)
  const night = make({ at: [23, 30], seed: 4 });
  night.run(300);
  night.pointer("pointerdown", { x: 140, y: 182 });
  night.run(900);
  if (snap(night).laser.on) out.push("the dot came on at bedtime");
  // the page scrolls until the dot is on; the dot is drawn; nothing pays
  const room = read("js/room.js");
  if (!/touchmove", \(e\) => \{ if \(drag\.active && \(drag\.target !== "floor" \|\| drag\.fired\)/.test(room)) out.push("a finger on the floor blocks scrolling before the dot is on");
  if (!/drawLaserDot\(\);\s*drawParticles\(\);/.test(room)) out.push("the dot is not drawn");
  const app = read("js/app.js");
  const branch = app.slice(app.indexOf('} else if (who === "bongGesture") {'), app.indexOf('} else if (who === "secret") {'));
  if (!branch || /addRewards|state\.candy/.test(branch)) out.push("the Bông gesture lines pay something");
  if (!((data.bongGestureLines || {}).laser || []).length) out.push("bongGestureLines.laser missing");
  return out;
})());
check("Bông's body: a tap on her head / chin / tail gets its own scene; on her back a hand on her belly is a trap (clasp, kick, dash off); still the one pet tap, nothing new pays (60 Hz = 120 Hz)", (() => {
  const out = [];
  const make = roomHarness.make;
  const snap = (g) => g.R.snapshot();
  const settle = (g, hz = 60) => g.until((s) => s.bong.mode === "free" && s.bong.state === "idle" && s.bong.y === 164 && s.bong.x >= 80 && s.bong.x <= 160, 90000, hz);
  const bongTaps = (g, from) => g.taps.slice(from).filter((t) => t.who === "bong");
  let g = make({ at: [10, 0], seed: 4 });
  g.run(300);
  // head / chin / tail, then the old pet on her back (the default tap point)
  for (const [part, dx, dy, look] of [["head", 0, -11, "headPet"], ["chin", 0, -6, "chin"], ["tail", -9, -6, "annoyed"], ["back", 0, -4, "happy"]]) {
    if (!settle(g)) { out.push(`Bông never stood still before the ${part} tap`); break; }
    const b = snap(g).bong;
    const n = g.taps.length;
    g.tap({ x: b.x + dx * (b.dir >= 0 ? 1 : -1), y: b.y + dy });
    const t = bongTaps(g, n);
    if (t.length !== 1) { out.push(`a tap on her ${part} reported ${t.length} pets`); continue; }
    if ((t[0].part || "back") !== part) out.push(`a tap on her ${part} reported part "${t[0].part}"`);
    if (t[0].asleep) out.push(`a tap on her ${part} said she was asleep`);
    if (snap(g).bong.state !== look) out.push(`after the ${part} tap she looks "${snap(g).bong.state}" (want "${look}")`);
    if (part === "tail") {
      g.run(800);
      if (Math.abs(snap(g).bong.x - b.x) > 0.5) out.push("touched on the tail she walked off before lashing it");
      g.run(3500);
      if (Math.abs(snap(g).bong.x - b.x) < 30) out.push(`touched on the tail she does not walk off (${b.x} → ${snap(g).bong.x})`);
    } else {
      g.run(1200);
      if (snap(g).bong.x !== b.x) out.push(`she walked away during the ${part} scene`);
      g.run(1500);
      if (snap(g).bong.state === look) out.push(`the ${part} scene never ends`);
    }
  }
  // on her back: rolls over where she stands, a tap on her belly = the trap, then she dashes off ≥ 50 px
  if (!settle(g)) out.push("Bông never stood still before rolling over");
  if (!g.R.startBongSecret("belly")) out.push("Bông would not roll onto her back on the open floor at 10:00");
  g.run(50);
  let s = snap(g).bong;
  if (s.toy !== "belly" || s.state !== "belly" || s.phase !== "roll") out.push(`rolled over: ${s.mode}/${s.toy}/${s.phase}/${s.state}`);
  if (g.R.startBongSecret("belly")) out.push("she rolled over again right away (want ≥ 60 s apart)");
  const x0 = s.x;
  let n = g.taps.length;
  g.tap({ x: x0 + 2, y: 159 });
  let t = bongTaps(g, n);
  if (t.length !== 1 || t[0].part !== "belly") out.push(`a tap on her belly reported ${JSON.stringify(t)}`);
  if (snap(g).bong.phase !== "trap") out.push(`a tap on her belly: phase ${snap(g).bong.phase} (want trap)`);
  g.run(600);
  if (snap(g).bong.state !== "trap" || snap(g).bong.x !== x0) out.push("the trap did not hold her in place, clasping and kicking");
  n = g.taps.length;
  g.tap({ x: x0 + 2, y: 159 });
  if (g.taps.length !== n) out.push("a tap mid-trap was reported again");
  if (!g.until((sn) => sn.bong.mode === "free", 6000)) out.push("she never got up after the trap");
  if (Math.abs(snap(g).bong.x - x0) < 50) out.push(`after the trap she did not dash off (${x0} → ${snap(g).bong.x})`);
  if (snap(g).bong.x < 64 || snap(g).bong.x > 179) out.push(`she dashed off the floor (${snap(g).bong.x})`);
  if (g.R.startBongSecret("belly")) out.push("back on her feet she rolled over again at once (want ≥ 60 s apart)");
  // left alone she rolls back over by herself after ~7 s, no trap
  g = make({ at: [15, 0], seed: 9 });
  g.run(300);
  settle(g);
  g.R.startBongSecret("belly");
  n = g.taps.length;
  let trapped = false;
  g.hook = (sn) => { if (sn.bong.phase === "trap") trapped = true; };
  if (!g.until((sn) => sn.bong.mode === "free", 9000)) out.push("left alone on her back she never rolls back over");
  g.hook = null;
  if (trapped || g.taps.length !== n) out.push("left alone she still sprang the trap");
  // the trap lasts as long at 120 Hz
  const trapMs = {};
  for (const hz of [60, 120]) {
    const h = make({ at: [10, 0], seed: 4 });
    h.run(300, hz);
    settle(h, hz);
    h.R.startBongSecret("belly");
    h.run(100, hz);
    let a = null, z = null;
    h.hook = (sn, now) => { if (a === null && sn.bong.phase === "trap") a = now; if (a !== null && z === null && sn.bong.phase === "run") z = now; };
    h.tap({ x: snap(h).bong.x + 2, y: 159 });
    h.run(3000, hz);
    trapMs[hz] = z - a;
  }
  if (!(trapMs[60] > 1200 && Math.abs(trapMs[60] - trapMs[120]) <= 20)) out.push(`trap length 60 Hz ${trapMs[60]} ms vs 120 Hz ${trapMs[120]} ms`);
  // she rolls over by herself now and then; never at bedtime
  let rolled = 0;
  for (let seed = 1; seed <= 4; seed++) {
    const h = make({ at: [10, 0], seed });
    h.run(300);
    if (h.until((sn) => sn.bong.toy === "belly", 300000)) rolled++;
  }
  if (rolled < 4) out.push(`Bông rolled onto her back by herself in ${rolled}/4 runs of 5 min`);
  const night = make({ at: [23, 30], seed: 4 });
  night.run(300);
  if (night.R.startBongSecret("belly")) out.push("she rolled onto her back at bedtime");
  // the app: the same pet (same rewards), a line per part, the room plays the part's scene instead of the hop
  const app = read("js/app.js");
  const pet = extractFunction(app, "handlePetBong");
  if (!/handlePetBong\(detail\.asleep, detail\.part, fresh\)/.test(app)) out.push("the app does not pass the touched part to handlePetBong");
  if (!/if \(!part\) RoomScene\.triggerBongHappy\(\)/.test(pet)) out.push("handlePetBong still makes her hop over the part's scene");
  if ((pet.match(/addRewards\(/g) || []).length !== 2 || !/addRewards\(10, 3\)/.test(pet) || !/addRewards\(3, 1\)/.test(pet)) out.push("petting Bông pays differently now");
  if (!/DATA\.bongPartLines\[part\]/.test(pet)) out.push("handlePetBong has no line per part");
  const pl = data.bongPartLines || {};
  ["head", "chin", "tail", "belly"].forEach((k) => { if ((pl[k] || []).length < 3) out.push(`bongPartLines.${k} has < 3 lines`); });
  return out;
})());
check("11:11 / 22:22: a tap on the wall clock or the window glass is a wish (awake: together, eyes shut; asleep: smiles), once per slot, nothing pays (60 Hz = 120 Hz)", (() => {
  const out = [];
  const make = roomHarness.make;
  const snap = (g) => g.R.snapshot();
  const allDecor = data.decorItems.map((d) => d.id);
  const clockTap = { x: 69, y: 66 };
  const glassTap = { x: 100, y: 50 };
  const wishes = (g) => g.taps.filter((t) => t.who === "secret" && /^wish/.test(t.kind));
  // a minute early the clock just tells the time
  let g = make({ at: [11, 10, 30], placed: allDecor });
  g.run(300);
  g.tap(clockTap);
  g.run(100);
  if (wishes(g).length || snap(g).scene.kind === "wish") out.push("a tap on the clock at 11:10 made a wish");
  if (!g.taps.some((t) => t.who === "clock")) out.push("the clock did not tell the time at 11:10");
  const wishMs = {};
  [60, 120].forEach((hz) => {
    g = make({ at: [11, 11, 2], placed: allDecor, seed: 4 });
    g.run(300);
    g.tap(hz === 60 ? clockTap : glassTap);
    g.run(50);
    if (snap(g).scene.kind !== "wish") return out.push(`a tap on the ${hz === 60 ? "clock" : "window"} at 11:11 did not start the wish (${snap(g).scene.kind})`);
    let shut = true, sparkles = 0, t0 = 0, t1 = 0;
    g.hook = (sn, now) => {
      if (sn.scene.kind !== "wish") return;
      if (sn.scene.phase === "wish") {
        if (!t0) t0 = now;
        t1 = now;
        if (sn.look.khanh[0] !== "wish" || sn.look.ngoc[0] !== "wish") shut = false;
      }
    };
    g.run(12000, hz);
    g.hook = null;
    wishMs[hz] = t1 - t0;
    if (!shut) out.push(`not both eyes shut / hands together through the wish at ${hz} Hz`);
    if (snap(g).scene.kind) out.push(`the wish never ended at ${hz} Hz`);
    const w = wishes(g).map((t) => `${t.kind}:${t.t}`).join(",");
    if (w !== "wish:11:11,wishDone:11:11") out.push(`the 11:11 wish reported ${w}`);
    // the same minute again: no second wish, the clock tells the time
    g.tap(clockTap);
    g.run(100);
    if (wishes(g).length !== 2 || snap(g).scene.kind === "wish") out.push("a second tap in the same minute made another wish");
  });
  if (Math.abs((wishMs[60] || 0) - (wishMs[120] || 0)) > 40 || !(wishMs[60] > 3500)) out.push(`the wish lasts ${wishMs[60]} ms at 60 Hz, ${wishMs[120]} ms at 120 Hz`);
  // 22:22, asleep: gold sparkles over the bed, both smile, they stay in bed; the clock without the decor is just wall
  g = make({ at: [22, 21, 50], placed: allDecor });
  g.run(500);
  g.until((sn) => sn.ngoc.mode === "sleep" && sn.khanh.mode === "sleep" && !sn.scene.kind, 20000);
  g.setTime(22, 22, 5);
  g.run(100);
  g.tap(glassTap);
  g.run(500);
  const sn = snap(g);
  if (sn.ngoc.mode !== "sleep" || sn.khanh.mode !== "sleep" || sn.scene.kind) out.push(`a wish at 22:22 got them up (${sn.ngoc.mode}, ${sn.khanh.mode}, ${sn.scene.kind})`);
  if (sn.ngoc.face !== "smile" || sn.khanh.face !== "smile") out.push(`asleep at 22:22 they do not smile (${sn.ngoc.face}, ${sn.khanh.face})`);
  if (!(sn.secret.wish.bedFx > 0)) out.push("no sparkles over the bed at 22:22");
  if (wishes(g).map((t) => `${t.kind}:${t.t}`).join(",") !== "wishAsleep:22:22") out.push(`the 22:22 wish reported ${JSON.stringify(wishes(g))}`);
  g = make({ at: [11, 11, 2], placed: [] });
  g.run(300);
  g.tap(clockTap);
  g.run(50);
  if (snap(g).scene.kind === "wish") out.push("an empty wall (no clock) made a wish");
  if (!/state === "wish"/.test(sprites.slice(sprites.indexOf("function drawKhanh"), sprites.indexOf("function torchLens")))) out.push("drawKhanh has no wish pose");
  return out;
})());
check("Chú Cuội: on a full-moon night three quick taps on the moon bring it close with the banyan and Chú Cuội on it, then it drifts back (60 Hz = 120 Hz); nothing pays", (() => {
  const out = [];
  const make = roomHarness.make;
  const snap = (g) => g.R.snapshot();
  const FULL = { age: 14.8, phase: 0.5, lit: 1 };
  const moonTap = { x: 143, y: 37 };
  const said = (g) => g.taps.filter((t) => t.who === "secret" && /^cuoi/.test(t.kind)).map((t) => t.kind).join(",");
  const tapThrice = (g, gapMs = 300) => { for (let i = 0; i < 3; i++) { g.tap(moonTap); g.run(gapMs); } };
  const shownMs = {};
  [60, 120].forEach((hz) => {
    const g = make({ at: [20, 30], moon: FULL });
    g.run(500);
    g.tap(moonTap);
    g.run(300);
    g.tap(moonTap);
    g.run(300);
    if (snap(g).secret.cuoi.timer) out.push("two taps on the moon brought Chú Cuội");
    g.tap(moonTap);
    let first = 0, last = 0;
    g.hook = (sn, now) => { if (sn.secret.cuoi.timer > 0) { if (!first) first = now; last = now; } };
    g.run(1000, hz);
    g.cells.clear();
    g.record();
    const v = snap(g).secret.cuoi.view;
    if (v.k !== 1 || v.r !== 13) out.push(`1 s after the third tap the moon is not close (k ${v.k}, r ${v.r})`);
    const inPane = (set) => [...set].every((c) => { const x = c % 240, y = Math.floor(c / 240); return x >= 122 && x < 158 && y >= 24 && y < 57; });
    ["closeMoon", "cuoi"].forEach((k) => {
      const set = g.cells.get(`sky:${k}`);
      if (!set) out.push(`no ${k} drawn while Chú Cuội shows`);
      else if (!inPane(set)) out.push(`${k} paints outside the top-right window pane`);
    });
    if (g.cells.get("sky:moon")) out.push("the small moon is still drawn while it is close");
    g.run(9000, hz);
    g.hook = null;
    shownMs[hz] = last - first;
    if (snap(g).secret.cuoi.timer) out.push(`Chú Cuội never went away at ${hz} Hz`);
    if (said(g) !== "cuoi") out.push(`Chú Cuội reported ${said(g)}`);
  });
  if (Math.abs((shownMs[60] || 0) - (shownMs[120] || 0)) > 40 || !(shownMs[60] > 6000)) out.push(`Chú Cuội shows ${shownMs[60]} ms at 60 Hz, ${shownMs[120]} ms at 120 Hz`);
  // slow taps, a moon that is not full, daytime, rain: nothing
  let g = make({ at: [20, 30], moon: FULL });
  g.run(500);
  tapThrice(g, 3000);
  if (snap(g).secret.cuoi.timer || said(g)) out.push("taps 3 s apart brought Chú Cuội");
  [[{ at: [20, 30], moon: { age: 9, phase: 0.3, lit: 0.6 } }, "a gibbous moon"], [{ at: [12, 0], moon: FULL }, "daytime"],
   [{ at: [20, 30], moon: FULL, weather: { isRaining: true, code: 61 } }, "rain"]].forEach(([opts, what]) => {
    g = make(opts);
    g.run(500);
    tapThrice(g);
    if (snap(g).secret.cuoi.timer || said(g)) out.push(`three taps on the moon brought Chú Cuội (${what})`);
  });
  // asleep: he mumbles, they stay in bed
  g = make({ at: [23, 30], moon: FULL });
  g.run(500);
  tapThrice(g);
  g.run(500);
  if (said(g) !== "cuoiAsleep" || snap(g).ngoc.mode !== "sleep" || snap(g).khanh.mode !== "sleep") out.push(`asleep, Chú Cuội: ${said(g)}, ${snap(g).ngoc.mode} / ${snap(g).khanh.mode}`);
  // reduced motion: no growing, simply close at once
  g = make({ at: [20, 30], moon: FULL, reduceMotion: true });
  g.run(500);
  tapThrice(g, 100);
  g.run(20);
  if (snap(g).secret.cuoi.view.k !== 1) out.push("under reduced motion the moon grows instead of simply being close");
  return out;
})());
check("milestone secrets in the room: the selfie on a 100th day, the cupcake on the 11th, nothing pays", (() => {
  const out = [];
  const make = roomHarness.make;
  const snap = (g) => g.R.snapshot();
  const allDecor = data.decorItems.map((d) => d.id);
  const DAYS = { kind: "days", n: 300, key: "d300" };
  const MONTH = { kind: "month", n: 10, key: "m10" };
  const secrets = (g) => g.taps.filter((t) => t.who === "secret");
  // an ordinary day: the ribbon and the balloons are not there to tap
  let g = make({ at: [10, 0], placed: allDecor });
  g.run(300);
  g.tap({ x: 120, y: 10 });
  g.tap({ x: 14, y: 70 });
  g.run(100);
  if (snap(g).scene.kind || secrets(g).length) out.push("the milestone ribbon / balloons answer a tap on an ordinary day");
  // a 100th day: the balloons (or the ribbon) start the selfie at once; three flashes, both facing the viewer, same
  // length at 60 and 120 Hz; it reports the selfie once with the number of days
  const shootMs = {};
  [60, 120].forEach((hz) => {
    g = make({ at: [10, 0], placed: allDecor, milestone: DAYS, seed: 5 });
    g.run(300);
    g.tap(hz === 60 ? { x: 14, y: 70 } : { x: 120, y: 10 });
    g.run(50);
    if (snap(g).scene.kind !== "selfie") return out.push(`a tap on the ${hz === 60 ? "balloons" : "ribbon"} on a 100th day did not start the selfie (${snap(g).scene.kind})`);
    let flashes = 0, last = 0, posed = 0, first = 0, end = 0;
    g.hook = (sn, now) => {
      if (sn.scene.flash === 8 && last !== 8) flashes++;
      last = sn.scene.flash;
      if (sn.scene.kind === "selfie" && sn.scene.phase === "shoot") {
        if (!first) first = now;
        end = now;
        if (sn.look.khanh[1].prop === "selfie" && sn.look.ngoc[0] === "pose" && sn.ngoc.x > sn.khanh.x) posed++;
      }
    };
    g.run(20000, hz);
    g.hook = null;
    shootMs[hz] = end - first;
    if (flashes !== 3) out.push(`the selfie flashed ${flashes} times at ${hz} Hz, want 3`);
    if (!posed) out.push(`no phone up / V sign during the selfie at ${hz} Hz`);
    if (snap(g).scene.kind) out.push(`the selfie never ended at ${hz} Hz`);
    const s = secrets(g);
    if (s.length !== 1 || s[0].kind !== "selfie" || s[0].n !== 300) out.push(`the selfie reported ${JSON.stringify(s)}`);
  });
  if (Math.abs((shootMs[60] || 0) - (shootMs[120] || 0)) > 40 || !(shootMs[60] > 4000)) out.push(`the selfie lasts ${shootMs[60]} ms at 60 Hz, ${shootMs[120]} ms at 120 Hz`);
  // at bedtime the balloons only get a line: they stay in bed
  g = make({ at: [23, 30], placed: allDecor, milestone: DAYS });
  g.run(500);
  g.tap({ x: 14, y: 70 });
  g.run(300);
  if (snap(g).scene.kind || snap(g).ngoc.mode !== "sleep" || snap(g).khanh.mode !== "sleep") out.push("a tap on the balloons at night got them out of bed");
  if (!secrets(g).some((t) => t.kind === "milestone" && t.n === 300)) out.push("a tap on the balloons at night says nothing");
  // the 11th: the ribbon → he brings a lit cupcake, she wishes (eyes shut, hands together), blows it out, they cheer
  const wishMs = {};
  [60, 120].forEach((hz) => {
    g = make({ at: [10, 0], placed: allDecor, milestone: MONTH, seed: 9 });
    g.run(300);
    g.tap({ x: 14, y: 70 });
    g.run(50);
    if (snap(g).scene.kind) out.push("the balloons answer a tap on the 11th (there are none)");
    g.tap({ x: 120, y: 10 });
    g.run(50);
    if (snap(g).scene.kind !== "candle") return out.push(`a tap on the ribbon on the 11th did not bring the cupcake (${snap(g).scene.kind})`);
    const phases = [];
    let litWish = true, litAfter = false, wishLook = true, cake = true, gapOk = true, tWish = 0, tCheer = 0;
    g.hook = (sn, now) => {
      const ph = sn.scene.kind === "candle" ? sn.scene.phase : "";
      if (ph && phases[phases.length - 1] !== ph) {
        phases.push(ph);
        if (ph === "wish") { tWish = now; if (Math.abs(sn.ngoc.x - sn.khanh.x - 30) > 0.01) gapOk = false; }
        if (ph === "cheer") tCheer = now;
      }
      if (ph === "wish") {
        if (!sn.secret.candleLit) litWish = false;
        if (sn.look.ngoc[0] !== "wish") wishLook = false;
      }
      if (ph === "cheer" && sn.secret.candleLit) litAfter = true;
      if (ph && ph !== "gather" && sn.look.khanh[1].prop !== "cupcake") cake = false;
    };
    g.run(20000, hz);
    g.hook = null;
    wishMs[hz] = tCheer - tWish;
    if (phases.join(">") !== "gather>wish>blow>cheer") out.push(`the cupcake went ${phases.join(">")} at ${hz} Hz`);
    if (!litWish || litAfter) out.push(`the candle: lit while she wishes ${litWish}, still lit after she blew ${litAfter}`);
    if (!wishLook) out.push("Ngọc does not make a wish (eyes shut, hands together) while the candle burns");
    if (!cake) out.push("Khánh is not holding the cupcake through the scene");
    if (!gapOk) out.push("Ngọc is not 30 px to his right when she makes the wish");
    if (snap(g).scene.kind || snap(g).secret.candleLit) out.push("the cupcake scene never ended / left the candle burning");
    const s = secrets(g).map((t) => `${t.kind}:${t.n}`).join(",");
    if (s !== "candle:10,candleDone:10") out.push(`the cupcake reported ${s}`);
  });
  if (Math.abs((wishMs[60] || 0) - (wishMs[120] || 0)) > 40 || !(wishMs[60] > 2500)) out.push(`wish → cheer takes ${wishMs[60]} ms at 60 Hz, ${wishMs[120]} ms at 120 Hz`);
  // a second tap does not start it again
  g = make({ at: [10, 0], placed: allDecor, milestone: MONTH });
  g.run(300);
  g.tap({ x: 120, y: 10 });
  g.until((sn) => sn.scene.phase === "wish", 10000);
  g.run(1000);
  const tBefore = snap(g).scene.timer;
  g.tap({ x: 120, y: 10 });
  g.run(50);
  if (snap(g).scene.phase !== "wish" || snap(g).scene.timer <= tBefore || secrets(g).filter((t) => t.kind === "candle").length !== 1) out.push(`a second tap on the ribbon restarted the cupcake (${snap(g).scene.phase}, step ${snap(g).scene.timer} after ${tBefore})`);
  // static: drawn by the room, never paid by app.js
  if (!/drawMilestoneDecor\(milestoneNow\)/.test(room)) out.push("the room does not draw the milestone decor");
  const branch = (extractFunction(app, "speakRoomMoment").match(/who === "secret"\) \{[\s\S]*?\} else if/) || [""])[0];
  if (!branch) out.push("speakRoomMoment has no secret branch");
  if (/addRewards|candy|addXP/.test(branch)) out.push("a secret line pays");
  return out;
})());

check("bedtime: asleep at night, sleepy pokes add up, cuddle in bed, morning stretch (60 Hz = 120 Hz)", (() => {
  const { make } = roomHarness;
  const out = [];
  const snap = (g) => g.R.snapshot();

  // Opened at 23:30: everyone is already in bed
  let g = make({ at: [23, 30] });
  g.run(200);
  let s = snap(g);
  if (!s.bedtime) out.push("23:30 is not bedtime");
  if (s.ngoc.mode !== "sleep" || s.khanh.mode !== "sleep" || s.bong.mode !== "sleep") out.push(`at 23:30 modes are ${s.ngoc.mode}/${s.khanh.mode}/${s.bong.mode}, want all asleep`);
  if (s.ngoc.face !== "sleep") out.push(`a sleeping Ngọc shows "${s.ngoc.face}"`);

  // Taps less than 8 s apart: drowsy (1) → grumpy (2) → turns over (3), capped at 3; each reports asleep + level
  const faces = [];
  for (let i = 0; i < 4; i++) { g.tapWho("ngoc"); faces.push(snap(g).ngoc.face); g.run(1000); }
  const levels = g.taps.filter((x) => x.who === "ngoc").map((x) => `${x.asleep ? "asleep" : "awake"}:${x.level}`);
  if (levels.join() !== "asleep:1,asleep:2,asleep:3,asleep:3") out.push(`tap levels ${levels.join()} (want asleep:1,2,3,3)`);
  if (faces.join() !== "drowsy,grumpy,away,away") out.push(`faces after taps ${faces.join()} (want drowsy,grumpy,away,away)`);
  g.run(9000);
  if (snap(g).ngoc.face !== "sleep" || snap(g).ngoc.mode !== "sleep") out.push(`9 s after the last tap Ngọc is ${snap(g).ngoc.mode}/${snap(g).ngoc.face}, want back asleep`);
  g.tapWho("ngoc");
  if (g.taps[g.taps.length - 1].level !== 1) out.push(`a tap 9 s later is level ${g.taps[g.taps.length - 1].level}, want 1 (calmed down)`);
  g.run(10000);
  g.tapWho("khanh");
  const kt = g.taps[g.taps.length - 1];
  if (kt.who !== "khanh" || !kt.asleep || kt.level !== 1) out.push(`tapping sleeping Khánh reported ${JSON.stringify(kt)}`);
  if (snap(g).khanh.mode !== "sleep") out.push("a tap woke Khánh up (he should stay in bed)");
  g.tapWho("bong");
  const bt = g.taps[g.taps.length - 1];
  if (bt.who !== "bong" || !bt.asleep) out.push(`tapping curled-up Bông reported ${JSON.stringify(bt)}`);

  // The drowsy face lasts 2.5 s whatever the display rate
  for (const hz of [60, 120]) {
    const h = make({ at: [23, 30] });
    h.run(200, hz);
    h.tapWho("khanh");
    h.run(2000, hz);
    const at2 = snap(h).khanh.face;
    h.run(1000, hz);
    const at3 = snap(h).khanh.face;
    if (at2 !== "drowsy" || at3 !== "sleep") out.push(`${hz} Hz: drowsy face at 2 s = ${at2}, at 3 s = ${at3} (want drowsy, then asleep)`);
  }

  // "Ôm anh" with both asleep: a cuddle in bed (nobody gets up), then they smile in their sleep
  g = make({ at: [23, 30] });
  g.run(200);
  g.R.triggerHug();
  g.run(1000);
  s = snap(g);
  if (s.ngoc.mode !== "sleep" || s.khanh.mode !== "sleep") out.push(`night hug got them up: ${s.ngoc.mode}/${s.khanh.mode}`);
  if (s.bedHug.t !== 1 || !(s.bedHug.timer > 0)) out.push(`night hug: t ${s.bedHug.t}, timer ${s.bedHug.timer} after 1 s (want t 1, running)`);
  if (s.ngoc.face !== "smile" || s.khanh.face !== "smile") out.push(`night hug faces ${s.ngoc.face}/${s.khanh.face}, want smile`);
  g.run(5000);
  s = snap(g);
  if (s.bedHug.t !== 0 || s.bedHug.timer !== 0) out.push(`cuddle still on after 6 s (t ${s.bedHug.t}, timer ${s.bedHug.timer})`);
  if (s.ngoc.face !== "smile") out.push(`right after the cuddle Ngọc shows "${s.ngoc.face}", want a sleepy smile`);
  g.run(3000);
  if (snap(g).ngoc.face !== "sleep") out.push("the after-cuddle smile never ends");
  // a tap ends a cuddle
  g.R.triggerHug();
  g.run(500);
  g.tapWho("ngoc");
  g.run(500);
  if (snap(g).bedHug.timer !== 0) out.push("tapping Ngọc during a cuddle did not end it");

  // 21:59:50 → at 22:00 she walks to bed and they all fall asleep; same timing at 60 and 120 Hz (a window over the
  // room: no "Ngọc sợ ma" bed check, the plain walk to bed — the bed check has its own test)
  const asleepAt = {};
  for (const hz of [60, 120]) {
    const h = make({ at: [21, 59, 50], modal: { open: true } });
    h.run(500, hz);
    if (snap(h).ngoc.mode === "sleep") out.push(`${hz} Hz: Ngọc asleep before 22:00`);
    let first = null;
    const seen = new Set();
    h.hook = (sn, now) => { seen.add(sn.ngoc.mode); if (first === null && sn.ngoc.mode === "sleep" && sn.khanh.mode === "sleep" && sn.bong.mode === "sleep") first = now; };
    h.run(40000, hz);
    if (first === null) out.push(`${hz} Hz: not everyone was asleep 30 s after 22:00`);
    else asleepAt[hz] = first;
    if (!seen.has("toBed")) out.push(`${hz} Hz: Ngọc never walked to bed (went straight to sleep)`);
  }
  if (asleepAt[60] && asleepAt[120] && Math.abs(asleepAt[60] - asleepAt[120]) > 500) out.push(`falling asleep takes ${asleepAt[60]} vs ${asleepAt[120]} ms at 60 / 120 Hz`);

  // A hug asked while she is still walking to bed waits and becomes the cuddle once both are in bed (plain walk: a window
  // over the room until she is on her way, so no bed check)
  g = make({ at: [21, 59, 58], modal: { open: true } });
  for (let i = 0; i < 300 && !(snap(g).khanh.mode === "sleep" && snap(g).ngoc.mode === "toBed"); i++) g.run(100);
  if (snap(g).khanh.mode !== "sleep" || snap(g).ngoc.mode !== "toBed") out.push(`never saw Khánh in bed while Ngọc walked there (${snap(g).ngoc.mode}/${snap(g).khanh.mode})`);
  else {
    g.R.triggerHug();
    let cuddled = false;
    g.hook = (sn) => { if (sn.bedHug.timer > 0 && sn.ngoc.mode === "sleep") cuddled = true; };
    g.run(30000);
    if (!cuddled) out.push("a hug asked while Ngọc walked to bed never became the cuddle");
  }

  // 06:00 they get up: stretch by the bed, then back to the day
  g = make({ at: [5, 59, 55] });
  g.run(200);
  const modes = { ngoc: new Set(), khanh: new Set() };
  g.hook = (sn) => { modes.ngoc.add(sn.ngoc.mode); modes.khanh.add(sn.khanh.mode); };
  g.run(15000);
  if (!modes.ngoc.has("stretch") || !modes.khanh.has("stretch")) out.push(`waking at 06:00 Ngọc/Khánh did ${[...modes.ngoc]}/${[...modes.khanh]}, want a stretch`);
  s = snap(g);
  if (s.ngoc.mode === "sleep" || s.khanh.mode !== "free" || s.bong.mode === "sleep") out.push(`at 06:00:15 modes are ${s.ngoc.mode}/${s.khanh.mode}/${s.bong.mode}`);

  // Opened at 07:30: stretching by the bed; opened at 10:00 or 21:00: no stretch, not in bed
  g = make({ at: [7, 30] });
  g.run(100);
  s = snap(g);
  if (s.ngoc.mode !== "stretch" || s.khanh.mode !== "stretch") out.push(`opened at 07:30: ${s.ngoc.mode}/${s.khanh.mode}, want stretching`);
  for (const at of [[10, 0], [21, 0]]) {
    g = make({ at });
    g.run(100);
    s = snap(g);
    if (s.ngoc.mode === "stretch" || s.ngoc.mode === "sleep" || s.khanh.mode !== "free") out.push(`opened at ${at.join(":")}: ${s.ngoc.mode}/${s.khanh.mode}`);
  }

  // Coming back to the app after 22:00 puts them straight into bed
  g = make({ at: [20, 0] });
  g.run(100);
  g.setTime(23, 10);
  g.comeBack();
  g.run(100);
  if (snap(g).ngoc.mode !== "sleep" || snap(g).khanh.mode !== "sleep") out.push("coming back to the app at 23:10 did not put them in bed");
  return out;
})());

check("bedtime: sleepers, cuddle and curled-up Bông clear of all decor; bedside spots clear of the cat bed", (() => {
  const { make } = roomHarness;
  const out = [];
  const allDecor = data.decorItems.map((d) => d.id);
  const overlap = (cells, a, b) => {
    const A = cells.get(a);
    const B = cells.get(b);
    if (!A || !B) return 0;
    let n = 0;
    A.forEach((c) => { if (B.has(c)) n++; });
    return n;
  };
  for (const seed of [3, 4]) {
    const g = make({ at: [23, 30], placed: allDecor, seed });
    g.run(300);
    g.record(); // asleep
    g.tapWho("ngoc"); g.tapWho("ngoc"); g.tapWho("ngoc");
    g.tapWho("khanh"); g.tapWho("khanh"); g.tapWho("khanh");
    g.record(); // turned over
    g.run(9000);
    g.R.triggerHug();
    g.run(1000);
    g.record(); // cuddle
    const spot = g.R.snapshot().bong.spot;
    if (!g.cells.get("bed") || !g.cells.get("bong")) { out.push("the bed scene drew nothing"); continue; }
    if (g.cells.has("decor:teddy")) out.push("the teddy is drawn on the shelf while Ngọc cuddles it in bed");
    allDecor.filter((id) => id !== "teddy").forEach((id) => {
      const n = overlap(g.cells, "bed", `decor:${id}`);
      if (n) out.push(`sleepers / cuddle overlap ${id} on ${n} px`);
      if (!(spot === "catBed" && id === "bong_bed")) {
        const m = overlap(g.cells, "bong", `decor:${id}`);
        if (m) out.push(`curled-up Bông (${spot}) overlaps ${id} on ${m} px`);
      }
    });
  }
  // Morning stretch with every decor placed: their feet must not stand on Bông's bed, the bean bag or the tea table
  const g = make({ at: [7, 30], placed: allDecor });
  g.run(100);
  g.record();
  const feet = (who) => {
    const c = g.cells.get(`stand:${who}`);
    if (!c) return new Set();
    const maxY = Math.max(...[...c].map((i) => Math.floor(i / 240)));
    return new Set([...c].filter((i) => Math.floor(i / 240) >= maxY - 2));
  };
  ["ngoc", "khanh"].forEach((who) => {
    const f = feet(who);
    if (!f.size) out.push(`${who} not drawn standing at 07:30`);
    ["bong_bed", "bean_bag", "tea_table"].forEach((id) => {
      const d = g.cells.get(`decor:${id}`);
      const n = d ? [...f].filter((i) => d.has(i)).length : 0;
      if (n) out.push(`${who}'s feet stand on ${id} (${n} px) while stretching by the bed`);
    });
  });
  return out;
})());

check("bedtime: sleepy pokes, cuddles and Bông asleep pay nothing new; lines exist", (() => {
  const out = [];
  const sl = data.sleepLines || {};
  ["ngoc", "khanh"].forEach((who) => {
    const tiers = sl[who];
    if (!Array.isArray(tiers) || tiers.length !== 3 || tiers.some((t) => !Array.isArray(t) || t.length < 2)) out.push(`sleepLines.${who} needs 3 tiers of ≥ 2 lines`);
  });
  ["hug", "bong"].forEach((k) => { if (!Array.isArray(sl[k]) || sl[k].length < 3) out.push(`sleepLines.${k} needs ≥ 3 lines`); });
  const all = [].concat(...["ngoc", "khanh"].map((w) => [].concat(...(sl[w] || []))), sl.hug || [], sl.bong || []);
  if (new Set(all).size !== all.length) out.push("sleepLines has a duplicate line");
  const poke = extractFunction(app, "speakSleepyPoke");
  if (/addRewards|state\.candy|state\.xp|grant/.test(poke)) out.push("speakSleepyPoke pays a reward");
  const cb = app.slice(app.indexOf("RoomScene.init("), app.indexOf("RoomScene.init(") + 1500);
  const asleepBranch = cb.slice(cb.indexOf("detail.asleep"), cb.indexOf("} else if", cb.indexOf("detail.asleep")));
  if (!/speakSleepyPoke\(who, detail\.level\)/.test(asleepBranch)) out.push("tapping a sleeper does not go to speakSleepyPoke");
  if (/addRewards|speakKhanh|chat/i.test(asleepBranch)) out.push("tapping a sleeper still reaches a paying path");
  if (!/placed\.includes\("teddy"\) && ngoc\.mode !== "sleep"/.test(room)) out.push("room.js draws the shelf teddy while Ngọc has it in bed");
  return out;
})());

// Room activities (2026-12-03): tea, the bean bag, a stroll hand in hand, a photo, the mirror; Bông's toys; thunder;
// shy Ngọc; the clock, the goldfish, dancing to the vinyl; hot / cold weather props. Real room.js headless.
check("room activities: tea, bean bag, stroll, photo and mirror run their course and end (60 Hz = 120 Hz)", (() => {
  const { make } = roomHarness;
  const out = [];
  const allDecor = data.decorItems.map((d) => d.id);
  const snap = (g) => g.R.snapshot();

  // When each activity may start
  const can = (at, placed, kind) => make({ at, placed }).R.startActivity(kind);
  if (!can([15, 0], allDecor, "tea")) out.push("tea does not start at 15:00 with a tea table");
  if (can([10, 0], allDecor, "tea")) out.push("tea starts at 10:00 (tea time is 14:00–17:00)");
  if (can([15, 0], ["bean_bag"], "tea")) out.push("tea starts without a tea table");
  if (can([15, 0], ["tea_table"], "beanbag")) out.push("the bean bag rest starts without a bean bag");
  if (can([21, 30], allDecor, "stroll")) out.push("a stroll starts at 21:30 (until 21:00)");
  if (can([20, 0], allDecor, "photo")) out.push("a photo starts at 20:00 (until 19:00)");
  if (can([23, 0], allDecor, "beanbag")) out.push("an activity starts at bedtime");

  // Tea with every decor placed: Khánh pours at the table (teapot in his hand), then they sit on the bean bag with mugs
  const teaEnd = {};
  for (const hz of [60, 120]) {
    const g = make({ at: [15, 0], placed: allDecor, seed: 5 });
    g.run(300, hz);
    g.R.startActivity("tea");
    const phases = new Set();
    let teapot = false;
    let mugs = false;
    let start = g.clock.now;
    let end = null;
    g.hook = (sn, now) => {
      if (sn.scene.kind === "tea") phases.add(sn.scene.phase);
      if (sn.scene.phase === "pour" && sn.look.khanh[1].prop === "teapot") teapot = true;
      if (sn.scene.phase === "sit" && sn.scene.seated) mugs = true;
      if (end === null && phases.size && !sn.scene.kind) end = now;
    };
    g.run(40000, hz);
    if (["gather", "pour", "serve", "sit"].some((p) => !phases.has(p))) out.push(`${hz} Hz tea phases: ${[...phases]}`);
    if (!teapot) out.push(`${hz} Hz: Khánh holds no teapot while pouring`);
    if (!mugs) out.push(`${hz} Hz: they never sat down on the bean bag for tea`);
    if (end === null) out.push(`${hz} Hz: tea never ended`);
    else teaEnd[hz] = end - start;
    const s = snap(g);
    if (s.khanh.mode !== "free" || !["wander", "toBong", "toShelf", "toWindow", "pet", "read"].includes(s.ngoc.mode)) out.push(`${hz} Hz after tea: ${s.khanh.mode}/${s.ngoc.mode}`);
  }
  if (teaEnd[60] && teaEnd[120] && Math.abs(teaEnd[60] - teaEnd[120]) > 400) out.push(`tea lasts ${teaEnd[60]} vs ${teaEnd[120]} ms at 60 / 120 Hz`);
  // Tea without a bean bag: they drink standing, mugs in hand (Khánh's and Ngọc's)
  let g = make({ at: [15, 0], placed: ["tea_table", "couple_mugs"] });
  g.run(300);
  g.R.startActivity("tea");
  if (!g.until((s) => s.scene.phase === "drink", 20000)) out.push("tea without a bean bag never reached drinking");
  else {
    const s = snap(g);
    if (s.look.khanh[1].prop !== "mug" || s.look.ngoc[1].prop !== "mug") out.push(`drinking tea props ${s.look.khanh[1].prop}/${s.look.ngoc[1].prop}, want mugs`);
    if (s.look.khanh[1].mug !== "#4EA8DE" || s.look.ngoc[1].mug !== "#FF758F") out.push("with the couple mugs placed they don't drink from them");
  }

  // A stroll: hand in hand, she stays 22 px to his right while they walk, then they let go
  g = make({ at: [10, 0], placed: allDecor, seed: 6 });
  g.run(300);
  g.R.startActivity("stroll");
  let held = 0;
  let apart = 0;
  g.hook = (sn) => {
    if (sn.scene.kind === "stroll" && sn.scene.phase !== "gather") {
      held++;
      if (sn.look.khanh[0] !== "hold" || sn.look.ngoc[0] !== "hold" || Math.abs(sn.ngoc.x - sn.khanh.x - 22) > 0.01) apart++;
    }
  };
  g.run(60000);
  if (held < 200) out.push(`the stroll lasted ${held} steps hand in hand`);
  if (apart) out.push(`${apart} steps of the stroll not hand in hand / not side by side`);
  if (snap(g).scene.kind) out.push("the stroll never ended");

  // A photo: two flashes, Ngọc poses facing him
  g = make({ at: [10, 0], placed: allDecor, seed: 7 });
  g.run(300);
  g.R.startActivity("photo");
  let flashes = 0;
  let posed = false;
  let lastFlash = 0;
  g.hook = (sn) => {
    if (sn.scene.flash === 8 && lastFlash !== 8) flashes++;
    lastFlash = sn.scene.flash;
    if (sn.scene.phase === "shoot" && sn.look.ngoc[0] === "pose" && sn.look.khanh[1].prop === "camera") posed = true;
  };
  g.run(30000);
  if (flashes !== 2) out.push(`the photo flashed ${flashes} times, want 2`);
  if (!posed) out.push("no pose + camera during the photo");

  // Every activity ends at 22:00, and "Ôm anh" interrupts one
  g = make({ at: [21, 59, 57], placed: allDecor });
  g.run(200);
  if (!g.R.startActivity("beanbag")) out.push("the bean bag rest does not start at 21:59");
  g.run(4000);
  if (snap(g).scene.kind) out.push("the bean bag rest goes on after 22:00 (it should end at once)");
  if (!g.until((s) => s.ngoc.mode === "sleep" && s.khanh.mode === "sleep", 40000)) out.push("after an activity at 22:00 they never went to bed");
  g = make({ at: [10, 0], placed: allDecor });
  g.run(300);
  g.R.startActivity("beanbag");
  g.until((s) => s.scene.phase === "sit", 20000);
  g.R.triggerHug();
  g.run(100);
  if (snap(g).scene.kind || !["toKhanh", "hug"].includes(snap(g).ngoc.mode)) out.push(`"Ôm anh" on the bean bag: scene ${snap(g).scene.kind}, Ngọc ${snap(g).ngoc.mode}`);

  // New clothes → off to the mirror once nothing covers the room; the reflection is drawn; she stands clear of the table
  g = make({ at: [10, 0], placed: allDecor, worn: { ngoc: "n_aodai" } });
  g.run(300);
  g.R.showOutfit("ngoc");
  if (!g.until((s) => s.scene.kind === "mirror" && s.scene.phase === "admire", 30000)) out.push("a new outfit never brought her to the mirror");
  else {
    const t = g.taps[g.taps.length - 1];
    if (t.who !== "mirror" || t.person !== "ngoc") out.push(`mirror moment reported ${JSON.stringify(t)}`);
    g.cells.clear();
    g.record();
    if (!g.cells.get("reflection")) out.push("no reflection in the mirror");
  }
  // Activities started on their own, now and then (cooldown 60 s between two)
  g = make({ at: [15, 0], placed: allDecor, seed: 9 });
  const started = [];
  let prevKind = "";
  g.hook = (sn, now) => { if (sn.scene.kind && sn.scene.kind !== prevKind) started.push({ kind: sn.scene.kind, now }); prevKind = sn.scene.kind; };
  g.run(6 * 60000);
  if (started.length < 2) out.push(`only ${started.length} activities started by themselves in 6 minutes`);
  for (let i = 1; i < started.length; i++) if (started[i].now - started[i - 1].now < 60000) out.push(`two activities ${started[i].now - started[i - 1].now} ms apart`);
  return out;
})());

check("room activities: nobody stands on decor, the seated couple and Bông's perch / lap clear of other decor", (() => {
  const { make } = roomHarness;
  const out = [];
  const allDecor = data.decorItems.map((d) => d.id);
  const feetOf = (cells, tag) => {
    const c = cells.get(tag);
    if (!c) return new Set();
    const maxY = Math.max(...[...c].map((i) => Math.floor(i / 240)));
    return new Set([...c].filter((i) => Math.floor(i / 240) >= maxY - 2));
  };
  const hits = (set, cells, id) => { const d = cells.get(`decor:${id}`); return d ? [...set].filter((i) => d.has(i)).length : 0; };
  const floorItems = ["bong_bed", "bean_bag", "tea_table", "mirror", "cat_tree", "plant"];
  const at = (g, pred, label) => { if (!g.until(pred, 60000)) { out.push(`never reached: ${label}`); return false; } g.cells.clear(); g.record(); return true; };
  // feet at each activity spot
  const spots = [
    ["tea", (s) => s.scene.phase === "pour", "pouring tea", ["khanh"]],
    ["photo", (s) => s.scene.phase === "shoot", "the photo", ["khanh", "ngoc"]],
    ["stroll", (s) => s.scene.phase === "walk", "the stroll", ["khanh", "ngoc"]]
  ];
  spots.forEach(([kind, pred, label, who]) => {
    const g = make({ at: [15, 0], placed: allDecor, seed: 2 });
    g.run(300);
    g.R.startActivity(kind);
    if (!at(g, pred, label)) return;
    who.forEach((w) => floorItems.forEach((id) => { const n = hits(feetOf(g.cells, `stand:${w}`), g.cells, id); if (n) out.push(`${w}'s feet on ${id} (${n} px) during ${label}`); }));
  });
  let g = make({ at: [10, 0], placed: allDecor });
  g.run(300);
  g.R.showOutfit("ngoc");
  if (at(g, (s) => s.scene.phase === "admire", "the mirror")) floorItems.forEach((id) => { const n = hits(feetOf(g.cells, "stand:ngoc"), g.cells, id); if (n) out.push(`Ngọc's feet on ${id} (${n} px) at the mirror`); });
  // seated on the bean bag (with Bông on her lap when she comes): only over the bean bag and the rug under it
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    g = make({ at: [10, 0], placed: allDecor, seed });
    g.run(300);
    g.R.startActivity("beanbag");
    if (!g.until((s) => s.scene.lap, 20000)) continue;
    g.run(500);
    g.cells.clear();
    g.record();
    allDecor.filter((id) => !["bean_bag", "rug"].includes(id)).forEach((id) => { const n = hits(g.cells.get("seat") || new Set(), g.cells, id); if (n) out.push(`the seated couple overlaps ${id} on ${n} px`); });
    break;
  }
  if (!g.R.snapshot().scene.lap) out.push("Bông never hopped onto Ngọc's lap (8 seeds)");
  // Bông napping on the cat tree: drawn curled on it, touching no other decor
  let napped = false;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    g = make({ at: [10, 0], placed: allDecor, seed });
    if (!g.until((s) => s.bong.toy === "tree" && s.bong.phase === "nap", 180000)) continue;
    napped = true;
    g.cells.clear();
    g.record();
    if (!g.cells.get("bong")) out.push("Bông on the cat tree is not drawn curled up");
    allDecor.filter((id) => id !== "cat_tree").forEach((id) => { const n = hits(g.cells.get("bong") || new Set(), g.cells, id); if (n) out.push(`Bông on the cat tree overlaps ${id} on ${n} px`); });
    break;
  }
  if (!napped) out.push("Bông never napped on the cat tree in 3 minutes (6 seeds)");
  return out;
})());

check("room reactions: thunder, shy Ngọc, wall clock, goldfish, dancing to the vinyl, Bông's toys, weather props", (() => {
  const { make } = roomHarness;
  const out = [];
  const allDecor = data.decorItems.map((d) => d.id);
  const snap = (g) => g.R.snapshot();
  const storm = { temp: 26, weatherCode: 95, isRaining: true };

  // Thunder by day: she jumps, then runs to Khánh for a hug; one line
  let g = make({ at: [16, 0], placed: allDecor, weather: storm, seed: 3 });
  const seen = new Set();
  g.hook = (sn) => seen.add(sn.ngoc.mode);
  g.run(12000);
  if (!seen.has("startle")) out.push("a thunderclap did not startle Ngọc");
  if (!seen.has("hug")) out.push("after the thunder she did not hug Khánh");
  const th = g.taps.filter((t) => t.who === "thunder");
  if (!th.length || th[0].asleep) out.push(`thunder by day reported ${JSON.stringify(th)}`);
  if (th.length > 1) out.push(`${th.length} thunder lines in 12 s (at most one every 3 min)`);
  // Thunder at night: a cuddle in bed, nobody gets up
  g = make({ at: [23, 30], placed: allDecor, weather: { temp: 22, weatherCode: 99, isRaining: true } });
  let cuddle = false;
  let up = false;
  g.hook = (sn) => { if (sn.bedHug.timer > 0) cuddle = true; if (sn.ngoc.mode !== "sleep" || sn.khanh.mode !== "sleep") up = true; };
  g.run(8000);
  if (!cuddle) out.push("thunder at night did not start a cuddle in bed");
  if (up) out.push("thunder at night got someone out of bed");
  if (!g.taps.some((t) => t.who === "thunder" && t.asleep)) out.push("thunder at night did not report asleep");
  // No storm, no claps; reduced motion draws no flash
  g = make({ at: [16, 0], weather: { temp: 26, weatherCode: 61, isRaining: true } });
  g.run(15000);
  if (g.taps.some((t) => t.who === "thunder")) out.push("thunder in plain rain");
  if (!/function drawLightning\(\) \{\s*if \(storm\.flash <= 0 \|\| calmMotion\(\)\) return;/.test(room)) out.push("lightning ignores prefers-reduced-motion");
  if (!/function drawFlashes\(\) \{\s*if \(calmMotion\(\)\) return;/.test(room)) out.push("room flashes ignore prefers-reduced-motion");

  // Shy: three quick taps; three slow ones are just compliments
  g = make({ at: [10, 0] });
  g.run(300);
  for (let i = 0; i < 3; i++) { g.tapWho("ngoc"); g.run(500); }
  if (snap(g).ngoc.state !== "shy" || !g.taps[g.taps.length - 1].shy) out.push(`three quick taps: Ngọc is ${snap(g).ngoc.state}, last tap ${JSON.stringify(g.taps[g.taps.length - 1])}`);
  g.run(3000);
  if (snap(g).ngoc.state === "shy") out.push("shy never ends");
  // taps 3 s apart never add up (each one counted while she wanders starts again from 1)
  let counted = 0;
  for (const seed of [1, 2, 3, 4, 5]) {
    g = make({ at: [10, 0], seed });
    g.run(300);
    counted = 0;
    for (let i = 0; i < 4; i++) {
      // wait (≥ 3 s after the last tap) until she wanders with Bông out of the way: Bông in front of her takes the tap
      if (!g.until((s) => s.ngoc.mode === "wander" && Math.abs(s.bong.x - s.ngoc.x) > 18, 20000)) break;
      const before = g.taps.length;
      g.tapWho("ngoc");
      const hit = g.taps.length > before && g.taps[g.taps.length - 1].who === "ngoc";
      if (hit) {
        counted++;
        if (snap(g).ngoc.taps !== 1) out.push(`a tap 3 s after the last one counts as tap ${snap(g).ngoc.taps}`);
      }
      g.run(3000);
    }
    if (counted >= 3) break;
  }
  if (counted < 3) out.push("could not tap a wandering Ngọc three times slowly (5 seeds)");
  if (g.taps.some((t) => t.shy)) out.push("taps 3 s apart made her shy (want quick taps only)");

  // Wall clock: Khánh points at it; asleep he mumbles
  g = make({ at: [10, 0], placed: allDecor });
  g.run(300);
  g.tap(snap(g).tap.clock);
  if (snap(g).khanh.state !== "point" || g.taps[g.taps.length - 1].who !== "clock") out.push(`clock tap: Khánh ${snap(g).khanh.state}, reported ${JSON.stringify(g.taps[g.taps.length - 1])}`);
  g = make({ at: [23, 30], placed: allDecor });
  g.run(300);
  g.tap(snap(g).tap.clock);
  if (!g.taps[g.taps.length - 1].asleep || snap(g).khanh.mode !== "sleep") out.push("clock tap at night: not reported asleep / woke him");
  g = make({ at: [10, 0], placed: [] });
  g.run(300);
  g.tap({ x: 69, y: 66 });
  if (g.taps.some((t) => t.who === "clock")) out.push("tapping the wall where no clock hangs reports the clock");

  // Goldfish bowl: the fish hides for 1.5 s
  g = make({ at: [10, 0], placed: allDecor });
  g.run(300);
  g.tap(snap(g).tap.bowl);
  if (snap(g).fishScare !== 90 || g.taps[g.taps.length - 1].who !== "fish") out.push("tapping the bowl did not scare the fish");
  g.run(2000);
  if (snap(g).fishScare !== 0) out.push("the fish never comes out again");

  // Vinyl: Khánh dances too, ~4 s, at 60 and 120 Hz alike
  for (const hz of [60, 120]) {
    g = make({ at: [10, 0], placed: allDecor });
    g.run(300, hz);
    g.tap({ x: 178, y: 95 });
    if (snap(g).khanh.state !== "dance") out.push(`${hz} Hz: Khánh does not dance to the vinyl`);
    g.run(3500, hz);
    const mid = snap(g).khanh.state;
    g.run(1000, hz);
    if (mid !== "dance" || snap(g).khanh.state === "dance") out.push(`${hz} Hz: Khánh's dance at 3.5 s = ${mid}, at 4.5 s = ${snap(g).khanh.state} (want ~4 s)`);
  }

  // Bông: watches the goldfish (looks up, stands up on her hind legs), and goes back to the floor afterwards
  let watched = false;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    g = make({ at: [10, 0], placed: allDecor, seed });
    const states = new Set();
    g.hook = (sn) => { if (sn.bong.toy === "fish") states.add(sn.bong.state); };
    if (!g.until((s) => s.bong.toy === "fish", 180000)) continue;
    g.until((s) => !s.bong.toy, 20000);
    if (states.has("reach") && states.has("lookUp")) watched = true;
    if (snap(g).bong.y !== 164 || snap(g).bong.mode !== "free") out.push(`after the goldfish Bông is ${snap(g).bong.mode} at y ${snap(g).bong.y}`);
    break;
  }
  if (!watched) out.push("Bông never looked up / reached for the goldfish");
  // Bedtime ends Bông's toys
  g = make({ at: [21, 59, 50], placed: allDecor, seed: 4 });
  g.run(30000);
  if (snap(g).bong.mode !== "sleep" || snap(g).bong.y !== 164) out.push(`Bông at 22:00:20: ${snap(g).bong.mode}, y ${snap(g).bong.y}`);

  // Weather props: ≥ 33 °C fans, ≤ 15 °C mugs, in between nothing
  for (const [temp, want] of [[35, "fan"], [12, "mug"], [25, undefined]]) {
    g = make({ at: [11, 0], weather: { temp, weatherCode: 1 } });
    g.run(500);
    const s = snap(g);
    if (s.khanh.state === "idle" && s.look.khanh[1].prop !== want) out.push(`${temp} °C: Khánh holds ${s.look.khanh[1].prop}, want ${want}`);
    if (["idle", "walk"].includes(s.ngoc.state) && s.look.ngoc[1].prop !== want) out.push(`${temp} °C: Ngọc holds ${s.look.ngoc[1].prop}, want ${want}`);
  }
  return out;
})());

check("room activities pay nothing; lines exist; the shop sends new clothes to the mirror", (() => {
  const out = [];
  const moment = extractFunction(app, "speakRoomMoment");
  const clock = extractFunction(app, "speakClock");
  [moment, clock].forEach((src, i) => { if (/addRewards|state\.candy|state\.xp|grant/.test(src)) out.push(`${i ? "speakClock" : "speakRoomMoment"} pays a reward`); });
  const cb = app.slice(app.indexOf("RoomScene.init("), app.indexOf("RoomScene.init(") + 3000);
  const shy = cb.slice(cb.indexOf("detail.shy"), cb.indexOf("} else if", cb.indexOf("detail.shy")));
  if (!shy || /addRewards/.test(shy)) out.push("the shy branch is missing or pays");
  const listOf = (name) => { const m = app.match(new RegExp(`const ${name} = \\[([^\\]]*)\\]`)); return m ? m[1].split(",").map((x) => x.trim().replace(/"/g, "")) : []; };
  const routed = listOf("ROOM_MOMENTS");
  ["mirror", "clock", "thunder", "fish", "together"].forEach((k) => { if (!routed.includes(k)) out.push(`room moment "${k}" is not in ROOM_MOMENTS`); });
  if (!/ROOM_MOMENTS\.includes\(who\)/.test(cb)) out.push("room moments are not routed to speakRoomMoment");
  if (!/state\.wornOutfits\[item\.who\] = item\.id;\s*RoomScene\.showOutfit\(item\.who\)/.test(app)) out.push("buying an outfit does not send them to the mirror");
  if (!/if \(state\.wornOutfits\[item\.who\]\) RoomScene\.showOutfit\(item\.who\)/.test(app)) out.push("wearing an outfit does not send them to the mirror");
  const auto = listOf("AUTO_MOMENTS");
  if (!/AUTO_MOMENTS\.includes\(who\) && busy\) return/.test(moment) || !auto.includes("together") || !auto.includes("thunder")) out.push("automatic lines can talk over another line / under a modal");
  const d = data;
  if (!Array.isArray(d.shyLines) || d.shyLines.length < 3) out.push("shyLines needs ≥ 3 lines");
  ["ngoc", "khanh", "bong"].forEach((k) => { if (!d.mirrorLines || !(d.mirrorLines[k] || []).length) out.push(`mirrorLines.${k} missing`); });
  ["morning", "noon", "afternoon", "evening", "late", "asleep"].forEach((k) => {
    const l = (d.clockLines || {})[k] || [];
    if (!l.length) out.push(`clockLines.${k} missing`);
    l.forEach((x) => { if (!x.includes("{t}")) out.push(`clock line without {t}: ${x}`); });
  });
  ["awake", "asleep"].forEach((k) => { if (!d.thunderLines || !(d.thunderLines[k] || []).length) out.push(`thunderLines.${k} missing`); });
  ["stroll", "tea", "beanbag", "photo"].forEach((k) => { if (!d.togetherLines || !(d.togetherLines[k] || []).length) out.push(`togetherLines.${k} missing`); });
  const all = [].concat(d.shyLines || [], ...Object.values(d.mirrorLines || {}), ...Object.values(d.clockLines || {}), ...Object.values(d.thunderLines || {}), ...Object.values(d.togetherLines || {}));
  if (new Set(all).size !== all.length) out.push("a room-activity line is duplicated");
  if (!/drawDecor\(ctx, "tea_table", frame, placed, \{ teapotHeld, cupsHeld \}\)/.test(room)) out.push("the tea table does not hide the teapot / cups while they are in hand");
  if (!/placed\.includes\("couple_mugs"\) && !cupsHeld/.test(room)) out.push("the couple mugs stay on the table while they drink from them");
  return out;
})());

check("not now: hugs in a row smother Khánh (he fans himself), a tap while Ngọc reads waits for the page; nothing pays", (() => {
  const { make } = roomHarness;
  const out = [];
  const snap = (g) => g.R.snapshot();

  // Daytime: hugs 3 s apart — the first three are plain, the 4th and 5th smother him
  let g = make({ at: [10, 0] });
  g.run(500);
  const res = [];
  for (let i = 0; i < 5; i++) { res.push(g.R.triggerHug().smothered); g.run(3000); }
  if (res.join() !== "false,false,false,true,true") out.push(`smothered for 5 quick hugs: ${res.join()} (want false ×3, then true)`);
  // after the hug he fans himself (paper fan, sweat), then stops
  let fanned = false;
  g.hook = (s) => { if (s.ngoc.mode !== "hug" && s.look.khanh[1].prop === "fan" && s.notNow.puff > 0) fanned = true; };
  g.until((s) => s.ngoc.mode !== "hug" && s.ngoc.mode !== "toKhanh", 10000);
  g.run(500);
  g.hook = null;
  if (!fanned) out.push("after a smothered hug Khánh never fanned himself");
  g.run(3000);
  if (snap(g).notNow.puff !== 0 || snap(g).look.khanh[1].prop === "fan") out.push("Khánh keeps fanning himself more than 3 s after the hug");
  // 21 s without a hug: the streak is forgotten
  g.run(21000);
  if (g.R.triggerHug().smothered) out.push("a hug 21 s after the last one is still smothered (streak never forgotten)");
  // hugs spaced 21 s apart never add up
  g = make({ at: [10, 0] });
  g.run(500);
  const spaced = [];
  for (let i = 0; i < 5; i++) { spaced.push(g.R.triggerHug().smothered); g.run(21000); }
  if (spaced.some(Boolean)) out.push(`hugs 21 s apart smothered him: ${spaced.join()}`);
  // at night it is a cuddle in bed: never smothered
  g = make({ at: [23, 30] });
  g.run(200);
  const night = [];
  for (let i = 0; i < 5; i++) { night.push(g.R.triggerHug().smothered); g.run(1000); }
  if (night.some(Boolean)) out.push(`night cuddles smothered him: ${night.join()}`);

  // Reading: a tap gets a raised finger, she finishes the page (~5.5 s, same at 60 / 120 Hz), then says she is done
  const finish = {};
  for (const hz of [60, 120]) {
    const h = make({ at: [21, 30], placed: ["bookshelf"], seed: 5 });
    if (!h.until((s) => s.ngoc.mode === "read", 600000, hz)) { out.push(`${hz} Hz: Ngọc never read a book in 10 min`); continue; }
    h.run(500, hz);
    h.tapWho("ngoc");
    let t0 = h.clock.now;
    const first = h.taps[h.taps.length - 1];
    if (first.who !== "ngoc" || !first.reading || first.again) out.push(`${hz} Hz: tapping reading Ngọc reported ${JSON.stringify(first)}`);
    if (!snap(h).look.ngoc[1].wait) out.push(`${hz} Hz: no raised finger after the tap`);
    h.run(1000, hz);
    h.tapWho("ngoc");
    h.tapWho("ngoc");
    const again = h.taps.slice(-2);
    if (!again.every((x) => x.reading && x.again)) out.push(`${hz} Hz: more taps while reading reported ${JSON.stringify(again)}`);
    if (snap(h).ngoc.state === "shy" || snap(h).ngoc.mode !== "read") out.push(`${hz} Hz: three taps while reading made her ${snap(h).ngoc.mode}/${snap(h).ngoc.state} (want still reading)`);
    h.run(2500, hz);
    if (snap(h).look.ngoc[1].wait) out.push(`${hz} Hz: the finger stays up 2.5 s after the last tap`);
    let doneAt = null;
    let modeAtDone = "";
    // (the mode is read on the step readDone fires: later she may well pick up a book again)
    h.hook = (s, now) => { if (doneAt === null && h.taps.some((x) => x.who === "readDone")) { doneAt = now; modeAtDone = s.ngoc.mode; } };
    h.run(6000, hz);
    if (doneAt === null) { out.push(`${hz} Hz: no readDone 8 s after the tap`); continue; }
    finish[hz] = doneAt - t0;
    if (finish[hz] < 5000 || finish[hz] > 6000) out.push(`${hz} Hz: she finished ${finish[hz]} ms after the tap (want ~5.5 s)`);
    if (modeAtDone === "read") out.push(`${hz} Hz: still reading after readDone`);
  }
  if (finish[60] && finish[120] && Math.abs(finish[60] - finish[120]) > 100) out.push(`finishing the page takes ${finish[60]} vs ${finish[120]} ms at 60 / 120 Hz`);
  // reading untapped ends quietly
  {
    const h = make({ at: [21, 30], placed: ["bookshelf"], seed: 5 });
    h.until((s) => s.ngoc.mode === "read", 600000);
    h.until((s) => s.ngoc.mode !== "read", 10000);
    if (h.taps.some((x) => x.who === "readDone")) out.push("readDone said after a reading nobody interrupted");
  }

  // Nothing pays; the lines exist; the hug only swaps the line
  const hug = extractFunction(app, "handleHug");
  if (!/hug && hug\.smothered && DATA\.notNowLines\) speech = /.test(hug)) out.push("handleHug does not use the smothered line");
  if ((hug.match(/addRewards/g) || []).length !== 2) out.push("handleHug's reward calls changed");
  const cb = app.slice(app.indexOf("RoomScene.init("), app.indexOf("RoomScene.init(") + 3500);
  const reading = cb.slice(cb.indexOf("detail.reading"), cb.indexOf("} else if", cb.indexOf("detail.reading")));
  if (!reading || /addRewards/.test(reading)) out.push("the reading branch is missing or pays");
  const auto = (app.match(/const AUTO_MOMENTS = \[([^\]]*)\]/) || [])[1] || "";
  if (!auto.includes('"readDone"')) out.push("readDone can talk over another line (not in AUTO_MOMENTS)");
  const nn = data.notNowLines || {};
  ["hugged", "reading", "readingAgain", "doneReading"].forEach((k) => {
    const l = nn[k] || [];
    if (l.length < 3 || new Set(l).size !== l.length || l.some((x) => typeof x !== "string" || !x.trim())) out.push(`notNowLines.${k} needs ≥ 3 different lines`);
  });
  return out;
})());

check("welcome back: days away counted once, a hug by days away (long from 7, cuddle at night), nothing pays", (() => {
  const vm = require("vm");
  const out = [];
  // the real syncDailyReset with the real SpecialDays day maths
  const lsb = { window: {}, console };
  lsb.window.window = lsb.window;
  vm.createContext(lsb);
  vm.runInContext(read("js/lunar.js"), lsb);
  const SD = lsb.window.SpecialDays;
  let sync;
  try {
    // eslint-disable-next-line no-new-func
    sync = new Function("state", "window", "freshDefaults", "saveState", "checkAchievements", "updateTodayChip", "Date",
      `let pendingWelcomeDays = 0; ${extractFunction(app, "syncDailyReset")} return { run: syncDailyReset, days: () => pendingWelcomeDays, reset: () => { pendingWelcomeDays = 0; } };`);
  } catch (e) {
    return [`cannot load syncDailyReset (${e.message})`];
  }
  const RealDate = Date;
  const at = (y, m, d) => class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(y, m - 1, d, 21, 0); } };
  const tryVisit = (last, today) => {
    const st = { lastVisitDate: last, visitDays: 3 };
    const D = at(...today);
    const s = sync(st, { SpecialDays: { daysUntil: SD.daysUntil, localDateKey: () => SD.localDateKey(new D()) } }, () => ({ dailyInteractions: {} }), () => {}, () => {}, () => {}, D);
    s.run();
    const first = s.days();
    s.reset();
    s.run(); // same day again: nothing new
    return { first, again: s.days(), st };
  };
  const cases = [["2026-11-28", [2026, 12, 3], 5], ["2026-12-02", [2026, 12, 3], 0], ["2026-12-01", [2026, 12, 3], 2], ["2026-11-01", [2026, 12, 3], 32], ["", [2026, 12, 3], 0], ["2026-12-31", [2027, 1, 7], 7]];
  cases.forEach(([last, today, want]) => {
    const r = tryVisit(last, today);
    if (r.first !== want) out.push(`last visit ${last || "(none)"} → ${today.join("-")}: ${r.first} days away, want ${want}`);
    if (r.again !== 0) out.push(`a second sync the same day set ${r.again} days away again`);
    if (r.st.lastVisitDate !== `${today[0]}-${String(today[1]).padStart(2, "0")}-${String(today[2]).padStart(2, "0")}`) out.push(`lastVisitDate not updated (${r.st.lastVisitDate})`);
  });
  // tiers
  let tier;
  try {
    // eslint-disable-next-line no-new-func
    tier = new Function(`${extractFunction(app, "welcomeTier")} return welcomeTier;`)();
  } catch (e) {
    return [`cannot load welcomeTier (${e.message})`];
  }
  const tiers = [0, 1, 2, 6, 7, 40].map(tier).join();
  if (tiers !== ",,short,short,long,long") out.push(`welcome tiers for 0,1,2,6,7,40 days: ${tiers}`);
  // nothing pays; the greeting waits for a free bubble; lines exist
  const greet = extractFunction(app, "greetWelcomeBack");
  if (/addRewards|state\.candy|state\.xp|grant/.test(greet)) out.push("greetWelcomeBack pays a reward");
  if (!/busy && tries < 6/.test(greet)) out.push("the welcome line can talk over a gift / meeting-day line");
  if (!/if \(pendingWelcomeDays\) setTimeout\(\(\) => greetWelcomeBack\(\), \d+\)/.test(app)) out.push("greetWelcomeBack is never called after a new day");
  const wl = data.welcomeLines || {};
  ["short", "long", "night"].forEach((k) => { if ((wl[k] || []).length < 3) out.push(`welcomeLines.${k} needs ≥ 3 lines`); });

  // the room: short hug ~2.5 s, long hug ~5.5 s (same at 60 / 120 Hz), at night a cuddle in bed
  const { make } = roomHarness;
  const hugLen = (days, hz) => {
    const g = make({ at: [10, 0], seed: 3 });
    g.run(300, hz);
    g.R.welcomeBack(days);
    let start = null, end = null, long = false;
    g.hook = (s, now) => {
      if (start === null && s.ngoc.mode === "hug") start = now;
      if (s.ngoc.mode === "hug" && s.welcome.long) long = true;
      if (start !== null && end === null && s.ngoc.mode !== "hug") end = now;
    };
    g.run(15000, hz);
    const s = g.R.snapshot();
    return { ms: start !== null && end !== null ? end - start : null, long, after: s.welcome };
  };
  const short = hugLen(3, 60);
  const long60 = hugLen(9, 60);
  const long120 = hugLen(9, 120);
  if (short.ms === null || Math.abs(short.ms - 2500) > 150) out.push(`welcome hug after 3 days lasted ${short.ms} ms, want ~2.5 s`);
  if (short.long) out.push("3 days away gave the long hug");
  if (long60.ms === null || Math.abs(long60.ms - 5500) > 150) out.push(`welcome hug after 9 days lasted ${long60.ms} ms, want ~5.5 s`);
  if (!long60.long) out.push("9 days away did not give the long hug");
  if (long60.after.active || long60.after.long) out.push("the welcome flag stays on after the hug");
  if (long60.ms && long120.ms && Math.abs(long60.ms - long120.ms) > 100) out.push(`long welcome hug ${long60.ms} vs ${long120.ms} ms at 60 / 120 Hz`);
  // a normal "Ôm anh" afterwards is the short one again
  {
    const g = make({ at: [10, 0], seed: 3 });
    g.run(300);
    g.R.welcomeBack(9);
    g.run(12000);
    g.R.triggerHug();
    let start = null, end = null;
    g.hook = (s, now) => { if (start === null && s.ngoc.mode === "hug") start = now; if (start !== null && end === null && s.ngoc.mode !== "hug") end = now; };
    g.run(10000);
    if (start === null || end === null || end - start > 3000) out.push(`a plain hug after the welcome lasted ${start === null || end === null ? "?" : end - start} ms (want the short one)`);
  }
  {
    const g = make({ at: [23, 30] });
    g.run(200);
    g.R.welcomeBack(10);
    g.run(1000);
    const s = g.R.snapshot();
    if (s.ngoc.mode !== "sleep" || s.khanh.mode !== "sleep" || !(s.bedHug.timer > 0)) out.push(`welcome back at 23:30: ${s.ngoc.mode}/${s.khanh.mode}, cuddle timer ${s.bedHug.timer} (want a cuddle in bed)`);
  }
  return out;
})());

check("Bông gestures: hold = slow blink, drag = picked up and dropped (bed nap, cat tree, goldfish, floor); no tap after; nothing pays", (() => {
  const { make } = roomHarness;
  const out = [];
  const snap = (g) => g.R.snapshot();
  const bongAt = (g) => snap(g).tap.bong;
  const bongTaps = (g) => g.taps.filter((x) => x.who === "bong" || x.who === "bongGesture");
  // wait until Bông stands still on the floor (free, idle)
  const settle = (g) => g.until((s) => s.bong.mode === "free" && s.bong.state === "idle" && s.bong.y === 164, 30000);

  // Hold 0.7 s: a slow blink (half → shut → half), one bongGesture "blink", the click after it is swallowed
  let g = make({ at: [10, 0], seed: 4 });
  g.run(300);
  if (!settle(g)) out.push("Bông never stood still");
  let p = bongAt(g);
  g.pointer("pointerdown", p);
  const looks = new Set();
  g.hook = (s) => looks.add(s.bong.look);
  g.run(700);
  g.pointer("pointerup", p);
  g.tap(p);
  g.run(2200);
  g.hook = null;
  let bt = bongTaps(g);
  if (bt.length !== 1 || bt[0].who !== "bongGesture" || bt[0].kind !== "blink") out.push(`hold on Bông reported ${JSON.stringify(bt)} (want one blink, no tap)`);
  if (!looks.has("blinkHalf") || !looks.has("blink")) out.push(`slow blink looks: ${[...looks]} (want blinkHalf and blink)`);
  if (snap(g).bong.blink !== 0 || snap(g).bong.look !== snap(g).bong.state) out.push("the slow blink never ends");
  // a quick tap is still a plain tap (pet), no blink
  settle(g);
  p = bongAt(g);
  g.pointer("pointerdown", p);
  g.run(100);
  g.pointer("pointerup", p);
  g.tap(p);
  bt = bongTaps(g).slice(1);
  if (bt.length !== 1 || bt[0].who !== "bong") out.push(`a quick tap on Bông reported ${JSON.stringify(bt)} (want one plain tap)`);
  // the blink lasts as long at 120 Hz
  const blinkLen = {};
  for (const hz of [60, 120]) {
    const h = make({ at: [10, 0], seed: 4 });
    h.run(300, hz);
    settle(h);
    const q = bongAt(h);
    h.pointer("pointerdown", q);
    let start = null, end = null;
    h.hook = (s, now) => { if (start === null && s.bong.blink > 0) start = now; if (start !== null && end === null && s.bong.blink === 0) end = now; };
    h.run(500, hz);
    h.pointer("pointerup", q);
    h.run(3000, hz);
    blinkLen[hz] = start !== null && end !== null ? end - start : null;
  }
  if (!blinkLen[60] || Math.abs(blinkLen[60] - 2000) > 100) out.push(`slow blink lasts ${blinkLen[60]} ms, want 2 s`);
  if (blinkLen[60] && blinkLen[120] && Math.abs(blinkLen[60] - blinkLen[120]) > 50) out.push(`slow blink ${blinkLen[60]} vs ${blinkLen[120]} ms at 60 / 120 Hz`);

  // Small wobble (< 6 px) does not pick her up
  g = make({ at: [10, 0], seed: 4 });
  g.run(300);
  settle(g);
  p = bongAt(g);
  g.pointer("pointerdown", p);
  g.pointer("pointermove", { x: p.x + 3, y: p.y + 2 });
  if (snap(g).bong.mode === "carried") out.push("a 4 px wobble picked Bông up");
  g.pointer("pointerup", p);

  // Drag to the bed: carried (dangling), dropped → naps curled on the bed, then hops down; no tap after
  g = make({ at: [10, 0], seed: 4 });
  g.run(300);
  settle(g);
  p = bongAt(g);
  g.pointer("pointerdown", p);
  g.pointer("pointermove", { x: p.x - 20, y: p.y - 10 });
  g.pointer("pointermove", { x: 40, y: 125 });
  g.run(100);
  let s = snap(g);
  if (s.bong.mode !== "carried" || s.bong.look !== "dangle") out.push(`dragging: Bông is ${s.bong.mode}/${s.bong.look} (want carried, dangling)`);
  if (Math.abs(s.bong.x - 40) > 0.5) out.push(`carried Bông is at x ${s.bong.x}, not under the finger (40)`);
  g.run(3000);
  if (snap(g).bong.mode !== "carried") out.push("Bông slipped away while still held");
  g.pointer("pointerup", { x: 40, y: 125 });
  g.tap({ x: 40, y: 125 });
  s = snap(g);
  if (s.bong.mode !== "toy" || s.bong.toy !== "bed" || !s.bong.curled) out.push(`dropped on the bed: ${s.bong.mode}/${s.bong.toy}, curled ${s.bong.curled} (want a nap on the bed)`);
  const kinds = bongTaps(g).map((x) => x.who === "bong" ? "tap" : `${x.kind}${x.where ? ":" + x.where : ""}`);
  if (kinds.join() !== "pickup,drop:bed") out.push(`drag to the bed reported ${kinds.join()} (want pickup,drop:bed)`);
  if (!g.until((x) => x.bong.mode === "free" && x.bong.y === 164, 12000)) out.push("Bông never got off the bed");

  // Drop in the middle of the room: falls and lands on her feet in under a second (same at 60 / 120 Hz)
  const fall = {};
  for (const hz of [60, 120]) {
    const h = make({ at: [10, 0], seed: 4 });
    h.run(300, hz);
    settle(h);
    const q = bongAt(h);
    h.pointer("pointerdown", q);
    h.pointer("pointermove", { x: 150, y: 80 });
    h.pointer("pointerup", { x: 150, y: 80 });
    const t0 = h.clock.now;
    let landed = null;
    h.hook = (x, now) => { if (landed === null && x.bong.mode !== "fall") landed = now; };
    h.run(2000, hz);
    const z = snap(h);
    if (z.bong.mode === "fall" || z.bong.y !== 164) out.push(`${hz} Hz: dropped Bông did not land (${z.bong.mode}, y ${z.bong.y})`);
    fall[hz] = landed === null ? null : landed - t0;
  }
  if (!fall[60] || fall[60] > 1000) out.push(`a drop from y 94 took ${fall[60]} ms to land`);
  if (fall[60] && fall[120] && Math.abs(fall[60] - fall[120]) > 40) out.push(`landing takes ${fall[60]} vs ${fall[120]} ms at 60 / 120 Hz`);

  // Under the goldfish bowl → watches it after landing; on the cat tree → naps on top
  g = make({ at: [10, 0], seed: 4, placed: ["fish_bowl", "cat_tree"] });
  g.run(300);
  settle(g);
  p = bongAt(g);
  g.pointer("pointerdown", p);
  g.pointer("pointermove", { x: 135, y: 110 });
  g.pointer("pointerup", { x: 135, y: 110 });
  g.run(1500);
  s = snap(g);
  if (s.bong.mode !== "toy" || s.bong.toy !== "fish") out.push(`dropped under the bowl: ${s.bong.mode}/${s.bong.toy} (want watching the fish)`);
  g = make({ at: [10, 0], seed: 4, placed: ["cat_tree"] });
  g.run(300);
  settle(g);
  p = bongAt(g);
  g.pointer("pointerdown", p);
  g.pointer("pointermove", { x: 76, y: 112 });
  g.pointer("pointerup", { x: 76, y: 112 });
  s = snap(g);
  if (s.bong.mode !== "toy" || s.bong.toy !== "tree" || !s.bong.curled) out.push(`dropped on the cat tree: ${s.bong.mode}/${s.bong.toy} (want a nap on top)`);

  // Asleep at night: no hold, no drag; the tap still works as before
  g = make({ at: [23, 30] });
  g.run(300);
  p = bongAt(g);
  g.pointer("pointerdown", p);
  g.pointer("pointermove", { x: 150, y: 120 });
  g.run(700);
  g.pointer("pointerup", { x: 150, y: 120 });
  g.tap(p);
  bt = bongTaps(g);
  if (snap(g).bong.mode !== "sleep" || bt.length !== 1 || bt[0].who !== "bong" || !bt[0].asleep) out.push(`at night: Bông ${snap(g).bong.mode}, reported ${JSON.stringify(bt)} (want asleep, one sleepy tap)`);

  // Wiring, lines, nothing pays
  ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((t) => { if (!room.includes(`canvas.addEventListener("${t}"`)) out.push(`room does not listen for ${t}`); });
  // (on the floor the page may scroll until the laser dot is on; on Bông and Khánh it never does)
  if (!/addEventListener\("touchmove", \(e\) => \{ if \(drag\.active && \(drag\.target !== "floor" \|\| drag\.fired\) && e\.cancelable\) e\.preventDefault\(\); \}, \{ passive: false \}\)/.test(room)) out.push("dragging Bông on a phone would scroll the page");
  if (!/-webkit-touch-callout: none/.test(read("css/style.css").slice(read("css/style.css").indexOf("#roomCanvas")))) out.push("a long press on the room can open the image menu (no -webkit-touch-callout: none)");
  if (!/const ROOM_MOMENTS = \[[^\]]*"bongGesture"/.test(app)) out.push("Bông gestures are not routed to speakRoomMoment");
  const gl = data.bongGestureLines || {};
  ["blink"].forEach((k) => { if ((gl[k] || []).length < 3) out.push(`bongGestureLines.${k} needs ≥ 3 lines`); });
  ["bed", "tree", "fish", "floor"].forEach((k) => { if (!((gl.drop || {})[k] || []).length) out.push(`bongGestureLines.drop.${k} missing`); });
  return out;
})());

check("window sky: real-clock slots, sun on its path, moon and stars at night, soft clouds drift in steps (60 Hz = 120 Hz), calm when asked", (() => {
  const { make } = roomHarness;
  const out = [];
  // the slot and the sun's path, from the real functions
  const slotFn = Function(`${extractFunction(room, "windowSkySlot")}; return windowSkySlot;`)();
  const at = (h, m) => ({ getHours: () => h, getMinutes: () => m });
  const want = [[4, 59, "night"], [5, 30, "dawn"], [6, 0, "day"], [15, 59, "day"], [16, 0, "golden"], [17, 29, "golden"], [17, 30, "dusk"],
    [18, 59, "dusk"], [19, 0, "twilight"], [19, 59, "twilight"], [20, 0, "night"], [23, 30, "night"]];
  want.forEach(([h, m, k]) => { if (slotFn(at(h, m)) !== k) out.push(`${h}:${m} is "${slotFn(at(h, m))}", want ${k}`); });
  const sunFn = Function(`${extractFunction(room, "windowSunPos")}; return windowSunPos;`)();
  const wx = 82, wy = 24;
  const rise = sunFn(at(6, 0), wx, wy), noon = sunFn(at(12, 30), wx, wy), set = sunFn(at(19, 0), wx, wy);
  if (rise.y < wy + 48 || set.y < wy + 48) out.push(`the sun is not behind the hills at 6:00 (${rise.y}) / 19:00 (${set.y})`);
  if (noon.y > wy + 12) out.push(`the noon sun is low (y ${noon.y})`);
  for (let h = 6; h <= 19; h++) {
    const p = sunFn(at(h, 0), wx, wy);
    if (p.x < wx + 40 || p.x > wx + 72) out.push(`at ${h}:00 the sun leaves the right-hand panes (x ${p.x})`);
  }
  // the real render: what each slot draws, all of it inside the window above the hills
  const inWindow = (set) => [...set].every((c) => { const x = c % 240, y = Math.floor(c / 240); return x >= 82 && x < 158 && y >= 24 && y < 74; });
  const frameAt = (h, m, opts = {}) => {
    const g = make(Object.assign({ at: [h, m] }, opts));
    g.run(500);
    g.cells.clear();
    g.record();
    return g;
  };
  [[12, 30, {}, ["bands", "sun", "cloud"], ["moon", "stars"]], [18, 15, {}, ["bands", "sun", "cloud"], ["moon"]],
    [22, 30, {}, ["bands", "moon", "stars", "cloud"], ["sun"]], [19, 30, {}, ["moon", "stars"], ["sun"]], [5, 30, {}, ["stars"], ["sun", "moon"]],
    [10, 0, { weather: { isRaining: true, code: 61 } }, ["bands", "cloud"], ["sun", "moon", "stars"]]].forEach(([h, m, opts, has, hasNot]) => {
    const g = frameAt(h, m, opts);
    has.forEach((k) => { if (!g.cells.get(`sky:${k}`)) out.push(`${h}:${m}${opts.weather ? " (rain)" : ""} draws no ${k}`); });
    hasNot.forEach((k) => { if (g.cells.get(`sky:${k}`)) out.push(`${h}:${m}${opts.weather ? " (rain)" : ""} draws a ${k}`); });
    g.cells.forEach((set, k) => { if (k.startsWith("sky:") && !inWindow(set)) out.push(`${h}:${m}: ${k} paints outside the window sky`); });
  });
  // clouds drift with the fixed step: the same place after 20 s at 60 and 120 Hz, moved from the start; still when calm
  const cloudsAfter = (ms, hz, opts = {}) => {
    const g = make(Object.assign({ at: [12, 30] }, opts));
    g.run(ms, hz);
    g.cells.clear();
    g.record();
    return [...(g.cells.get("sky:cloud") || [])].sort().join();
  };
  const c0 = cloudsAfter(100, 60), c60 = cloudsAfter(20000, 60), c120 = cloudsAfter(20000, 120);
  if (c60 === c0) out.push("the window clouds do not drift");
  if (c60 !== c120) out.push("the clouds drift at a different speed at 120 Hz");
  if (cloudsAfter(100, 60, { reduceMotion: true }) !== cloudsAfter(20000, 60, { reduceMotion: true })) out.push("the clouds drift although reduced motion is asked for");
  const starsAt = (ms, opts) => { const g = make(Object.assign({ at: [22, 30] }, opts)); g.run(ms); g.cells.clear(); g.record(); return [...(g.cells.get("sky:stars") || [])].sort().join(); };
  const calmStars = new Set([0, 1, 2, 3, 4, 5].map((i) => starsAt(500 + i * 700, { reduceMotion: true })));
  if (calmStars.size !== 1) out.push("the stars twinkle although reduced motion is asked for");
  const liveStars = new Set([0, 1, 2, 3, 4, 5].map((i) => starsAt(500 + i * 700, {})));
  if (liveStars.size < 2) out.push("the stars never twinkle");
  // the gradient: dithered when the page can make an offscreen canvas (painted once, then copied), plain bands otherwise
  const sb = { window: {} };
  sb.window = sb;
  let painted = 0, offRects = 0;
  sb.document = { createElement: () => ({ getContext: () => { painted++; return { fillStyle: "", fillRect: (x, y, w, h) => { if (w === 1 && h === 1) offRects++; } }; } }) };
  // eslint-disable-next-line no-new-func
  Function("window", "document", read("js/sprites.js"))(sb, sb.document);
  let copies = 0;
  const target = { fillRect() {}, drawImage() { copies++; } };
  const bands = ["#000011", "#111122", "#222233", "#333344", "#444455", "#555566"];
  sb.PixelSprites.drawSkyBands(target, 82, 24, 76, 50, bands);
  sb.PixelSprites.drawSkyBands(target, 82, 24, 76, 50, bands);
  if (painted !== 1 || copies !== 2) out.push(`the gradient was painted ${painted}× and copied ${copies}× (want painted once, copied each frame)`);
  if (offRects < 76 * 5) out.push(`the gradient has ${offRects} dither pixels (want the band edges dithered)`);
  const skySrc = extractFunction(room, "drawWindowSky");
  if (/Math\.random/.test(skySrc) || /Math\.random/.test(extractFunction(sprites, "drawStars")) || /Math\.random/.test(extractFunction(sprites, "cloudRuns"))) out.push("the sky uses Math.random");
  if (!/calmMotion\(\)/.test(skySrc)) out.push("the window sky ignores reduced motion");
  return [...new Set(out)];
})());
// Mini-game skies: run a game headless with every PixelSprites call recorded (with the globalAlpha it was drawn at), the
// real cloudX, a manual rAF and a seeded Math.random. frame() = one draw with no update (dt 0).
const gameSkyHarness = (file, globalName, opts = {}) => {
  const vm = require("vm");
  let src = read(file);
  if (opts.patch) src = opts.patch(src);
  const real = { window: {} };
  real.window = real;
  // eslint-disable-next-line no-new-func
  Function("window", sprites)(real);
  const calls = [];
  let alpha = 1;
  const ctx = new Proxy({ measureText: () => ({ width: 30 }) }, {
    get: (o, k) => (k === "globalAlpha" ? alpha : k in o ? o[k] : () => {}),
    set: (o, k, v) => { if (k === "globalAlpha") alpha = v; else o[k] = v; return true; }
  });
  const PixelSprites = new Proxy({}, {
    get: (o, k) => (k === "px" ? () => {} : k === "cloudX" ? real.PixelSprites.cloudX : (...a) => calls.push({ name: k, a, alpha }))
  });
  let seed = 5;
  let rafCb = null;
  let t = 0;
  const canvas = { width: 240, height: 280, getContext: () => ctx, addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 240, height: 280 }) };
  const sb = {
    PixelSprites,
    AudioManager: new Proxy({}, { get: () => () => {} }),
    Math: Object.assign(Object.create(Math), { random: () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648) }),
    requestAnimationFrame: (cb) => { rafCb = cb; return 1; },
    cancelAnimationFrame: () => { rafCb = null; },
    performance: { now: () => t },
    document: { addEventListener() {}, hidden: false, visibilityState: "visible" },
    navigator: { userAgent: "", platform: "", maxTouchPoints: 0 },
    setTimeout: () => 0,
    clearTimeout() {},
    addEventListener() {},
    removeEventListener() {},
    matchMedia: (q) => ({ matches: Boolean(opts.reduceMotion) && /reduce/.test(q), addEventListener() {} }),
    Amlich: { moonAge: () => ({ phase: 0.5, age: 14.8, lit: 1 }) },
    console
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(src, sb);
  const G = sb[globalName];
  G.init(canvas, opts.callbacks || {});
  G.start();
  const run = (ms, hz = 60) => { for (let e = 0; e < ms; e += 1000 / hz) { t += 1000 / hz; const cb = rafCb; rafCb = null; if (cb) cb(t); } };
  const frame = () => { calls.length = 0; const cb = rafCb; rafCb = null; if (cb) cb(t); return calls.slice(); };
  return { G, sb, run, frame };
};

check("arcade: full runs switch existing pickups to stars, partial rewards and score popups stay accurate", (() => {
  const out = [];
  const assert = require("node:assert/strict");
  try {
    let limit = 12;
    const candyGain = Function("runCandyLimit", `${extractFunction(app, "candyGain")} return candyGain;`)(() => limit);
    // Seed precise collisions in the test VM without exposing game internals to players.
    function setup(file, name, body) {
      const patch = (s) => s.replace("  function draw() {",
        `  window.scenario = () => { ${body} };\n  function draw() {`);
      const h = gameSkyHarness(file, name, { patch, callbacks: { candyGain } });
      h.sb.scenario();
      return h;
    }
    const pickups = (h) => h.frame().filter((c) => c.name === "drawCatchItem").map((c) => c.a[1].kind);
    const fly = setup("js/game_flappy.js", "FlappyGame", `
      started = true; pipeTimer = 100; candies = 11;
      pipes = [52, 190].map(x => ({ x, w: 28, topH: 80, gap: 100, pickup: "candy" }));
      window.collect = () => { pipes.find(p => !p.candyTaken).x = 52; update(); return popups.at(-1).text; };
      window.bonus = () => { candies = 11; milestone("test", 3, 100); return bannerText; };
    `);
    assert.deepEqual(pickups(fly), ["candy", "candy"]);
    assert.equal(fly.sb.collect(), "+1 🍬");
    assert.deepEqual(pickups(fly), ["star"]);
    assert.equal(fly.sb.collect(), "+5 điểm");
    assert.equal(fly.G.getHud().score, 10);
    assert.equal(fly.sb.bonus(), "test +1 🍬");
    limit = 0;
    assert.equal(fly.sb.bonus(), "test");
    const road = setup("js/game_crossing.js", "CrossingGame", `
      lanes[1].coins = [{ col: 5, kind: "heart" }];
      window.collect = () => { move(1, 0); return popups.at(-1).text; };
    `);
    assert.ok(pickups(road).includes("star"));
    assert.equal(road.sb.collect(), "+15 điểm");
    assert.equal(road.G.getHud().score, 15);
    const basket = setup("js/minigame.js", "MiniGame", `
      feverTimer = 60; spawnCooldown = 30;
      items = [{ x: playerX, y: playerY, vy: 0, kind: "candy", candyVal: 2, pts: 15 }];
      window.collect = () => { update(); return popups.at(-1).text; };
    `);
    assert.deepEqual(pickups(basket), ["star"]);
    assert.equal(basket.sb.collect(), "+45 điểm");
    assert.equal(basket.G.getHud().score, 45);
    const hat = setup("js/game_nonla.js", "NonLaGame", `
      window.jump = () => { triggerJump(); return statusBanner; };
    `);
    assert.match(hat.sb.jump(), /\+15 điểm/);
    const shop = setup("js/game_banhmi.js", "BanhMiGame", `
      window.serve = () => {
        finishOrder({ slot: 0, kind: "special", patience: 60, patienceMax: 60, waited: 0 }, 10, 1);
        return popups.at(-1).text;
      };
    `);
    assert.match(shop.sb.serve(), /\+60 điểm/);
    limit = 6;
    assert.match(shop.sb.serve(), /\+1🍬$/);
  } catch (e) {
    out.push(e.stack);
  }
  return out;
})());

check("Flappy sky: day → sunset → night cross-fade in 1.5 s of steps (60 Hz = 120 Hz), draw-only frames, real moon and stars, calm when asked", (() => {
  const out = [];
  const patch = (s) => s.replace("const phase = skyPhaseOf(score);", "const phase = skyPhaseOf(window.__score != null ? window.__score : score);");
  if (!/const phase = skyPhaseOf\(score\);/.test(read("js/game_flappy.js"))) return ["update() no longer picks the sky from the score"];
  const skyOf = (c) => ({ k: c.a[5][0] === "#8FCBF3" ? "day" : c.a[5][0] === "#6E5FA6" ? "sunset" : c.a[5][0] === "#111733" ? "night" : "?", alpha: c.alpha });
  const skies = (calls) => calls.filter((c) => c.name === "drawSkyBands").map(skyOf);
  const fadeLen = (hz) => {
    const h = gameSkyHarness("js/game_flappy.js", "FlappyGame", { patch });
    h.run(300, hz);
    const first = skies(h.frame());
    if (first.length !== 1 || first[0].k !== "day" || first[0].alpha !== 1) out.push(`a new run starts with ${JSON.stringify(first)}, want day at full alpha`);
    h.sb.__score = 90;
    let ms = 0;
    let mid = null;
    while (ms < 5000) {
      h.run(1000 / hz, hz);
      ms += 1000 / hz;
      const sk = skies(h.frame());
      if (sk.length === 2 && !mid && ms > 600) mid = sk;
      if (sk.length === 1 && sk[0].k === "sunset" && sk[0].alpha === 1) break;
    }
    if (!mid || mid[0].k !== "day" || mid[1].k !== "sunset" || !(mid[1].alpha > 0 && mid[1].alpha < 1)) out.push(`mid-fade frame ${JSON.stringify(mid)} at ${hz} Hz, want day under sunset at partial alpha`);
    const a = h.frame(), b = h.frame();
    if (JSON.stringify(a) !== JSON.stringify(b)) out.push("two draws with no update in between differ (draw has side effects)");
    h.sb.__score = 170;
    h.run(2000, hz);
    const night = h.frame();
    if (skies(night).map((x) => x.k).join() !== "night") out.push(`after score 170 the sky is ${JSON.stringify(skies(night))}`);
    const moon = night.find((c) => c.name === "drawMoon");
    if (!moon || moon.a[4] !== 0.5) out.push("the night sky does not draw tonight's moon phase");
    const stars = night.find((c) => c.name === "drawStars");
    if (!stars || stars.a[1].length < 25 || new Set(stars.a[1].map((st) => st[2])).size < 3) out.push("the night sky has no stars of three sizes");
    if (night.some((c) => c.name === "drawSun")) out.push("a sun at night");
    return ms;
  };
  const f60 = fadeLen(60), f120 = fadeLen(120);
  if (Math.abs(f60 - 1500) > 50) out.push(`the fade takes ${Math.round(f60)} ms at 60 Hz, want 1500`);
  if (Math.abs(f60 - f120) > 20) out.push(`the fade takes ${Math.round(f60)} ms at 60 Hz but ${Math.round(f120)} ms at 120 Hz`);
  const cloudXs = (opts) => {
    const h = gameSkyHarness("js/game_flappy.js", "FlappyGame", opts);
    h.run(200);
    const a = h.frame().filter((c) => c.name === "drawSoftCloud").map((c) => c.a[1]).join();
    h.run(3000);
    const fr = h.frame();
    const st = fr.find((c) => c.name === "drawStars");
    return { a, b: fr.filter((c) => c.name === "drawSoftCloud").map((c) => c.a[1]).join(), calm: st ? st.a[3] : null };
  };
  const live = cloudXs({}), calm = cloudXs({ reduceMotion: true });
  if (live.a === live.b) out.push("Flappy clouds do not drift");
  if (calm.a !== calm.b) out.push("Flappy clouds drift although reduced motion is asked for");
  return [...new Set(out)];
})());
// What every upgraded game sky must do: a dithered gradient each frame, soft clouds that drift with the fixed step (the
// same place after 3 s at 60 and 120 Hz), hold still under reduced motion, and draw-only frames that change nothing.
function gameSkyBasics(file, globalName, opts = {}) {
  const out = [];
  const cloudXsAfter = (ms, hz, more = {}) => {
    const h = gameSkyHarness(file, globalName, Object.assign({}, opts, more));
    h.run(ms, hz);
    const fr = h.frame();
    if (!fr.some((c) => c.name === "drawSkyBands")) out.push(`${file}: a frame without the sky gradient`);
    if (JSON.stringify(fr) !== JSON.stringify(h.frame())) out.push(`${file}: two draws with no update differ`);
    return fr.filter((c) => c.name === "drawSoftCloud").map((c) => Math.round(c.a[1] * 1000)).join();
  };
  const a = cloudXsAfter(100, 60), b60 = cloudXsAfter(3000, 60), b120 = cloudXsAfter(3000, 120);
  if (!a) out.push(`${file}: no soft clouds`);
  if (a === b60) out.push(`${file}: the clouds do not drift`);
  if (b60 !== b120) out.push(`${file}: the clouds drift at another speed at 120 Hz`);
  if (cloudXsAfter(100, 60, { reduceMotion: true }) !== cloudXsAfter(3000, 60, { reduceMotion: true })) out.push(`${file}: the clouds drift although reduced motion is asked for`);
  return out;
}

check("Hứng Kẹo sky: pastel gradient, pale sun, drifting soft clouds; Fever skies flash in steps but hold still when calm", (() => {
  const out = gameSkyBasics("js/minigame.js", "MiniGame");
  const patch = (s) => s.replace("const sky = feverTimer > 0 ?", "const sky = (window.__fever || feverTimer > 0) ?");
  if (!/const sky = feverTimer > 0 \?/.test(read("js/minigame.js"))) out.push("the Fever sky is no longer picked from feverTimer");
  const feverSkies = (more) => {
    const h = gameSkyHarness("js/minigame.js", "MiniGame", Object.assign({ patch }, more));
    h.run(200);
    const first = h.frame().find((c) => c.name === "drawSkyBands").a[5][0];
    h.sb.__fever = true;
    const seen = new Set();
    for (let i = 0; i < 24; i++) { h.run(1000 / 60); seen.add(h.frame().find((c) => c.name === "drawSkyBands").a[5][0]); }
    return { first, seen };
  };
  const live = feverSkies({}), calm = feverSkies({ reduceMotion: true });
  if (live.first !== "#FFD9E8") out.push(`the normal sky starts with ${live.first}`);
  if (live.seen.size !== 2) out.push(`Fever shows ${live.seen.size} skies in 24 steps, want 2 taking turns`);
  if (calm.seen.size !== 1) out.push("the Fever sky flashes although reduced motion is asked for");
  const h = gameSkyHarness("js/minigame.js", "MiniGame");
  h.run(200);
  if (!h.frame().some((c) => c.name === "drawSun")) out.push("no sun in the Hứng Kẹo sky");
  return out;
})());
check("Nón Lá sky: blue → cream gradient, low sun behind hazy far hills, soft clouds drift in steps, calm when asked", (() => {
  const out = gameSkyBasics("js/game_nonla.js", "NonLaGame");
  const h = gameSkyHarness("js/game_nonla.js", "NonLaGame");
  h.run(300);
  const fr = h.frame();
  const sun = fr.find((c) => c.name === "drawSun");
  if (!sun) out.push("no sun in the Nón Lá sky");
  else if (sun.a[2] - sun.a[3] < 120) out.push(`the sun (y ${sun.a[2]}) sits behind the question box`);
  const sky = fr.findIndex((c) => c.name === "drawSkyBands");
  if (sky !== 0) out.push("the sky is not the first thing drawn");
  return out;
})());
check("Quán Bánh Mì sky: dithered blue under the awning, a sun over the roofs, soft clouds behind the houses drift in steps, calm when asked", (() => {
  const out = gameSkyBasics("js/game_banhmi.js", "BanhMiGame");
  const h = gameSkyHarness("js/game_banhmi.js", "BanhMiGame");
  h.run(300);
  const fr = h.frame();
  const clouds = fr.filter((c) => c.name === "drawSoftCloud");
  if (clouds.some((c) => !c.a[5] || c.a[5].y1 > 106)) out.push("the street clouds are not clipped above the pavement");
  if (!fr.some((c) => c.name === "drawSun")) out.push("no sun over the Bánh Mì street");
  return out;
})());
check("rare sights: shooting star wish, rainbow after rain, sparrow (Bông stares), butterfly; rare, timed in steps, nothing pays", (() => {
  const { make } = roomHarness;
  const out = [];
  const snap = (g) => g.R.snapshot();
  const skyTaps = (g) => g.taps.filter((x) => x.who === "sky");

  // When each one may happen
  const fits = (at, kind, weather) => { const g = make({ at, weather }); g.run(50); return g.R.startSky(kind); };
  if (!fits([20, 30], "star") || !fits([23, 30], "star")) out.push("no shooting star at 20:30 / 23:30");
  if (fits([10, 0], "star")) out.push("a shooting star at 10:00");
  if (fits([20, 30], "star", { isRaining: true, temp: 25, weatherCode: 61 })) out.push("a shooting star in the rain");
  if (!fits([10, 0], "sparrow") || !fits([17, 0], "butterfly")) out.push("no sparrow / butterfly in the day");
  if (fits([20, 30], "sparrow") || fits([23, 30], "butterfly")) out.push("a sparrow / butterfly at night");

  // Shooting star: a tap on the window while it flies (or within 1 s after) is a wish, once; later taps are not
  for (const [at, asleep] of [[[20, 30], false], [[23, 30], true]]) {
    const g = make({ at });
    g.run(300);
    g.R.startSky("star");
    g.run(800);
    g.tap({ x: 120, y: 50 });
    g.tap({ x: 120, y: 50 });
    const w = skyTaps(g);
    if (w.length !== 1 || w[0].kind !== "wish" || w[0].asleep !== asleep) out.push(`star at ${at.join(":")}: taps reported ${JSON.stringify(w)} (want one wish, asleep ${asleep})`);
    if (!snap(g).sky.wished) out.push("the wish is not marked");
  }
  {
    const g = make({ at: [20, 30] });
    g.run(300);
    g.R.startSky("star");
    g.run(2700);
    g.tap({ x: 120, y: 50 });
    if (skyTaps(g).length) out.push("a tap 2.7 s after the shooting star appeared (1.2 s after it crossed) still made a wish");
    const grace = make({ at: [20, 30] });
    grace.run(300);
    grace.R.startSky("star");
    grace.run(2200);
    grace.tap({ x: 120, y: 50 });
    if (!skyTaps(grace).some((x) => x.kind === "wish")) out.push("a tap 0.7 s after the star crossed the window was not a wish (want a 1 s grace)");
    const late = make({ at: [20, 30] });
    late.run(300);
    late.R.startSky("star");
    late.run(2600);
    if (snap(late).sky.kind) out.push("the shooting star is still around after 2.6 s");
  }
  // star flight takes as long at 120 Hz
  const starEnd = {};
  for (const hz of [60, 120]) {
    const g = make({ at: [20, 30] });
    g.run(300, hz);
    g.R.startSky("star");
    const t0 = g.clock.now;
    let end = null;
    g.hook = (x, now) => { if (end === null && !x.sky.kind) end = now; };
    g.run(4000, hz);
    starEnd[hz] = end === null ? null : end - t0;
  }
  if (!starEnd[60] || Math.abs(starEnd[60] - 2500) > 60) out.push(`a shooting star lasts ${starEnd[60]} ms (want 2.5 s incl. the wish grace)`);
  if (starEnd[60] && starEnd[120] && Math.abs(starEnd[60] - starEnd[120]) > 40) out.push(`shooting star ${starEnd[60]} vs ${starEnd[120]} ms at 60 / 120 Hz`);

  // Rainbow: 70 s of rain that stops in the day → a rainbow, Ngọc goes to look; 10 s of rain → none; at night → none
  {
    const weather = { isRaining: true, temp: 26, weatherCode: 61 };
    const g = make({ at: [10, 0], weather, seed: 9 });
    g.run(70000);
    weather.isRaining = false;
    weather.weatherCode = 2;
    g.run(100);
    const z = snap(g);
    if (z.sky.kind !== "rainbow") out.push(`70 s of rain stopped at 10:01 → sky "${z.sky.kind}" (want a rainbow)`);
    if (!skyTaps(g).some((x) => x.kind === "rainbow")) out.push("the rainbow arrived without its line");
    let watched = false;
    g.hook = (x) => { if (x.ngoc.mode === "watch" && x.sky.kind === "rainbow") watched = true; };
    g.run(15000);
    if (!watched) out.push("Ngọc never went to look at the rainbow");
    g.hook = null;
    g.run(30000);
    if (snap(g).sky.kind === "rainbow") out.push("the rainbow never fades (still there after 45 s)");
  }
  {
    const weather = { isRaining: true, temp: 26, weatherCode: 61 };
    const g = make({ at: [10, 0], weather });
    g.run(10000);
    weather.isRaining = false;
    g.run(100);
    if (snap(g).sky.kind === "rainbow") out.push("a rainbow after only 10 s of rain");
    const night = { isRaining: true, temp: 26, weatherCode: 61 };
    const h = make({ at: [20, 30], weather: night });
    h.run(70000);
    night.isRaining = false;
    h.run(100);
    if (snap(h).sky.kind === "rainbow") out.push("a rainbow at night");
  }

  // Sparrow: lands on the sill (clear of the goldfish bowl), Bông trots over and stares; a tap shoos it, Bông gives up
  {
    const g = make({ at: [10, 0], seed: 4, placed: ["fish_bowl"] });
    g.run(300);
    g.until((x) => x.bong.mode === "free" && x.bong.state === "idle", 20000);
    g.R.startSky("sparrow");
    g.run(4000);
    let z = snap(g);
    if (Math.round(z.sky.y) !== 85 || z.sky.x < 90 || z.sky.x > 120) out.push(`the sparrow sits at (${z.sky.x.toFixed(1)}, ${z.sky.y}) — want on the sill, x 90–120 (the bowl is at 129–141)`);
    if (z.bong.mode !== "toy" || z.bong.toy !== "bird") out.push(`Bông did not come to stare at the sparrow (${z.bong.mode}/${z.bong.toy})`);
    g.run(3000);
    z = snap(g);
    if (!["lookUp", "reach"].includes(z.bong.state)) out.push(`Bông watching the sparrow is "${z.bong.state}" (want lookUp / reach)`);
    g.tap({ x: z.sky.x, y: z.sky.y - 2 });
    if (!skyTaps(g).some((x) => x.kind === "sparrowShoo")) out.push("tapping the sparrow did not shoo it");
    g.run(3000);
    z = snap(g);
    if (z.sky.kind) out.push("the shooed sparrow is still there after 3 s");
    if (z.bong.toy === "bird") out.push("Bông still stares after the sparrow flew off");
    // left alone it flies off by itself after ~12 s
    const h = make({ at: [10, 0], seed: 4 });
    h.run(300);
    h.R.startSky("sparrow");
    h.run(16000);
    if (snap(h).sky.kind) out.push("a sparrow left alone never flies off");
  }

  // Butterfly: flutters about, rests on the plant pot, flies out; a tap sends it out at once
  {
    const g = make({ at: [10, 0], seed: 6 });
    g.run(300);
    g.R.startSky("butterfly");
    let rested = false, maxX = 0, minX = 999, minY = 999, maxY = 0;
    g.hook = (x) => {
      if (x.sky.kind !== "butterfly") return;
      if (x.sky.phase === "rest") rested = true;
      maxX = Math.max(maxX, x.sky.x); minX = Math.min(minX, x.sky.x); minY = Math.min(minY, x.sky.y); maxY = Math.max(maxY, x.sky.y);
    };
    g.run(40000);
    if (!rested) out.push("the butterfly never rested on the plant pot");
    if (snap(g).sky.kind) out.push("the butterfly is still in the room after 40 s");
    if (minX < 0 || maxX > 240 || minY < 20 || maxY > 190) out.push(`the butterfly left the room box (${minX.toFixed(0)}–${maxX.toFixed(0)}, ${minY.toFixed(0)}–${maxY.toFixed(0)})`);
    const h = make({ at: [10, 0], seed: 6 });
    h.run(300);
    h.R.startSky("butterfly");
    h.run(3000);
    const b = snap(h).sky;
    h.tap({ x: b.x, y: b.y });
    if (!skyTaps(h).some((x) => x.kind === "butterflyShoo")) out.push("tapping the butterfly did not shoo it");
    h.run(4000);
    if (snap(h).sky.kind) out.push("the shooed butterfly is still in the room after 4 s");
  }

  // Rare: by themselves, 20 min at night gives 2–7 shooting stars; 20 min by day 2–7 sparrows / butterflies; none at once
  for (const at of [[19, 30], [10, 0]]) {
    const g = make({ at, seed: 21 });
    let n = 0, prev = "";
    g.hook = (x) => { if (x.sky.kind && x.sky.kind !== prev) n++; prev = x.sky.kind; };
    g.run(20 * 60000);
    if (n < 2 || n > 7) out.push(`${at.join(":")}: ${n} rare sights in 20 min (want 2–7)`);
  }

  // Wiring, lines, nothing pays
  if (!/const ROOM_MOMENTS = \[[^\]]*"sky"/.test(app)) out.push("rare sights are not routed to speakRoomMoment");
  const moment = extractFunction(app, "speakRoomMoment");
  if (!/who === "sky" && detail\.kind !== "wish" && busy\) return/.test(moment)) out.push("an arriving rainbow / sparrow / butterfly can talk over another line");
  const sl = data.skyLines || {};
  ["wish", "wishAsleep", "rainbow", "sparrow", "butterfly"].forEach((k) => { if (!(sl[k] || []).length) out.push(`skyLines.${k} missing`); });
  return out;
})());

check("couple gestures: a held finger on Khánh opens the list; each gesture plays and ends (60 Hz = 120 Hz); levels gate them; nothing pays", (() => {
  const { make } = roomHarness;
  const out = [];
  const snap = (g) => g.R.snapshot();
  const acts = data.coupleActions || [];
  const lines = data.coupleLines || {};

  // Data: the list matches the room, levels ascend from 1, every gesture has lines
  const kinds = make({ at: [10, 0] }).R.COUPLE_KINDS || [];
  if (acts.map((a) => a.id).join() !== kinds.join()) out.push(`coupleActions ${acts.map((a) => a.id)} vs room ${kinds}`);
  if (!acts.length || acts[0].level !== 1) out.push("the first gesture must be open from level 1");
  acts.forEach((a, i) => {
    if (!a.name || !a.emoji) out.push(`gesture ${a.id} needs a name and an emoji`);
    if (i && a.level <= acts[i - 1].level) out.push(`gesture levels must ascend (${acts[i - 1].id} ${acts[i - 1].level} → ${a.id} ${a.level})`);
    if ((lines[a.id] || []).length < 3) out.push(`coupleLines.${a.id} needs ≥ 3 lines`);
  });
  if (!(lines.bedtime || []).length) out.push("coupleLines.bedtime missing");

  // A finger held 0.6 s on Khánh: the list opens once and the click after it is swallowed; a quick tap is a chat
  const apart = (g) => g.until((x) => x.khanh.mode === "free" && Math.abs(x.ngoc.x - x.khanh.x) > 30, 30000);
  let g = make({ at: [10, 0], seed: 5 });
  g.run(300);
  if (!apart(g)) out.push("Ngọc and Khánh never stood apart");
  let p = snap(g).tap.khanh;
  g.pointer("pointerdown", p);
  g.run(600);
  g.pointer("pointerup", p);
  g.tap(p);
  let ks = g.taps.filter((x) => x.who === "khanh" || x.who === "couplePicker").map((x) => x.who);
  if (ks.join() !== "couplePicker") out.push(`holding Khánh reported ${ks} (want couplePicker, no chat)`);
  g.run(1000);
  apart(g);
  p = snap(g).tap.khanh;
  g.pointer("pointerdown", p);
  g.run(150);
  g.pointer("pointerup", p);
  g.tap(p);
  ks = g.taps.filter((x) => x.who === "khanh" || x.who === "couplePicker").map((x) => x.who);
  if (ks.join() !== "couplePicker,khanh") out.push(`a quick tap on Khánh reported ${ks.slice(1)} (want one chat)`);
  // a finger that slides off is not a hold
  apart(g);
  p = snap(g).tap.khanh;
  g.pointer("pointerdown", p);
  g.pointer("pointermove", { x: p.x + 9, y: p.y + 4 });
  g.run(700);
  g.pointer("pointerup", { x: p.x + 9, y: p.y + 4 });
  if (g.taps.filter((x) => x.who === "couplePicker").length !== 1) out.push("a finger sliding off Khánh still opened the list");
  // asleep: no list
  const night = make({ at: [23, 30] });
  night.run(300);
  p = snap(night).tap.khanh;
  night.pointer("pointerdown", p);
  night.run(700);
  night.pointer("pointerup", p);
  if (night.taps.some((x) => x.who === "couplePicker")) out.push("holding Khánh asleep opened the gesture list");
  const refused = night.R.startCouple("five");
  if (!refused || refused.ok || refused.reason !== "bedtime") out.push(`startCouple at 23:30 → ${JSON.stringify(refused)} (want bedtime)`);
  const bad = make({ at: [10, 0] }).R.startCouple("nope");
  if (!bad || bad.ok || bad.reason !== "unknown") out.push(`startCouple("nope") → ${JSON.stringify(bad)}`);

  // Each gesture: Ngọc comes over, one line when it really starts, the right poses, then back to normal
  const want = {
    plane: (x) => x.scene.props.length === 1 && ["five", "happy"].includes(x.look.ngoc[0]),
    bubbles: (x) => x.look.khanh[0] === "happy" && typeof x.look.ngoc[1].blow === "boolean",
    flower: (x) => x.look.ngoc[0] === (x.scene.timer < 95 ? "idle" : "shy"),
    earbuds: (x) => x.scene.props.length === 1 && x.look.ngoc[0] === "happy",
    five: (x, t) => (t < 400 ? x.look.khanh[0] === "five" && x.look.ngoc[0] === "five" : true),
    pat: (x) => x.look.khanh[0] === "pat" && x.look.ngoc[0] === "patted",
    kiss: (x, t) => (t > 400 && t < 1200 ? x.look.khanh[0] === "kissed" && x.look.ngoc[0] === "kiss" : true),
    slowdance: (x) => x.scene.combined,
    backhug: (x) => x.scene.combined,
    piggy: (x) => x.scene.phase === "down" || x.scene.combined
  };
  const length = {};
  for (const kind of kinds) {
    for (const hz of [60, 120]) {
      const h = make({ at: [10, 0], seed: 7 });
      h.run(300, hz);
      h.until((x) => x.khanh.mode === "free" && x.ngoc.mode === "wander", 30000, hz);
      const r = h.R.startCouple(kind);
      if (!r || !r.ok) { out.push(`${kind}: startCouple at 10:00 → ${JSON.stringify(r)}`); continue; }
      if (!h.until((x) => x.scene.kind === kind && x.scene.phase !== "gather", 10000, hz)) { out.push(`${kind}: Ngọc never got to his side`); continue; }
      const t0 = h.clock.now;
      let bad = 0, end = null, maxK = 0, minK = 999, minN = 999, maxN = 0, ridden = true, clapped = false, endGap = 0;
      h.hook = (x, now) => {
        if (end !== null) return;
        if (!x.scene.kind) { end = now; endGap = Math.abs(x.ngoc.x - x.khanh.x); return; }
        if (!want[kind](x, now - t0)) bad++;
        maxK = Math.max(maxK, x.khanh.x); minK = Math.min(minK, x.khanh.x); maxN = Math.max(maxN, x.ngoc.x); minN = Math.min(minN, x.ngoc.x);
        if (kind === "piggy" && (x.scene.phase === "carry" || x.scene.phase === "back") && x.ngoc.x !== x.khanh.x) ridden = false;
        if (kind === "five" && x.scene.timer > 30 && x.look.khanh[1] && x.look.khanh[1].clap) clapped = true;
      };
      h.run(15000, hz);
      h.hook = null;
      length[`${kind}@${hz}`] = end === null ? null : end - t0;
      if (end === null) { out.push(`${kind} (${hz} Hz) never ended`); continue; }
      if (bad) out.push(`${kind} (${hz} Hz): ${bad} steps with the wrong pose`);
      if (hz === 60) {
        const said = h.taps.filter((x) => x.who === "couple");
        if (said.length !== 1 || said[0].kind !== kind) out.push(`${kind}: lines reported ${JSON.stringify(said)} (want one)`);
        if (minK < 80 || maxK > 168 || minN < 68 || maxN > 182) out.push(`${kind}: Khánh ${minK}–${maxK}, Ngọc ${minN}–${maxN} (want them on the open floor)`);
        if (kind === "piggy" && !ridden) out.push("piggy: Ngọc is not on his back while he walks");
        if (kind === "piggy" && maxK - minK < 25) out.push(`piggy: Khánh only walked ${maxK - minK} px with her on his back`);
        if (kind === "five" && !clapped) out.push("five: their hands never met");
        const z = snap(h);
        // (at 10:00 she may go and water the plant afterwards: that is her own morning routine)
        if (z.khanh.mode !== "free" || !["wander", "toPlant", "water", "fromPlant"].includes(z.ngoc.mode)) out.push(`${kind}: afterwards Khánh ${z.khanh.mode} / Ngọc ${z.ngoc.mode}`);
        if (endGap < 6 && kind === "piggy") out.push("piggy: she did not get down beside him");
      }
    }
    const a = length[`${kind}@60`], b = length[`${kind}@120`];
    if (a && b && Math.abs(a - b) > 60) out.push(`${kind} lasts ${a} vs ${b} ms at 60 / 120 Hz`);
  }
  if (length["five@60"] && (length["five@60"] < 1500 || length["five@60"] > 2500)) out.push(`five lasts ${length["five@60"]} ms`);
  if (length["slowdance@60"] && (length["slowdance@60"] < 7000 || length["slowdance@60"] > 9000)) out.push(`slow dance lasts ${length["slowdance@60"]} ms (want ~8 s)`);

  // "Ôm anh" ends a gesture (she hugs him instead); 22:00 ends one (off to bed)
  g = make({ at: [10, 0], seed: 7 });
  g.run(300);
  g.R.startCouple("backhug");
  g.until((x) => x.scene.kind === "backhug" && x.scene.phase === "act", 10000);
  g.R.triggerHug();
  if (snap(g).scene.kind || snap(g).ngoc.mode !== "toKhanh") out.push(`"Ôm anh" during a back hug: scene ${snap(g).scene.kind}, Ngọc ${snap(g).ngoc.mode}`);
  g = make({ at: [21, 59, 55], seed: 7 });
  g.run(100);
  g.R.startCouple("piggy");
  let carried = false;
  g.hook = (x) => { if (x.scene.kind === "piggy" && x.scene.combined && !x.bedtime) carried = true; };
  g.run(6000);
  g.hook = null;
  if (!carried) out.push("the 22:00 check never saw the piggyback start");
  const z = snap(g);
  if (z.scene.kind || !["toBed", "sleep"].includes(z.khanh.mode)) out.push(`22:00 during a piggyback: scene ${z.scene.kind}, Khánh ${z.khanh.mode}`);
  if (Math.abs(z.ngoc.x - z.khanh.x) < 6 && z.ngoc.mode !== "sleep") out.push("22:00 during a piggyback left Ngọc inside Khánh");

  // app.js: the list (textContent, level gate), lines, the tip, the level-up note; nothing pays
  const fns = ["openCouplePicker", "chooseCouple", "speakCouple", "maybeCoupleTip"].map((n) => [n, extractFunction(app, n)]);
  fns.forEach(([n, src]) => {
    if (!src) out.push(`app.js has no ${n}`);
    else if (/addRewards|state\.candy|state\.xp|grant/.test(src)) out.push(`${n} pays a reward`);
  });
  const picker = (fns[0] || [])[1] || "";
  if (/innerHTML/.test(picker)) out.push("the gesture list is built with innerHTML");
  if (!/const open = state\.level >= a\.level/.test(picker) || !/btn\.disabled = !open/.test(picker)) out.push("the gesture list does not lock gestures above the level");
  if (!/RoomScene\.startCouple\(id\)/.test((fns[1] || [])[1] || "")) out.push("choosing a gesture does not start it in the room");
  const cb = app.slice(app.indexOf("RoomScene.init("), app.indexOf("RoomScene.init(") + 4000);
  if (!/who === "couplePicker"\) \{\s*openCouplePicker\(\)/.test(cb) || !/who === "couple"\) \{\s*speakCouple\(detail\.kind\)/.test(cb)) out.push("the room's couplePicker / couple are not routed");
  if (!/bd\.id === "modalCouple" && performance\.now\(\) - couplePickerOpenedAt < 400\) return/.test(app)) out.push("a ghost click after the hold can close the gesture list at once");
  if (!/coupleTipSeen: false/.test(app)) out.push("coupleTipSeen is not in DEFAULT_STATE");
  if (!/a\.level > levelBefore && a\.level <= state\.level/.test(extractFunction(app, "addRewards"))) out.push("levelling up does not mention a newly opened gesture");
  const html = read("index.html");
  if (!/id="modalCouple"/.test(html) || !/aria-label="Đóng" data-close="modalCouple"/.test(html) || !/id="coupleGrid"/.test(html)) out.push("index.html: #modalCouple with a labelled ✕ and #coupleGrid");
  ["drawPatHand", "drawBackHug", "drawPiggyback"].forEach((n) => { if (!room.includes(`PixelSprites.${n}(`)) out.push(`the room never draws ${n}`); });
  if (!/drag\.target === "khanh"/.test(room)) out.push("holding Khánh is not handled");
  return out;
})());

check("reactions: a study round → high five, a good Bánh Mì run → bánh mì together, today's answer → his phone; after the modal closes, not at night; nothing pays", (() => {
  const { make } = roomHarness;
  const out = [];
  const snap = (g) => g.R.snapshot();
  const reacts = (g) => g.taps.filter((x) => x.who === "react").map((x) => x.kind);

  // Queued while a modal covers the room; played once it is closed (one per kind)
  for (const [kind, sceneKind] of [["study", "five"], ["banhmi", "banhmi"], ["answer", "phone"]]) {
    const modal = { open: true };
    const g = make({ at: [10, 0], seed: 8, modal });
    g.run(300);
    g.R.react(kind);
    g.R.react(kind);
    g.run(5000);
    if (snap(g).scene.kind || reacts(g).length) out.push(`${kind}: played while the modal was still open`);
    if (snap(g).pendingReacts.join() !== kind) out.push(`${kind}: queue is ${snap(g).pendingReacts} (want one ${kind})`);
    modal.open = false;
    if (!g.until((x) => x.scene.kind === sceneKind, 20000)) { out.push(`${kind}: never started after the modal closed`); continue; }
    const looks = new Set();
    const ngocModes = new Set();
    g.hook = (x) => {
      if (x.scene.kind !== sceneKind) return;
      looks.add(`${x.look.khanh[0]}:${x.look.khanh[1].prop || ""}|${x.look.ngoc[0]}:${x.look.ngoc[1].prop || ""}`);
      ngocModes.add(x.ngoc.mode);
    };
    if (!g.until((x) => !x.scene.kind, 15000)) out.push(`${kind}: never ended`);
    g.hook = null;
    g.run(20000);
    if (reacts(g).join() !== kind) out.push(`${kind}: lines ${reacts(g)} (want one ${kind}, no repeat)`);
    const L = [...looks];
    if (kind === "study" && !L.some((l) => l.startsWith("five:|five:"))) out.push(`study: no high five (${L})`);
    if (kind === "banhmi" && !L.some((l) => l === "idle:banhmi|idle:banhmi")) out.push(`banhmi: they never eat together (${L})`);
    if (kind === "answer" && !(L.some((l) => l.startsWith("idle:phone")) && L.some((l) => l.startsWith("happy:phone")))) out.push(`answer: no reading then smiling at the phone (${L})`);
    if (kind === "answer" && ngocModes.has("scene")) out.push("answer: Ngọc was pulled into the phone moment (it is his alone)");
  }
  // bánh mì eating time is the same at 120 Hz
  const eat = {};
  for (const hz of [60, 120]) {
    const g = make({ at: [10, 0], seed: 8 });
    g.run(300, hz);
    g.R.react("banhmi");
    g.until((x) => x.scene.kind === "banhmi" && x.scene.phase === "eat", 20000, hz);
    const t0 = g.clock.now;
    g.until((x) => !x.scene.kind, 15000, hz);
    eat[hz] = g.clock.now - t0;
  }
  if (Math.abs(eat[60] - 6000) > 100 || Math.abs(eat[60] - eat[120]) > 40) out.push(`eating the bánh mì takes ${eat[60]} / ${eat[120]} ms at 60 / 120 Hz (want 6 s)`);
  // at night it is dropped
  const night = make({ at: [23, 30] });
  night.run(300);
  night.R.react("study");
  night.run(2000);
  if (snap(night).pendingReacts.length || snap(night).scene.kind || reacts(night).length) out.push("a reaction queued at night was not dropped");
  if (snap(night).khanh.mode !== "sleep") out.push("a reaction at night woke Khánh");

  // app.js: the three triggers, the line, nothing pays
  if (!/typeof RoomScene !== "undefined" && RoomScene\.react\) RoomScene\.react\("study"\)/.test(extractFunction(app, "grantStudyReward"))) out.push("a study round does not queue the high five");
  if (!/own && rewarded && \(\(served \|\| 0\) >= 8 \|\| isNewBest\) && typeof RoomScene !== "undefined" && RoomScene\.react\) RoomScene\.react\("banhmi"\)/.test(extractFunction(app, "handleArcadeGameOver"))) out.push("a good Bánh Mì run does not queue the bánh mì");
  const answer = extractFunction(app, "saveDailyAnswer");
  const firstBlock = answer.slice(answer.indexOf("if (first) {"), answer.indexOf("} else {", answer.indexOf("if (first) {")));
  if (!/RoomScene\.react\("answer"\)/.test(firstBlock)) out.push("only the first answer of the day should queue the phone moment");
  const speak = extractFunction(app, "speakReact");
  if (!speak || /addRewards|state\.candy|state\.xp|grant/.test(speak)) out.push("speakReact missing or pays");
  if (!/who === "react"\) \{\s*speakReact\(detail\.kind, fresh\)/.test(app)) out.push("the room's react lines are not routed");
  ["study", "banhmi", "answer"].forEach((k) => { if (((data.reactLines || {})[k] || []).length < 3) out.push(`reactLines.${k} needs ≥ 3 lines`); });
  return out;
})());

check("daily routines: watering (morning), laptop + tea (afternoon), zoomies and the box (evening); once a day, in their hours, clear of decor, nothing pays (60 Hz = 120 Hz)", (() => {
  const { make } = roomHarness;
  const out = [];
  const snap = (g) => g.R.snapshot();
  const allDecor = data.decorItems.map((d) => d.id);
  const lines = (g, kind) => g.taps.filter((x) => x.who === "routine" && x.kind === kind).length;
  const hits = (set, cells, id) => { const d = cells.get(`decor:${id}`); return d ? [...set].filter((i) => d.has(i)).length : 0; };
  const startWhenFree = (g, kind, free, hz = 60) => {
    if (!g.until(free, 30000, hz)) return false;
    return g.R.startRoutine(kind);
  };
  const ngocFree = (s) => s.ngoc.mode === "wander" && s.ngoc.state === "idle";
  const khanhFree = (s) => s.khanh.mode === "free" && s.khanh.state === "idle" && !s.scene.kind;
  const bongFree = (s) => s.bong.mode === "free" && s.bong.state !== "happy";
  // how often a routine starts by itself in `min` minutes from `at`
  const starts = (at, seed, pred, min = 10) => {
    const g = make({ at, placed: allDecor, seed });
    let n = 0;
    let was = false;
    g.hook = (s) => { const now = pred(s); if (now && !was) n++; was = now; };
    g.run(min * 60000);
    return { n, g };
  };

  // ---- watering the plant ----
  const w = starts([8, 0], 3, (s) => s.ngoc.mode === "water");
  if (w.n !== 1) out.push(`watering started ${w.n} times in 10 morning minutes (want once a day)`);
  if (lines(w.g, "water") !== 1) out.push(`the watering line came ${lines(w.g, "water")} times (want once)`);
  if (snap(w.g).ngoc.y !== 161) out.push(`after watering Ngọc is at y ${snap(w.g).ngoc.y} (want back on 161)`);
  if (starts([15, 0], 3, (s) => s.ngoc.mode === "water", 3).n) out.push("Ngọc waters the plant at 15:00 (mornings only)");
  for (const hz of [60, 120]) {
    const g = make({ at: [8, 0], placed: allDecor, seed: 5 });
    if (!startWhenFree(g, "water", ngocFree, hz)) { out.push(`watering could not start at ${hz} Hz`); continue; }
    let down = 0;
    let pour = false;
    g.hook = (s) => { down = Math.max(down, s.ngoc.y); if (s.ngoc.mode === "water" && s.look.ngoc[1].prop === "can" && s.look.ngoc[1].pour) pour = true; };
    g.until((s) => s.ngoc.mode === "water", 30000, hz);
    const t0 = g.clock.now;
    g.until((s) => s.ngoc.mode !== "water", 15000, hz);
    const t = g.clock.now - t0;
    if (hz === 60) {
      // her feet beside the pot, clear of the cat bed and the rest
      g.cells.clear();
      g.hook = null;
      g.R.startRoutine("water"); // refused: once a day
      if (snap(g).routine.waterDay === "" || snap(g).ngoc.mode === "toPlant") out.push("watering started twice the same day");
    }
    g.hook = null;
    if (Math.abs(t - 4000) > 100) out.push(`pouring lasts ${t} ms at ${hz} Hz (want 4 s)`);
    if (down !== 174) out.push(`Ngọc went down to y ${down} at ${hz} Hz (want 174, beside the pot)`);
    if (!pour) out.push(`no tipped watering can while she pours (${hz} Hz)`);
    if (!g.until((s) => s.ngoc.mode === "wander" && s.ngoc.y === 161, 20000, hz)) out.push(`she never walked back up to her floor line (${hz} Hz)`);
  }
  {
    const g = make({ at: [8, 0], placed: allDecor, seed: 5 });
    startWhenFree(g, "water", ngocFree);
    g.until((s) => s.ngoc.mode === "water", 30000);
    g.run(500);
    g.cells.clear();
    g.record();
    const feet = new Set([...(g.cells.get("stand:ngoc") || [])].filter((i) => Math.floor(i / 240) >= 172));
    ["bong_bed", "plant", "cat_tree", "bean_bag"].forEach((id) => { const n = hits(feet, g.cells, id); if (n) out.push(`watering: Ngọc's feet on ${id} (${n} px)`); });
    // interrupted ("Ôm anh"): she is back on her floor line by the time she hugs him
    g.R.triggerHug();
    if (!g.until((s) => s.ngoc.mode === "hug", 20000)) out.push("a hug while watering never came");
    else if (snap(g).ngoc.y !== 161) out.push(`hugging at y ${snap(g).ngoc.y} after watering (want 161)`);
  }

  // ---- the laptop ----
  const l = starts([15, 0], 4, (s) => s.scene.kind === "laptop");
  if (l.n !== 1) out.push(`the laptop came ${l.n} times in 10 afternoon minutes (want once a day)`);
  if (starts([10, 0], 4, (s) => s.scene.kind === "laptop", 3).n) out.push("Khánh works on his laptop at 10:00 (afternoons only)");
  for (const [placed, label] of [[allDecor, "with a tea table"], [[], "without decor"]]) {
    const g = make({ at: [15, 0], placed, seed: 6 });
    if (!startWhenFree(g, "laptop", khanhFree)) { out.push(`laptop could not start ${label}`); continue; }
    const phases = [];
    const looks = new Set();
    let mugDown = false;
    g.hook = (s) => {
      if (s.scene.kind !== "laptop") return;
      if (phases[phases.length - 1] !== s.scene.phase) phases.push(s.scene.phase);
      const [k, ke] = s.look.khanh;
      looks.add(k === "laptop" ? (ke.sip ? "sip" : ke.happy ? "up" : "type") : k);
      if (s.scene.phase === "bring" && s.look.ngoc[1].prop === "mug") looks.add("ngocMug");
      if (s.routine.mugDown) mugDown = true;
    };
    if (!g.until((s) => !s.scene.kind, 60000)) out.push(`laptop never ended ${label}`);
    g.hook = null;
    const want = placed.length ? "type,fetch,bring,give,work" : "type,bring,give,work";
    const got = phases.filter((ph, i) => !(i === 0 && ph === "gather")).join(); // no walk when he already stands on the rug
    if (got !== want) out.push(`laptop phases ${phases} ${label} (want [gather,]${want})`);
    ["type", "up", "sip", "ngocMug"].forEach((k) => { if (!looks.has(k)) out.push(`laptop ${label}: never "${k}" (${[...looks]})`); });
    if (!mugDown) out.push(`laptop ${label}: the mug never went down beside him`);
    if (lines(g, "tea") !== 1) out.push(`laptop ${label}: the tea line came ${lines(g, "tea")} times (want once)`);
    if (snap(g).khanh.mode !== "free" || snap(g).ngoc.mode === "scene") out.push(`laptop ${label}: they are not free afterwards`);
  }
  // seated on the floor: only on the rug, wherever he sits (96 … 136)
  for (const [tapX, home] of [[80, 96], [183, 136]]) {
    const g = make({ at: [15, 0], placed: allDecor, seed: 6 });
    g.until(khanhFree, 30000);
    g.tap({ x: tapX, y: 183 });
    const stop = Math.min(182, tapX);
    if (!g.until((s) => Math.abs(s.khanh.x - stop) <= 1, 10000) || !g.R.startRoutine("laptop")) { out.push(`laptop could not start after a floor tap at ${tapX}`); continue; }
    if (!g.until((s) => s.scene.phase === "type", 20000)) { out.push("never sat down at the laptop"); continue; }
    if (snap(g).khanh.x !== home) out.push(`sat at x ${snap(g).khanh.x} after walking from ${tapX} (want ${home})`);
    g.cells.clear();
    g.record();
    if (!g.cells.get("laptop")) out.push("Khánh at the laptop is not drawn with drawKhanhLaptop");
    allDecor.filter((id) => id !== "rug").forEach((id) => { const n = hits(g.cells.get("laptop") || new Set(), g.cells, id); if (n) out.push(`Khánh at the laptop (x ${home}) overlaps ${id} on ${n} px`); });
  }

  // ---- the zoomies ----
  const z = starts([20, 0], 7, (s) => s.bong.toy === "zoom");
  if (z.n !== 1) out.push(`the zoomies came ${z.n} times in 10 evening minutes (want once a day)`);
  if (starts([15, 0], 7, (s) => s.bong.toy === "zoom", 3).n) out.push("Bông gets the zoomies at 15:00 (evenings only)");
  const run = {};
  for (const hz of [60, 120]) {
    const g = make({ at: [20, 0], seed: 9 });
    if (!startWhenFree(g, "zoom", bongFree, hz)) { out.push(`zoomies could not start at ${hz} Hz`); continue; }
    const t0 = g.clock.now;
    let lo = 999;
    let hi = 0;
    g.hook = (s) => { if (s.bong.toy === "zoom") { lo = Math.min(lo, s.bong.x); hi = Math.max(hi, s.bong.x); } };
    if (!g.until((s) => s.bong.toy !== "zoom", 20000, hz)) out.push(`the zoomies never ended (${hz} Hz)`);
    g.hook = null;
    run[hz] = g.clock.now - t0;
    if (lo > 64 || hi < 180) out.push(`zoomies only covered x ${lo}–${hi} (${hz} Hz)`);
    if (snap(g).bong.y !== 164 || snap(g).bong.mode !== "free") out.push(`after the zoomies Bông is ${snap(g).bong.mode} at y ${snap(g).bong.y}`);
  }
  if (Math.abs((run[60] || 0) - (run[120] || 0)) > 60) out.push(`the zoomies last ${run[60]} / ${run[120]} ms at 60 / 120 Hz`);

  // ---- the cardboard box ----
  {
    const day = make({ at: [15, 0], placed: allDecor });
    day.run(500);
    day.cells.clear();
    day.record();
    if (day.cells.get("box")) out.push("the cardboard box is out at 15:00 (evenings only)");
    const g = make({ at: [20, 0], placed: allDecor, seed: 10 });
    g.run(500);
    g.cells.clear();
    g.record();
    if (!g.cells.get("box")) out.push("no cardboard box at 20:00");
    allDecor.filter((id) => id !== "rug").forEach((id) => { const n = hits(g.cells.get("box") || new Set(), g.cells, id); if (n) out.push(`the box overlaps ${id} on ${n} px`); });
    // a tap on the box (Bông away from it): she comes, hops in, peeks and hides, hops out
    if (!g.until((s) => bongFree(s) && Math.abs(s.bong.x - 148) > 16, 60000)) out.push("Bông never left the box's spot");
    g.tap(snap(g).tap.box);
    if (snap(g).bong.toy !== "box") out.push(`a tap on the box did not send Bông (${snap(g).bong.mode}/${snap(g).bong.toy})`);
    if (!g.until((s) => s.bong.inBox, 20000)) out.push("Bông never got into the box");
    else {
      const ys = new Set();
      g.hook = (s) => { if (s.bong.inBox) ys.add(s.bong.y); };
      g.cells.clear();
      g.record();
      if (!g.cells.get("box")) out.push("box not drawn while Bông is inside");
      if (!g.until((s) => s.bong.toy !== "box", 20000)) out.push("Bông never got out of the box");
      g.hook = null;
      if (!ys.has(164) || !ys.has(168)) out.push(`inside the box Bông should peek (164) and hide (168): ${[...ys]}`);
      if (snap(g).bong.y !== 164) out.push(`out of the box Bông is at y ${snap(g).bong.y}`);
      if (lines(g, "box") !== 1) out.push(`the box line came ${lines(g, "box")} times (want once)`);
    }
    // 22:00: off to bed, the box is put away
    const late = make({ at: [21, 59, 50], placed: allDecor, seed: 10 });
    late.run(300);
    late.R.startRoutine("box");
    late.run(15000);
    late.cells.clear();
    late.record();
    if (late.cells.get("box") || snap(late).bong.toy === "box") out.push("the box (or Bông in it) is still there at 22:00");
  }

  // ---- app.js: lines only ----
  if (!/const AUTO_MOMENTS = \[[^\]]*"routine"/.test(app) || !/const ROOM_MOMENTS = \[[^\]]*"routine"/.test(app)) out.push("routine lines are not an automatic room moment");
  const speak = extractFunction(app, "speakRoomMoment");
  const branch = speak.slice(speak.indexOf('} else if (who === "routine"'), speak.indexOf('} else if (who === "bongGesture"'));
  if (!branch || /addRewards|state\.candy|state\.xp|grant/.test(branch)) out.push("the routine lines are missing or pay");
  ["water", "tea", "zoom", "box"].forEach((k) => { if (((data.routineLines || {})[k] || []).length < 3) out.push(`routineLines.${k} needs ≥ 3 lines`); });
  return out;
})());

check("meals: lunch (11–13h) and dinner (18–20h) on the rug, once each a day and only in their hours; they sit behind a tray and eat, Khánh feeds her, Bông begs and gets a bit; clear of decor; \"Ôm anh\" ends it; nothing pays (60 Hz = 120 Hz)", (() => {
  const { make } = roomHarness;
  const out = [];
  const snap = (g) => g.R.snapshot();
  const allDecor = data.decorItems.map((d) => d.id);
  const hits = (set, cells, id) => { const d = cells.get(`decor:${id}`); return d ? [...set].filter((i) => d.has(i)).length : 0; };
  const lines = (g, kind) => g.taps.filter((x) => x.who === "routine" && x.kind === kind).length;
  const allFree = (s) => !s.scene.kind && s.ngoc.mode === "wander" && s.ngoc.state === "idle" && s.khanh.mode === "free" && s.khanh.state === "idle"
    && s.bong.mode === "free" && s.bong.state !== "happy";
  // how often a meal starts by itself in `min` minutes from `at`
  const starts = (at, seed, min, opts = {}) => {
    const g = make({ at, placed: allDecor, seed, ...opts });
    let n = 0;
    let was = false;
    g.hook = (x) => { const now = x.scene.kind === "meal"; if (now && !was) n++; was = now; };
    g.run(min * 60000);
    g.hook = null;
    return { n, g };
  };

  // 1) by itself: once in its hours (one line), never outside them or under a window
  for (const [at, kind] of [[[11, 30], "lunch"], [[18, 30], "dinner"]]) {
    const r = starts(at, 3, 6);
    if (r.n !== 1) out.push(`${kind} started ${r.n} times in 6 minutes at ${at.join(":")} (want once a day)`);
    if (lines(r.g, kind) !== 1) out.push(`the ${kind} line came ${lines(r.g, kind)} times (want once)`);
  }
  for (const at of [[10, 0], [15, 0], [20, 30]]) if (starts(at, 3, 2).n) out.push(`a meal started by itself at ${at.join(":")}`);
  if (starts([18, 30], 3, 2, { modal: { open: true } }).n) out.push("a meal started while a window covered the room");

  // 2) the whole dinner at 60 and 120 Hz
  const len = {};
  for (const hz of [60, 120]) {
    const g = make({ at: [18, 30], placed: allDecor, seed: 5 });
    if (!g.until(allFree, 60000, hz) || !g.R.startRoutine("dinner")) { out.push(`dinner could not start at ${hz} Hz`); continue; }
    const phases = [];
    const seen = new Set();
    let t0 = null;
    let t1 = null;
    let begged = false;
    let fed = false;
    g.hook = (x, now) => {
      if (x.scene.kind !== "meal") return;
      if (phases[phases.length - 1] !== x.scene.phase) phases.push(x.scene.phase);
      if (x.scene.phase === "gather") return;
      if (t0 === null) t0 = now;
      t1 = now;
      const [k, ke] = x.look.khanh;
      const [n, ne] = x.look.ngoc;
      if (k !== "meal" || n !== "meal") seen.add(`not seated ${k}/${n} in ${x.scene.phase}`);
      if (ke.bite) seen.add("kBite");
      if (ne.bite) seen.add("nBite");
      if (ke.feed) seen.add(ke.side === 1 ? "feedHer" : "feedBong");
      if (x.routine.begging) begged = true;
      if (x.scene.phase === "share" && x.bong.state === "happy") fed = true;
    };
    if (!g.until((x) => !x.scene.kind, 60000, hz)) { out.push(`dinner never ended (${hz} Hz)`); continue; }
    g.hook = null;
    len[hz] = t1 - t0;
    if (hz !== 60) continue;
    if (phases.join() !== "gather,sit,eat,feed,more,share,done") out.push(`dinner phases ${phases} (want gather,sit,eat,feed,more,share,done)`);
    ["kBite", "nBite", "feedHer", "feedBong"].forEach((k) => { if (!seen.has(k)) out.push(`dinner: never ${k}`); });
    [...seen].filter((k) => k.startsWith("not seated")).forEach((k) => out.push(`dinner: ${k}`));
    if (!begged) out.push("Bông never came to beg at dinner");
    if (!fed) out.push("Bông was never given a bit");
    const after = snap(g);
    if (after.khanh.mode !== "free" || after.ngoc.mode === "scene" || after.bong.toy === "meal") out.push(`after dinner ${after.khanh.mode}/${after.ngoc.mode}/${after.bong.toy} (want them free)`);
    // once a day: no second dinner today, lunch is a meal of its own, dinner again tomorrow
    g.until(allFree, 60000);
    if (g.R.startRoutine("dinner")) out.push("a second dinner the same day");
    g.until(allFree, 60000);
    if (!g.R.startRoutine("lunch")) out.push("no lunch after dinner (each meal is once a day on its own)");
    g.until((x) => !x.scene.kind, 60000);
    g.clock.now += 24 * 3600 * 1000;
    if (!g.until(allFree, 60000) || !g.R.startRoutine("dinner")) out.push("no dinner the next day");
  }
  if (!(len[60] > 12500 && len[60] < 13500 && Math.abs(len[60] - len[120]) <= 60)) out.push(`seated ${len[60]} ms at 60 Hz vs ${len[120]} at 120 Hz (want ~13 s both)`);

  // 3) seated behind the tray on the rug, clear of every other decor item, with the tray drawn; no tray once it ends
  for (const kind of ["lunch", "dinner"]) {
    const g = make({ at: kind === "lunch" ? [11, 30] : [18, 30], placed: allDecor, seed: 7 });
    if (!g.until(allFree, 60000) || !g.R.startRoutine(kind)) { out.push(`${kind} could not start for the layout check`); continue; }
    if (!g.until((x) => x.scene.phase === "eat", 30000)) { out.push(`never sat down to ${kind}`); continue; }
    const s0 = snap(g);
    if (s0.khanh.x !== 102 || s0.ngoc.x !== 122) out.push(`${kind}: seated at x ${s0.khanh.x} / ${s0.ngoc.x} (want 102 / 122)`);
    if (!s0.routine.meal || s0.routine.mealKind !== kind) out.push(`${kind}: snapshot says ${s0.routine.meal}/${s0.routine.mealKind}`);
    g.cells.clear();
    g.record();
    ["meal:khanh", "meal:ngoc", "tray"].forEach((tagName) => {
      const c = g.cells.get(tagName);
      if (!c) { out.push(`${kind}: ${tagName} not drawn`); return; }
      allDecor.filter((id) => id !== "rug").forEach((id) => { const n = hits(c, g.cells, id); if (n) out.push(`${kind}: ${tagName} overlaps ${id} on ${n} px`); });
    });
    if (g.cells.get("stand:khanh") || g.cells.get("stand:ngoc")) out.push(`${kind}: a standing sprite is drawn while they sit at the tray`);
    // "Ôm anh": the meal ends, she hugs him, the tray goes, Bông stops begging
    g.R.triggerHug();
    if (!g.until((x) => x.ngoc.mode === "hug", 20000)) out.push(`${kind}: "Ôm anh" never came during the meal`);
    g.run(200);
    const s1 = snap(g);
    if (s1.scene.kind === "meal" || s1.bong.toy === "meal") out.push(`${kind}: still ${s1.scene.kind}/${s1.bong.toy} after "Ôm anh"`);
    g.cells.clear();
    g.record();
    if (g.cells.get("tray")) out.push(`${kind}: the tray is still drawn after the meal ended`);
  }

  // 4) not at bedtime
  {
    const g = make({ at: [23, 0], seed: 3 });
    g.run(500);
    if (g.R.startRoutine("dinner") || snap(g).scene.kind === "meal") out.push("a meal started at bedtime");
  }

  // 5) lines, moments, speakers; nothing pays
  const speak = extractFunction(app, "speakRoomMoment");
  const branch = speak.slice(speak.indexOf('} else if (who === "routine"'), speak.indexOf('} else if (who === "bongGesture"'));
  if (!/lunch: "Ngọc[^"]*"/.test(branch) || !/dinner: "Ngọc[^"]*"/.test(branch)) out.push("the meal lines have no speaker (Ngọc) in speakRoomMoment");
  ["lunch", "dinner"].forEach((k) => {
    if (((data.routineLines || {})[k] || []).length < 3) out.push(`routineLines.${k} needs ≥ 3 lines`);
    const m = (data.moments || []).find((x) => x.id === k);
    if (!m || m.group !== "Mỗi ngày") out.push(`no "Mỗi ngày" moment for ${k}`);
  });
  const roomSrc = read("js/room.js");
  const mealCode = ["startMeal", "updateMeal", "mealLook"].map((n) => extractFunction(roomSrc, n)).join("\n");
  if (/candy|xp|addRewards|grant/i.test(mealCode)) out.push("the meal code touches rewards");
  return out;
})());

// Weather: saved weather younger than 15 min for the same place is reused; city names are cached; "📍 Vị trí" forces.
check("Ngọc sợ ma: in the evening Khánh walks her to the door with a torch and stands guard; she calls, he answers, a tap = he sings; once a night, only in view, nothing pays (60 Hz = 120 Hz)", (() => {
  const { make } = roomHarness;
  const out = [];
  const allDecor = data.decorItems.map((d) => d.id);
  const snap = (g) => g.R.snapshot();
  const ghostKinds = (g) => g.taps.filter((x) => x.who === "ghost").map((x) => x.kind);
  const freeNow = (s) => !s.scene.kind && s.ngoc.mode === "wander" && !["happy", "shy"].includes(s.ngoc.state) && s.khanh.mode === "free" && s.khanh.state === "idle";
  const feetOf = (cells, tag) => {
    const c = cells.get(tag);
    if (!c) return new Set();
    const maxY = Math.max(...[...c].map((i) => Math.floor(i / 240)));
    return new Set([...c].filter((i) => Math.floor(i / 240) >= maxY - 2));
  };

  // 1) The whole walk at 60 and 120 Hz: she takes his arm, the torch comes on, to the door together, she goes out, he
  //    waits at the door with the light on, she calls, he answers, she runs back and hugs him, it ends; once a night
  const answerAt = {};
  for (const hz of [60, 120]) {
    const g = make({ at: [20, 0], placed: allDecor, seed: 3 });
    g.run(300, hz);
    const t0 = g.clock.now;
    if (!g.R.startGhost("escort")) { out.push(`${hz} Hz: the escort did not start at 20:00`); continue; }
    if (!g.until((s) => s.scene.phase === "ask", 20000, hz)) { out.push(`${hz} Hz: she never came to take his arm`); continue; }
    let s = snap(g);
    if (s.look.ngoc[0] !== "cling" || s.look.ngoc[1].side !== 1) out.push(`${hz} Hz: asking, Ngọc looks ${JSON.stringify(s.look.ngoc)} (want cling, his arm on her right)`);
    if (Math.round(s.khanh.x - s.ngoc.x) !== 12) out.push(`${hz} Hz: she holds his arm ${Math.round(s.khanh.x - s.ngoc.x)} px from him (want 12, on his left)`);
    if (s.ghost.torch) out.push(`${hz} Hz: the torch is on before she has asked`);
    if (!g.until((x) => x.scene.phase === "go", 5000, hz)) { out.push(`${hz} Hz: they never set off`); continue; }
    if (!snap(g).ghost.torch) out.push(`${hz} Hz: no torch on the way to the door`);
    if (!g.until((x) => x.scene.phase === "wait", 30000, hz)) { out.push(`${hz} Hz: they never reached the door`); continue; }
    s = snap(g);
    if (s.khanh.x !== 204) out.push(`${hz} Hz: Khánh stands guard at x ${s.khanh.x} (want 204)`);
    if (s.ngoc.x < 250) out.push(`${hz} Hz: at the door Ngọc is still in the room (x ${s.ngoc.x})`);
    if (!s.ghost.torch) out.push(`${hz} Hz: the torch went out while he stands guard`);
    let answered = null;
    g.hook = (x, now) => { if (answered === null && ghostKinds(g).includes("answer")) answered = now; };
    if (!g.until((x) => x.scene.phase === "thanks", 20000, hz)) { out.push(`${hz} Hz: she never came back in`); continue; }
    if (!snap(g).scene.combined) out.push(`${hz} Hz: no hug when she comes back`);
    if (!g.until((x) => !x.scene.kind, 5000, hz)) { out.push(`${hz} Hz: the escort never ended`); continue; }
    g.hook = null;
    s = snap(g);
    if (s.ngoc.mode !== "wander" || s.khanh.mode !== "free") out.push(`${hz} Hz: after the escort ${s.ngoc.mode}/${s.khanh.mode} (want wander/free)`);
    if (ghostKinds(g).join() !== "ask,call,answer,thanks") out.push(`${hz} Hz: lines in order ${ghostKinds(g).join()} (want ask,call,answer,thanks)`);
    if (answered !== null) answerAt[hz] = answered - t0;
    // once a night: free again this evening → no second one; the next evening → yes
    if (g.until(freeNow, 120000, hz) && g.R.startGhost("escort")) out.push(`${hz} Hz: a second escort the same evening`);
    g.clock.now += 24 * 3600 * 1000;
    if (!g.until(freeNow, 120000, hz) || !g.R.startGhost("escort")) out.push(`${hz} Hz: no escort the next evening`);
  }
  if (answerAt[60] && answerAt[120] && Math.abs(answerAt[60] - answerAt[120]) > 100) out.push(`he answers ${answerAt[60]} vs ${answerAt[120]} ms after the start at 60 / 120 Hz`);

  // 2) When it may start: the evening only, not at bedtime, not while a window covers the room
  let g = make({ at: [15, 0] });
  g.run(300);
  if (g.R.startGhost("escort")) out.push("an escort started at 15:00");
  g = make({ at: [23, 0] });
  g.run(300);
  if (g.R.startGhost("escort")) out.push("an escort started at 23:00 (bedtime)");
  g = make({ at: [20, 0], modal: { open: true } });
  g.run(300);
  if (g.R.startGhost("escort")) out.push("an escort started under a window (nobody would see it)");

  // 3) It comes by itself in the evening, from Ngọc's idle pauses
  g = make({ at: [19, 5], seed: 7 });
  if (!g.until((s) => s.scene.kind === "escort", 15 * 60000)) out.push("no escort by itself in 15 min of evening");

  // 4) At the door: a tap on Khánh = he sings (a "ghost"/hum line, not a chat with Khánh); his feet clear of all decor;
  //    she shivers while asking unless reduced motion is asked for
  g = make({ at: [20, 0], placed: allDecor, seed: 3 });
  g.run(300);
  g.R.startGhost("escort");
  if (g.until((s) => s.scene.phase === "wait", 60000)) {
    g.cells.clear();
    g.record();
    ["bong_bed", "bean_bag", "tea_table", "mirror", "cat_tree", "plant", "rug"].forEach((id) => {
      const d = g.cells.get(`decor:${id}`);
      const n = d ? [...feetOf(g.cells, "stand:khanh")].filter((i) => d.has(i)).length : 0;
      if (n) out.push(`Khánh's feet on ${id} (${n} px) while he stands guard`);
    });
    const before = g.taps.length;
    g.tapWho("khanh");
    const after = g.taps.slice(before);
    if (after.length !== 1 || after[0].who !== "ghost" || after[0].kind !== "hum") out.push(`a tap on Khánh at the door reported ${JSON.stringify(after)} (want one ghost/hum, no chat)`);
    if (!snap(g).look.khanh[1].sing || !(snap(g).ghost.hum > 0)) out.push("tapped at the door, Khánh does not sing");
    g.run(3500);
    if (snap(g).ghost.hum !== 0) out.push("he never stops singing");
  } else out.push("never reached the door with all decor placed");
  for (const calm of [false, true]) {
    const h = make({ at: [20, 0], seed: 3, reduceMotion: calm });
    h.run(300);
    h.R.startGhost("escort");
    if (!h.until((s) => s.scene.phase === "ask", 20000)) continue;
    if (Boolean(snap(h).look.ngoc[1].tremble) === calm) out.push(`reduced motion ${calm}: shiver ${snap(h).look.ngoc[1].tremble}`);
  }

  // 5) "Ôm anh" at the door brings her back in for a hug; 22:00 ends it and she comes in to go to bed
  g = make({ at: [20, 0], seed: 3 });
  g.run(300);
  g.R.startGhost("escort");
  if (g.until((s) => s.scene.phase === "wait", 60000)) {
    g.R.triggerHug();
    if (snap(g).scene.kind) out.push("\"Ôm anh\" did not end the escort");
    if (!g.until((s) => s.ngoc.mode === "hug", 15000)) out.push("after \"Ôm anh\" at the door she never came back to hug him");
  }
  g = make({ at: [21, 59, 0], seed: 3 });
  g.run(300);
  g.R.startGhost("escort");
  if (g.until((s) => s.scene.phase === "wait", 60000)) {
    if (!g.until((s) => s.bedtime, 60000)) out.push("never reached 22:00");
    else if (snap(g).scene.kind) out.push("22:00 did not end the escort");
    else if (!g.until((s) => s.ngoc.mode === "sleep", 30000)) out.push("after 22:00 she never came in to bed");
  }

  // 6) Nothing pays: lines only (the "ghost" branch of speakRoomMoment), never under a window; every line exists
  const speak = extractFunction(app, "speakRoomMoment");
  const branch = speak.slice(speak.indexOf('who === "ghost"'));
  if (!/const ROOM_MOMENTS = \[[^\]]*"ghost"/.test(app)) out.push("ghost lines are not routed to speakRoomMoment");
  if (/addRewards|state\.(candy|xp)|grant/.test(speak)) out.push("speakRoomMoment pays something");
  if (!/who === "ghost" && \(?modal/.test(speak)) out.push("ghost lines are not held back under a window");
  if (!/DATA\.ghostLines/.test(branch)) out.push("the ghost branch does not read GAME_DATA.ghostLines");
  ["ask", "hum"].forEach((k) => {
    const lines = (data.ghostLines || {})[k] || [];
    if (lines.length < 3 || new Set(lines).size !== lines.length) out.push(`ghostLines.${k} needs 3+ different lines`);
    if (!new RegExp(`${k}: "`).test(app.slice(app.indexOf("GHOST_SPEAKERS")))) out.push(`no speaker for ghost line "${k}"`);
  });
  return out;
})());

check("Ngọc sợ ma at night: after 23:00, once a night, she wakes Khánh; he walks her to the door half asleep with the torch on the floor, dozes, jumps at her call, answers; back in bed he cuddles her; the room goes darker meanwhile; bedtime does not end it; nothing pays (60 Hz = 120 Hz)", (() => {
  const { make } = roomHarness;
  const out = [];
  const snap = (g) => g.R.snapshot();
  const ghostKinds = (g) => g.taps.filter((x) => x.who === "ghost").map((x) => x.kind);
  const soundAsleep = (s) => !s.scene.kind && s.ngoc.mode === "sleep" && s.khanh.mode === "sleep" && s.ngoc.fade === 0 && s.khanh.fade === 0
    && s.ngoc.poke.memory === 0 && s.khanh.poke.memory === 0 && s.bedHug.timer === 0 && s.bedHug.t === 0;

  // 1) The whole trip at 60 and 120 Hz
  const answerAt = {};
  for (const hz of [60, 120]) {
    const g = make({ at: [23, 30], seed: 5 });
    g.run(300, hz);
    const t0 = g.clock.now;
    if (!g.R.startGhost("night")) { out.push(`${hz} Hz: the night trip did not start at 23:30 with both asleep`); continue; }
    let s = snap(g);
    if (s.ngoc.mode !== "sleep" || s.khanh.mode !== "sleep") out.push(`${hz} Hz: they left the bed at once (${s.ngoc.mode}/${s.khanh.mode})`);
    g.run(1000, hz);
    s = snap(g);
    if (s.ngoc.face !== "scared") out.push(`${hz} Hz: woken in the night Ngọc's face is ${s.ngoc.face} (want scared)`);
    g.run(400, hz);
    if (snap(g).khanh.face !== "drowsy") out.push(`${hz} Hz: shaken awake Khánh's face is ${snap(g).khanh.face} (want drowsy)`);
    if (!g.until((x) => x.scene.phase === "rise", 5000, hz)) { out.push(`${hz} Hz: they never got up`); continue; }
    s = snap(g);
    if (s.ngoc.mode !== "scene" || s.khanh.mode !== "scene") out.push(`${hz} Hz: up in the night ${s.ngoc.mode}/${s.khanh.mode} (want scene/scene)`);
    if (s.look.khanh[1].sleepy !== "half") out.push(`${hz} Hz: up in the night Khánh looks ${JSON.stringify(s.look.khanh)} (want half asleep)`);
    if (!g.until((x) => x.scene.phase === "go", 8000, hz)) { out.push(`${hz} Hz: they never set off for the door`); continue; }
    s = snap(g);
    if (!s.ghost.torch || s.ghost.aim !== "down") out.push(`${hz} Hz: on the way the torch is ${s.ghost.torch ? "aimed " + s.ghost.aim : "off"} (want on, at the floor)`);
    if (Math.round(s.khanh.x - s.ngoc.x) !== 12 || s.look.ngoc[0] !== "cling" || s.look.ngoc[1].side !== 1) out.push(`${hz} Hz: on the way out Ngọc ${Math.round(s.khanh.x - s.ngoc.x)} px left of him, ${JSON.stringify(s.look.ngoc)} (want 12, cling side 1)`);
    if (!g.until((x) => x.scene.phase === "wait", 60000, hz)) { out.push(`${hz} Hz: they never reached the door`); continue; }
    s = snap(g);
    if (s.khanh.x !== 204 || s.ngoc.x < 250) out.push(`${hz} Hz: at the door Khánh x ${s.khanh.x} (want 204), Ngọc x ${s.ngoc.x} (want outside)`);
    if (s.look.khanh[1].sleepy !== "shut") out.push(`${hz} Hz: waiting at the door Khánh is not dozing (${JSON.stringify(s.look.khanh[1])})`);
    if (s.ghost.dark < 0.99) out.push(`${hz} Hz: the room is not darker while they are up (dark ${s.ghost.dark})`);
    if (!g.until(() => ghostKinds(g).includes("callNight"), 10000, hz)) { out.push(`${hz} Hz: she never called from outside`); continue; }
    if (!snap(g).look.khanh[1].startle) out.push(`${hz} Hz: her call does not make him jump`);
    let answered = null;
    g.hook = (x, now) => { if (answered === null && ghostKinds(g).includes("answerNight")) answered = now; };
    if (!g.until((x) => x.scene.phase === "home", 20000, hz)) { out.push(`${hz} Hz: she never came back in`); continue; }
    s = snap(g);
    if (Math.round(s.ngoc.x - s.khanh.x) !== 12 || s.look.ngoc[0] !== "cling" || s.look.ngoc[1].side !== -1) out.push(`${hz} Hz: on the way back Ngọc ${Math.round(s.ngoc.x - s.khanh.x)} px right of him, ${JSON.stringify(s.look.ngoc)} (want 12 behind him, cling side -1)`);
    if (!s.ghost.torch || s.look.khanh[1].torch.dir !== -1) out.push(`${hz} Hz: on the way back the torch does not point back towards the bed`);
    if (!g.until((x) => !x.scene.kind, 30000, hz)) { out.push(`${hz} Hz: the night trip never ended`); continue; }
    g.hook = null;
    s = snap(g);
    if (s.ngoc.mode !== "sleep" || s.khanh.mode !== "sleep") out.push(`${hz} Hz: after the trip ${s.ngoc.mode}/${s.khanh.mode} (want both back in bed)`);
    if (!g.until((x) => x.bedHug.timer > 0, 2000, hz)) out.push(`${hz} Hz: back in bed he does not cuddle her`);
    if (ghostKinds(g).join() !== "wake,rise,callNight,answerNight,home") out.push(`${hz} Hz: lines in order ${ghostKinds(g).join()} (want wake,rise,callNight,answerNight,home)`);
    if (answered !== null) answerAt[hz] = answered - t0;
    if (!g.until((x) => x.ghost.dark === 0, 3000, hz)) out.push(`${hz} Hz: the room stays dark after they are back in bed`);
    // once a night: asleep again → no second trip tonight (also after midnight); the next night → yes
    if (g.until(soundAsleep, 60000, hz) && g.R.startGhost("night")) out.push(`${hz} Hz: a second night trip the same night`);
    g.clock.now += 2 * 3600 * 1000; // past midnight: still the same night
    g.run(300, hz);
    if (g.R.startGhost("night")) out.push(`${hz} Hz: another trip after midnight the same night`);
    g.clock.now += 24 * 3600 * 1000;
    if (!g.until(soundAsleep, 60000, hz) || !g.R.startGhost("night")) out.push(`${hz} Hz: no night trip the next night`);
  }
  if (answerAt[60] && answerAt[120] && Math.abs(answerAt[60] - answerAt[120]) > 100) out.push(`he answers ${answerAt[60]} vs ${answerAt[120]} ms after the start at 60 / 120 Hz`);

  // 2) When it may start: after 23:00 and before 05:00, both sound asleep, the room in view
  for (const [h, m] of [[22, 30], [5, 30], [20, 0]]) {
    const g = make({ at: [h, m], seed: 5 });
    g.run(300);
    if (g.R.startGhost("night")) out.push(`a night trip started at ${h}:${String(m).padStart(2, "0")}`);
  }
  let g = make({ at: [23, 30], modal: { open: true } });
  g.run(300);
  if (g.R.startGhost("night")) out.push("a night trip started under a window (nobody would see it)");
  g = make({ at: [23, 30] });
  g.run(300);
  g.tapWho("ngoc");
  g.run(2000);
  if (g.R.startGhost("night")) out.push("a night trip started 2 s after a poke");
  g = make({ at: [23, 30] });
  g.run(300);
  g.R.triggerHug();
  g.run(500);
  if (g.R.startGhost("night")) out.push("a night trip started during a cuddle in bed");

  // 3) It comes by itself once they have slept a while in view
  g = make({ at: [23, 5], seed: 7 });
  if (!g.until((s) => s.scene.kind === "night", 12 * 60000)) out.push("no night trip by itself in 12 min of sleep after 23:00");
  for (let seed = 1; seed <= 8; seed++) {
    g = make({ at: [23, 5], seed });
    if (g.until((s) => s.scene.kind === "night", 55000)) { out.push(`a night trip came before they had slept a minute (seed ${seed})`); break; }
  }

  // 4) Taps while they are up change nothing (no poke, no chat); at the door a tap on dozing Khánh = he sings
  g = make({ at: [23, 30], seed: 5 });
  g.run(300);
  g.R.startGhost("night");
  if (g.until((s) => s.scene.phase === "go", 20000)) {
    const before = g.taps.length;
    g.tapWho("ngoc");
    g.tapWho("khanh");
    if (g.taps.length !== before) out.push(`taps on them on the way out reported ${JSON.stringify(g.taps.slice(before))} (want nothing)`);
    if (snap(g).scene.kind !== "night") out.push("a tap on the way out ended the night trip");
  } else out.push("never set off (taps check)");
  if (g.until((s) => s.scene.phase === "wait", 60000)) {
    const before = g.taps.length;
    g.tapWho("khanh");
    const after = g.taps.slice(before);
    if (after.length !== 1 || after[0].who !== "ghost" || after[0].kind !== "hum") out.push(`a tap on dozing Khánh reported ${JSON.stringify(after)} (want one ghost/hum)`);
    if (!snap(g).look.khanh[1].sing) out.push("tapped at the door at night, Khánh does not sing");
  } else out.push("never reached the door (hum check)");
  for (const calm of [false, true]) {
    const h = make({ at: [23, 30], seed: 5, reduceMotion: calm });
    h.run(300);
    h.R.startGhost("night");
    if (!h.until((s) => s.scene.phase === "rise" && s.look.ngoc[0] === "cling", 20000)) continue;
    if (Boolean(snap(h).look.ngoc[1].tremble) === calm) out.push(`reduced motion ${calm}: shiver at night ${snap(h).look.ngoc[1].tremble}`);
  }

  // 5) Interruptions: "Ôm anh" while still in bed = a cuddle, no trip; "Ôm anh" on the way = a hug, then back to bed;
  //    coming back to the app puts them straight back in bed
  g = make({ at: [23, 30], seed: 5 });
  g.run(300);
  g.R.startGhost("night");
  g.run(800);
  g.R.triggerHug();
  g.run(200);
  let s = snap(g);
  if (s.scene.kind || s.ngoc.mode !== "sleep" || s.khanh.mode !== "sleep" || s.bedHug.timer === 0) out.push(`"Ôm anh" before they got up: scene ${s.scene.kind}, ${s.ngoc.mode}/${s.khanh.mode}, cuddle ${s.bedHug.timer} (want no scene, both asleep, cuddling)`);
  g = make({ at: [23, 30], seed: 5 });
  g.run(300);
  g.R.startGhost("night");
  if (g.until((x) => x.scene.phase === "go", 20000)) {
    g.R.triggerHug();
    if (snap(g).scene.kind) out.push("\"Ôm anh\" on the way did not end the night trip");
    if (!g.until((x) => x.ngoc.mode === "hug", 15000)) out.push("\"Ôm anh\" on the way: no hug");
    if (!g.until((x) => x.ngoc.mode === "sleep" && x.khanh.mode === "sleep", 60000)) out.push("after the hug in the night they never went back to bed");
  }
  g = make({ at: [23, 30], seed: 5 });
  g.run(300);
  g.R.startGhost("night");
  if (g.until((x) => x.scene.phase === "wait", 60000)) {
    g.comeBack();
    s = snap(g);
    if (s.scene.kind || s.ngoc.mode !== "sleep" || s.khanh.mode !== "sleep") out.push(`coming back mid-trip: scene ${s.scene.kind}, ${s.ngoc.mode}/${s.khanh.mode} (want back in bed)`);
  }

  // 6) Nothing pays: lines only; every line exists and has a speaker; the night moment is reachable
  ["wake"].forEach((k) => {
    const lines = (data.ghostLines || {})[k] || [];
    if (lines.length < 3 || new Set(lines).size !== lines.length) out.push(`ghostLines.${k} needs 3+ different lines`);
    if (!new RegExp(`${k}: "`).test(app.slice(app.indexOf("GHOST_SPEAKERS")))) out.push(`no speaker for ghost line "${k}"`);
  });
  if (!/answerNight: "nightTrip"/.test(app)) out.push("the night answer does not mark the nightTrip moment");
  return out;
})());

check("Ngọc sợ ma at 22:00: on most nights she won't get in until Khánh has shone the torch under the bed and at the window; then they get in; once a night, only in view, nothing pays (60 Hz = 120 Hz)", (() => {
  const { make } = roomHarness;
  const out = [];
  const allDecor = data.decorItems.map((d) => d.id);
  const snap = (g) => g.R.snapshot();
  const ghostKinds = (g) => g.taps.filter((x) => x.who === "ghost").map((x) => x.kind);
  const feetOf = (cells, tag) => {
    const c = cells.get(tag);
    if (!c) return new Set();
    const maxY = Math.max(...[...c].map((i) => Math.floor(i / 240)));
    return new Set([...c].filter((i) => Math.floor(i / 240) >= maxY - 2));
  };
  // on the way to bed at 22:00 with a window over the room (no roll yet), then the window closes and the check starts
  const begin = (placed, hz = 60, seed = 3) => {
    const modal = { open: true };
    const g = make({ at: [21, 59, 58], placed, seed, modal });
    g.run(2500, hz);
    modal.open = false;
    return { g, ok: g.R.startGhost("bedcheck") };
  };

  // 1) The whole check at 60 and 120 Hz, with and without the cat bed (the bedside spots move past it)
  const clearAt = {};
  for (const [placed, kx] of [[[], 52], [allDecor, 84]]) {
    for (const hz of [60, 120]) {
      const label = `${hz} Hz${placed.length ? " (all decor)" : ""}`;
      const { g, ok } = begin(placed, hz);
      if (!ok) { out.push(`${label}: the bed check did not start on the way to bed`); continue; }
      const t0 = g.clock.now;
      if (!g.until((s) => s.scene.phase === "under", 30000, hz)) { out.push(`${label}: they never reached the bed`); continue; }
      let s = snap(g);
      if (s.khanh.x !== kx || Math.round(s.ngoc.x - s.khanh.x) !== 12) out.push(`${label}: checking, Khánh x ${s.khanh.x} (want ${kx}), Ngọc ${Math.round(s.ngoc.x - s.khanh.x)} px right of him (want 12, behind him)`);
      if (s.look.ngoc[0] !== "cling" || s.look.ngoc[1].side !== -1) out.push(`${label}: while he checks Ngọc looks ${JSON.stringify(s.look.ngoc)} (want cling, him on her left)`);
      if (!s.ghost.torch || s.ghost.aim !== "under" || s.look.khanh[1].torch.dir !== -1) out.push(`${label}: no torch under the bed (${JSON.stringify(s.look.khanh[1])})`);
      if (!ghostKinds(g).includes("check")) out.push(`${label}: she did not ask him to check`);
      if (placed.length) {
        g.cells.clear();
        g.record();
        ["bong_bed", "bean_bag", "tea_table", "mirror", "cat_tree", "plant"].forEach((id) => { // a rug is fine to stand on
          const d = g.cells.get(`decor:${id}`);
          ["khanh", "ngoc"].forEach((who) => {
            const n = d ? [...feetOf(g.cells, `stand:${who}`)].filter((i) => d.has(i)).length : 0;
            if (n) out.push(`${who}'s feet on ${id} (${n} px) during the bed check`);
          });
        });
      }
      if (!g.until((x) => x.scene.phase === "window", 10000, hz)) { out.push(`${label}: he never looked at the window`); continue; }
      if (snap(g).ghost.aim !== "up") out.push(`${label}: the torch is not aimed up at the window`);
      let cleared = null;
      g.hook = (x, now) => { if (cleared === null && ghostKinds(g).includes("clear")) cleared = now; };
      if (!g.until((x) => x.scene.phase === "clear", 10000, hz)) { out.push(`${label}: he never said it was all clear`); continue; }
      if (snap(g).ghost.torch) out.push(`${label}: the torch stays on once it's all clear`);
      if (!g.until((x) => !x.scene.kind, 15000, hz)) { out.push(`${label}: the bed check never ended`); continue; }
      g.hook = null;
      s = snap(g);
      if (s.ngoc.mode !== "sleep" || s.khanh.mode !== "sleep") out.push(`${label}: after the check ${s.ngoc.mode}/${s.khanh.mode} (want both in bed)`);
      if (ghostKinds(g).join() !== "check,clear") out.push(`${label}: lines ${ghostKinds(g).join()} (want check,clear)`);
      if (cleared !== null && !placed.length) clearAt[hz] = cleared - t0;
      g.run(3000, hz);
      if (g.R.startGhost("bedcheck") || snap(g).scene.kind) out.push(`${label}: a second bed check the same night`);
    }
  }
  if (clearAt[60] && clearAt[120] && Math.abs(clearAt[60] - clearAt[120]) > 100) out.push(`all clear ${clearAt[60]} vs ${clearAt[120]} ms after the start at 60 / 120 Hz`);

  // 2) By itself on most nights, not every night: over 10 seeds some nights have it, some don't; never after 23:00, never
  //    under a window, never once they are in bed
  let seen = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const g = make({ at: [21, 59, 55], seed });
    if (g.until((s) => s.scene.kind === "bedcheck", 20000)) seen++;
  }
  if (seen < 2 || seen > 9) out.push(`a bed check by itself on ${seen} of 10 nights (want most, not all)`);
  let g = make({ at: [23, 10] });
  g.run(300);
  if (g.R.startGhost("bedcheck")) out.push("a bed check started at 23:10 (they are asleep)");
  g = make({ at: [21, 59, 55], modal: { open: true } });
  if (g.until((s) => s.scene.kind === "bedcheck", 20000)) out.push("a bed check started under a window");
  g = make({ at: [20, 30] });
  g.run(300);
  if (g.R.startGhost("bedcheck")) out.push("a bed check started at 20:30");

  // 3) Taps on them while he checks change nothing; "Ôm anh" = a hug, then off to bed; shiver respects reduced motion
  ({ g } = begin([], 60, 3));
  if (g.until((s) => s.scene.phase === "under", 30000)) {
    const before = g.taps.length;
    g.tapWho("ngoc");
    g.tapWho("khanh");
    if (g.taps.length !== before) out.push(`taps during the bed check reported ${JSON.stringify(g.taps.slice(before))} (want nothing)`);
    g.R.triggerHug();
    if (snap(g).scene.kind) out.push("\"Ôm anh\" did not end the bed check");
    if (!g.until((s) => s.ngoc.mode === "hug", 10000)) out.push("\"Ôm anh\" during the bed check: no hug");
    if (!g.until((s) => s.ngoc.mode === "sleep" && s.khanh.mode === "sleep", 40000)) out.push("after the hug they never went to bed");
  } else out.push("never reached the bed (taps check)");
  for (const calm of [false, true]) {
    const modal = { open: true };
    const h = make({ at: [21, 59, 58], seed: 3, modal, reduceMotion: calm });
    h.run(2500);
    modal.open = false;
    h.R.startGhost("bedcheck");
    if (!h.until((s) => s.scene.phase === "under", 30000)) continue;
    if (Boolean(snap(h).look.ngoc[1].tremble) === calm) out.push(`reduced motion ${calm}: shiver during the bed check ${snap(h).look.ngoc[1].tremble}`);
  }

  // 4) Lines and speakers; the moment is reachable
  ["check"].forEach((k) => {
    const lines = (data.ghostLines || {})[k] || [];
    if (lines.length < 3 || new Set(lines).size !== lines.length) out.push(`ghostLines.${k} needs 3+ different lines`);
    if (!new RegExp(`${k}: "`).test(app.slice(app.indexOf("GHOST_SPEAKERS")))) out.push(`no speaker for ghost line "${k}"`);
  });
  if (!/clear: "bedCheck"/.test(app)) out.push("the all clear does not mark the bedCheck moment");
  return out;
})());

check("Ngọc sợ ma, the ghost at the window: at night three quick taps on the glass send a white bag fluttering onto the branch; awake she screams and holds on to Khánh, his torch shows a plastic bag, she covers her cheeks; asleep she hides under the blanket and he cuddles her; once a night, nothing pays (60 Hz = 120 Hz)", (() => {
  const { make } = roomHarness;
  const out = [];
  const snap = (g) => g.R.snapshot();
  const ghostKinds = (g) => g.taps.filter((x) => x.who === "ghost").map((x) => x.kind);
  const glass = { x: 100, y: 60 };
  const freeNow = (s) => !s.scene.kind && s.ngoc.mode === "wander" && !["happy", "shy"].includes(s.ngoc.state) && s.khanh.mode === "free" && s.khanh.state === "idle";
  const tripleTap = (g, gap = 400, hz = 60) => { g.tap(glass); g.run(gap, hz); g.tap(glass); g.run(gap, hz); g.tap(glass); };
  const inGlass = (b) => !b.phase || (b.x >= 82 && b.x + 8 <= 158 && b.y + 10 <= 86);

  // 1) Awake at 20:30, at 60 and 120 Hz
  const revealAt = {};
  for (const hz of [60, 120]) {
    const g = make({ at: [20, 30], seed: 4 });
    if (!g.until(freeNow, 60000, hz)) { out.push(`${hz} Hz: never both free at 20:30`); continue; }
    g.tap(glass);
    g.run(400, hz);
    g.tap(glass);
    if (snap(g).scene.kind || snap(g).bag.phase) out.push(`${hz} Hz: two taps on the window already did something`);
    g.run(400, hz);
    const t0 = g.clock.now;
    g.tap(glass);
    let s = snap(g);
    if (s.scene.kind !== "fright" || s.bag.phase !== "fly") { out.push(`${hz} Hz: three quick taps on the window: scene ${s.scene.kind}, bag ${s.bag.phase} (want fright, flying)`); continue; }
    let outside = false;
    g.hook = (x) => { if (!inGlass(x.bag)) outside = true; };
    if (!g.until((x) => x.look.ngoc[0] === "startle", 3000, hz)) out.push(`${hz} Hz: she never jumped`);
    if (!ghostKinds(g).includes("scream")) out.push(`${hz} Hz: she did not scream`);
    if (!g.until((x) => x.scene.phase === "light", 15000, hz)) { out.push(`${hz} Hz: she never got to Khánh`); continue; }
    s = snap(g);
    if (Math.abs(Math.round(s.ngoc.x - s.khanh.x)) !== 12 || s.look.ngoc[0] !== "cling") out.push(`${hz} Hz: holding on, Ngọc ${Math.round(s.ngoc.x - s.khanh.x)} px from him, ${JSON.stringify(s.look.ngoc)} (want 12, cling)`);
    if ((s.ngoc.x - s.khanh.x > 0) !== (s.khanh.x >= 120)) out.push(`${hz} Hz: she hides on the window side of him (Ngọc x ${s.ngoc.x}, Khánh x ${s.khanh.x})`);
    if (!s.ghost.torch || s.ghost.aim !== "at") out.push(`${hz} Hz: no torch on the bag`);
    let revealed = null;
    let bagAtReveal = "";
    g.hook = (x, now) => {
      if (!inGlass(x.bag)) outside = true;
      if (revealed === null && ghostKinds(g).includes("reveal")) { revealed = now; bagAtReveal = x.bag.phase; }
    };
    if (!g.until((x) => x.scene.phase === "pout", 10000, hz)) { out.push(`${hz} Hz: no pout after the reveal`); continue; }
    if (bagAtReveal !== "caught") out.push(`${hz} Hz: when he says it's a bag, the bag is ${bagAtReveal || "gone"} (want caught on the branch)`);
    s = snap(g);
    if (s.look.ngoc[0] !== "shy" || s.look.khanh[0] !== "happy") out.push(`${hz} Hz: after the reveal ${s.look.ngoc[0]} / ${s.look.khanh[0]} (want shy / happy)`);
    if (!g.until((x) => !x.scene.kind, 10000, hz)) { out.push(`${hz} Hz: the fright never ended`); continue; }
    if (!g.until((x) => !x.bag.phase, 10000, hz)) out.push(`${hz} Hz: the bag never blew away`);
    g.hook = null;
    if (outside) out.push(`${hz} Hz: the bag left the window glass`);
    s = snap(g);
    if (s.ngoc.mode !== "wander" || s.khanh.mode !== "free") out.push(`${hz} Hz: after the fright ${s.ngoc.mode}/${s.khanh.mode}`);
    if (ghostKinds(g).join() !== "scream,reveal,pout") out.push(`${hz} Hz: lines ${ghostKinds(g).join()} (want scream,reveal,pout)`);
    if (revealed !== null) revealAt[hz] = revealed - t0;
    // once a night
    if (g.until(freeNow, 60000, hz)) {
      tripleTap(g, 400, hz);
      if (snap(g).scene.kind === "fright" || snap(g).bag.phase) out.push(`${hz} Hz: a second ghost at the window the same night`);
    }
  }
  if (revealAt[60] && revealAt[120] && Math.abs(revealAt[60] - revealAt[120]) > 100) out.push(`the reveal ${revealAt[60]} vs ${revealAt[120]} ms after the taps at 60 / 120 Hz`);

  // 2) Not by day, not with slow taps, and the fish bowl on the sill stays its own tap
  let g = make({ at: [15, 0], seed: 4 });
  g.until(freeNow, 60000);
  tripleTap(g);
  if (snap(g).bag.phase) out.push("a ghost at the window by day");
  g = make({ at: [20, 30], seed: 4 });
  g.until(freeNow, 60000);
  tripleTap(g, 3000);
  if (snap(g).bag.phase) out.push("three slow taps (3 s apart) on the window started the ghost");
  g = make({ at: [20, 30], seed: 4, placed: ["fish_bowl"] });
  g.until(freeNow, 60000);
  const bowl = snap(g).tap.bowl;
  g.tap(bowl);
  g.run(300);
  g.tap(bowl);
  g.run(300);
  g.tap(bowl);
  if (snap(g).bag.phase) out.push("three taps on the fish bowl started the ghost at the window");
  if (!(snap(g).fishScare > 0)) out.push("a tap on the fish bowl no longer scares the goldfish");

  // 3) Asleep at 23:30: she hides under the blanket (eyes peeking), then he cuddles her; nobody gets up
  for (const hz of [60, 120]) {
    g = make({ at: [23, 30], seed: 4 });
    g.run(300, hz);
    tripleTap(g, 400, hz);
    let s = snap(g);
    if (s.scene.kind !== "fright" || s.bag.phase !== "fly") { out.push(`${hz} Hz asleep: three taps on the window: scene ${s.scene.kind}, bag ${s.bag.phase}`); continue; }
    g.run(1200, hz);
    s = snap(g);
    if (s.ngoc.face !== "hide") out.push(`${hz} Hz asleep: Ngọc's face is ${s.ngoc.face} (want hide)`);
    if (s.ngoc.mode !== "sleep" || s.khanh.mode !== "sleep") out.push(`${hz} Hz asleep: someone got up (${s.ngoc.mode}/${s.khanh.mode})`);
    if (!g.until((x) => x.bedHug.timer > 0, 5000, hz)) out.push(`${hz} Hz asleep: he never cuddled her`);
    s = snap(g);
    if (s.scene.kind) out.push(`${hz} Hz asleep: the fright did not end with the cuddle`);
    if (ghostKinds(g).join() !== "hideAsleep") out.push(`${hz} Hz asleep: lines ${ghostKinds(g).join()} (want hideAsleep)`);
    if (s.ngoc.face === "hide") out.push(`${hz} Hz asleep: still hiding during the cuddle`);
  }

  // 4) Taps on them during the fright change nothing; reduced motion: no shiver
  g = make({ at: [20, 30], seed: 4 });
  g.until(freeNow, 60000);
  tripleTap(g);
  if (g.until((x) => x.scene.phase === "light", 15000)) {
    const before = g.taps.length;
    g.tapWho("ngoc");
    g.tapWho("khanh");
    if (g.taps.length !== before) out.push(`taps on them during the fright reported ${JSON.stringify(g.taps.slice(before))}`);
  } else out.push("never reached the torch (taps check)");
  for (const calm of [false, true]) {
    const h = make({ at: [20, 30], seed: 4, reduceMotion: calm });
    h.until(freeNow, 60000);
    tripleTap(h);
    if (!h.until((x) => x.scene.phase === "light", 15000)) continue;
    if (Boolean(snap(h).look.ngoc[1].tremble) === calm) out.push(`reduced motion ${calm}: shiver during the fright ${snap(h).look.ngoc[1].tremble}`);
  }

  // 5) Lines, speakers, the moment; drawBag only draws (no state change in it)
  ["reveal", "hideAsleep"].forEach((k) => {
    const lines = (data.ghostLines || {})[k] || [];
    if (lines.length < 3 || new Set(lines).size !== lines.length) out.push(`ghostLines.${k} needs 3+ different lines`);
    if (!new RegExp(`${k}: "`).test(app.slice(app.indexOf("GHOST_SPEAKERS")))) out.push(`no speaker for ghost line "${k}"`);
  });
  if (!/reveal: "fright"/.test(app) || !/hideAsleep: "fright"/.test(app)) out.push("the reveal / the cuddle do not mark the fright moment");
  const drawBag = extractFunction(room, "drawBag");
  if (/bag\.(phase|timer|x|y)\s*[+\-]?=(?!=)|\+\+|--/.test(drawBag)) out.push("drawBag changes state (render must be side-effect free)");
  return out;
})());

async function weatherCachingProblems() {
  const vm = require("vm");
  const out = [];
  const store = {};
  const calls = [];
  let now = 1_800_000_000_000;
  let position = { latitude: 20.85, longitude: 106.69 };
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...a) { super(...(a.length ? a : [now])); }
    static now() { return now; }
  }
  const base = {
    console: { warn() {}, error() {}, log() {} },
    Date: FakeDate, Math, JSON, Object, Array, String, Number, Boolean, Promise, Error,
    setTimeout: () => 0, clearTimeout() {},
    AbortController: class { constructor() { this.signal = {}; } abort() {} },
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    navigator: { geolocation: { getCurrentPosition: (ok) => ok({ coords: position }) } },
    fetch: async (url) => {
      calls.push(url.includes("nominatim") ? "city" : "weather");
      if (url.includes("nominatim")) return { ok: true, json: async () => ({ address: { city: "Thành phố Hải Phòng" } }) };
      return { ok: true, json: async () => ({ current: { temperature_2m: 25, weather_code: 1, is_day: 1 }, daily: {} }) };
    }
  };
  const load = (extra = {}) => {
    const sb = { ...base, ...extra, window: {} };
    vm.createContext(sb);
    vm.runInContext(read("js/weather.js"), sb);
    return sb.window.WeatherEngine;
  };
  const settle = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r)); };
  const count = (k) => calls.filter((c) => c === k).length;

  const W = load();
  W.init(); await settle();
  if (count("weather") < 1) out.push("first open did not fetch weather");
  if (count("city") !== 1) out.push(`first open looked up the city ${count("city")} times, want 1`);
  const afterFirst = calls.length;

  // Re-open 5 minutes later at the same place (new page = new engine, same localStorage)
  now += 5 * 60 * 1000;
  const W2 = load();
  W2.init(); await settle();
  if (calls.length !== afterFirst) out.push(`re-opening after 5 min at the same place made ${calls.length - afterFirst} requests, want 0`);
  if (W2.getWeather().city !== "Hải Phòng") out.push(`reused weather has city "${W2.getWeather().city}", want "Hải Phòng"`);

  // 20 minutes later: weather is refreshed, the city comes from the cache
  now += 20 * 60 * 1000;
  W.tryAutoLocate(true); await settle();
  if (count("weather") < 2) out.push("weather older than 15 min was not refreshed");
  if (count("city") !== 1) out.push("the same place was looked up on Nominatim again (city cache unused)");

  // Moved 30 km within the 15 min: fetch again, and look up the new place once
  now += 60 * 1000;
  position = { latitude: 21.12, longitude: 106.69 };
  const beforeMove = count("weather");
  W.tryAutoLocate(true); await settle();
  if (count("weather") !== beforeMove + 1) out.push("moving 30 km did not fetch new weather");
  if (count("city") !== 2) out.push(`a new place was looked up ${count("city") - 1} times, want 1`);

  // "📍 Vị trí" button forces new weather (more than a minute after the last update)
  now += 2 * 60 * 1000;
  const beforeBtn = count("weather");
  let gotCb = false;
  W.requestLocation(() => { gotCb = true; }, () => {}); await settle();
  if (count("weather") !== beforeBtn + 1) out.push("the 📍 Vị trí button did not force a weather refresh");
  if (!gotCb) out.push("the 📍 Vị trí button never called back");

  // The made-up Hải Phòng fallback never counts as fresh
  const F = load({
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: async () => { calls.push("weather"); throw new Error("offline"); }
  });
  const before = count("weather");
  await F.fetchForecast(20.8449, 106.6881, "Hải Phòng");
  await F.fetchForecast(20.8449, 106.6881, "Hải Phòng");
  if (count("weather") !== before + 2) out.push("after a failed fetch the fallback weather was treated as fresh");
  return out;
}

const WEATHER_CHECK = "weather: reuse fresh weather, cache city names, 📍 button forces a refresh";
weatherCachingProblems()
  .then((problems) => check(WEATHER_CHECK, problems), (err) => check(WEATHER_CHECK, [String((err && err.stack) || err)]))
  .then(() => {
    console.log(`\n${passes} passed, ${failures} failed\n`);
    process.exit(failures ? 1 : 0);
  });
