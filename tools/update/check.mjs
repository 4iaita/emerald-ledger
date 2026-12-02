// The page's checks after an update, in a headless Chrome of its own (as tools/backdrops/capture.mjs starts one):
//   node tools/update/check.mjs <out.json> [--quick] [--page <another built page>]
// Every tab in both editions at 1400 and 390 wide: no console errors, no "undefined", "NaN" or "null" in what a tab shows, no
// sideways scroll at 390, and no icon that falls back to the book (an ICONS name that isn't there). Without --quick it also clicks,
// at 1400 wide, every picker button of each tab (an item, mob, potion, trader, structure, prop...), and in each what it picks, every
// section, kind and variant button, checking after each click. Reads the built index.html: run `python3 build.py` first.
// Writes what it found to <out.json> and exits 1 if anything was.
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const out = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--page"), quick = args.includes("--quick");
const pageArg = args.includes("--page") ? args[args.indexOf("--page") + 1] : null;
if (!out) { console.error("usage: node tools/update/check.mjs <out.json> [--quick]"); process.exit(2); }
const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const port = 9400 + Math.floor(Math.random() * 500), profile = mkdtempSync(join(tmpdir(), "check-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--allow-file-access-from-files",
  "--window-size=1400,1000", "--force-device-scale-factor=1", "--use-angle=swiftshader", "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const done = code => {
  const finish = () => { try { rmSync(profile, { recursive: true, force: true }); } catch {} process.exit(code); };
  chrome.once("exit", finish);
  chrome.kill();
  setTimeout(finish, 3000);
};
// What a tab's own pickers are, and what's picked inside one.
const PICKERS = "[data-pick],[data-item],[data-mob],[data-who],[data-potion],[data-prop],[data-dim]";
const INSIDE = "[data-section],[data-kind],[data-variant]";
const MAX_CLICKS = 2500;

const problems = [], seen = new Set();
const note = (where, what) => {
  const key = `${where.view}|${where.edition}|${where.width}|${what}`;
  if (seen.has(key)) return;
  seen.add(key);
  problems.push({ ...where, what });
  console.log(`  ${where.view} ${where.edition} ${where.width}${where.state ? " " + where.state : ""}: ${what}`);
};

try {
  let ws;
  for (let i = 0; i < 60 && !ws; i++) {
    try { const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === "page"); if (tab) ws = new WebSocket(tab.webSocketDebuggerUrl); } catch {}
    if (!ws) await sleep(200);
  }
  await new Promise(r => ws.onopen = r);
  let id = 0; const pending = {}, errors = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending[m.id]) { pending[m.id](m); delete pending[m.id]; return; }
    if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map(a => a.value ?? a.description).join(" "));
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") errors.push(m.params.entry.text);
  };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const run = async expr => {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
    return r.result.result.value;
  };
  await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
  await send("Page.navigate", { url: `file://${pageArg || join(root, "index.html")}` });
  await sleep(4000);
  const views = await run("VIEWS");
  // What a tab shows now, checked.
  const look = async (where) => {
    const r = await run(`(() => {
      const v = document.getElementById("view-${where.view}");
      const text = v ? v.innerText : "";
      const bad = [...new Set((text.match(/\\b(undefined|NaN|null)\\b/g) || []))];
      const wide = document.documentElement.scrollWidth > window.innerWidth + 1;
      const book = icon("ui:book");
      const missing = Object.keys(iconCache).filter(n => !(n in ICONS) && iconCache[n] === book && !window.__booked?.has(n));
      (window.__booked ||= new Set()); missing.forEach(n => window.__booked.add(n));
      return { bad, wide, missing };
    })()`);
    for (const b of r.bad) note(where, `shows "${b}"`);
    if (r.wide && where.width < 800) note(where, "scrolls sideways");
    for (const n of r.missing) note(where, `icon "${n}" falls back to the book`);
    while (errors.length) note(where, `console: ${errors.shift().split("\n")[0].slice(0, 200)}`);
  };
  let clicks = 0;
  for (const width of [1400, 390]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: width > 800 ? 1000 : 844, deviceScaleFactor: 1, mobile: width < 800 });
    for (const edition of ["java", "bedrock"]) {
      await run(`document.querySelector('#edition button[data-ed="${edition}"]').click(), true`);
      for (const view of views) {
        await run(`location.hash = "${view}"; true`);
        await sleep(400);
        const where = { view, edition, width };
        await look(where);
        if (quick || width < 800) continue;
        const count = await run(`[...document.querySelectorAll("#view-${view} :is(${PICKERS})")].filter(b => b.offsetParent).length`);
        for (let i = 0; i < count && clicks < MAX_CLICKS; i++) {
          const label = await run(`(() => { const b = [...document.querySelectorAll("#view-${view} :is(${PICKERS})")].filter(b => b.offsetParent)[${i}];
            if (!b) return null; b.click(); return (b.getAttribute("aria-label") || b.textContent || "").trim().slice(0, 40) || b.outerHTML.slice(0, 60); })()`);
          clicks++;
          if (label === null) continue;
          await run(`location.hash !== "#${view}" && (location.hash = "${view}"); true`);
          await sleep(60);
          await look({ ...where, state: label });
          const inner = await run(`[...document.querySelectorAll("#view-${view} :is(${INSIDE})")].filter(b => b.offsetParent).length`);
          for (let j = 0; j < inner && clicks < MAX_CLICKS; j++) {
            const l2 = await run(`(() => { const b = [...document.querySelectorAll("#view-${view} :is(${INSIDE})")].filter(b => b.offsetParent)[${j}];
              if (!b) return null; b.click(); return (b.textContent || "").trim().slice(0, 30); })()`);
            clicks++;
            if (l2 === null) continue;
            await run(`location.hash !== "#${view}" && (location.hash = "${view}"); true`);
            await sleep(30);
            await look({ ...where, state: `${label} › ${l2}` });
          }
        }
        console.log(`${view} ${edition}: checked (${clicks} clicks so far)`);
      }
    }
  }
  writeFileSync(out, JSON.stringify({ clicks, problems }, null, 1));
  console.log(problems.length ? `${problems.length} problems (in ${out})` : `No problems (${clicks} clicks).`);
  done(problems.length ? 1 : 0);
} catch (e) {
  console.error(e);
  done(2);
}
