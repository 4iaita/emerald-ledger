// Full-page screenshots of every tab, at 1400 and 390 wide, in Java and Bedrock, for comparing the page before and after a
// change (docs/redesign-plan.md, section 5):
//   node tools/design/shoot.mjs <outdir> [--page <index.html>] [--tabs equipment,mobs,...] [--widths 1400,390] [--motion]
//   node tools/design/shoot.mjs <outdir> --kit   (the design kit, tools/design/kit.html, at each width)
// Writes <tab>-<width>-<edition>.png (46 with every tab: Armor Stands is Bedrock only) and metrics.json (each page's height and scroll width, and any errors).
// A fresh Chrome profile each run, so saved choices don't carry over. By default the page is drawn with reduced motion, so it
// stands still and two runs give the same pixels; --motion leaves motion on (pictures then differ run to run).
// The page defaults to the built index.html: run `python3 build.py` first.
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const opt = n => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const out = args.find((a, i) => !a.startsWith("--") && !["--page", "--tabs", "--widths"].includes(args[i - 1]));
if (!out) { console.error("usage: node tools/design/shoot.mjs <outdir> [--page <index.html>] [--tabs a,b] [--motion]"); process.exit(2); }
const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const page = resolve(opt("--page") || join(root, "index.html"));
const motion = args.includes("--motion");
const widths = (opt("--widths") || "1400,390").split(",").map(Number);
mkdirSync(out, { recursive: true });

const port = 9400 + Math.floor(Math.random() * 500), profile = mkdtempSync(join(tmpdir(), "shoot-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--allow-file-access-from-files",
  "--window-size=1400,1000", "--force-device-scale-factor=1", "--use-angle=swiftshader", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const done = code => {
  const finish = () => { try { rmSync(profile, { recursive: true, force: true }); } catch {} process.exit(code); };
  chrome.once("exit", finish); chrome.kill(); setTimeout(finish, 3000);
};

try {
  let ws;
  for (let i = 0; i < 60 && !ws; i++) {
    try { const t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === "page"); if (t) ws = new WebSocket(t.webSocketDebuggerUrl); } catch {}
    if (!ws) await sleep(200);
  }
  await new Promise(r => ws.onopen = r);
  let id = 0; const pending = {}, errors = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending[m.id]) { pending[m.id](m); delete pending[m.id]; return; }
    if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map(a => a.value ?? a.description).join(" "));
  };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const run = async x => (await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true })).result.result?.value;
  await send("Page.enable"); await send("Runtime.enable");
  if (!motion) await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });

  const metrics = {};
  if (args.includes("--kit")) {
    // The design kit (tools/design/kit.html, written by build.py): one full-page picture a width.
    for (const w of widths) {
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 768 });
      await send("Page.navigate", { url: `file://${join(root, "tools", "design", "kit.html")}` });
      await sleep(1500);
      await run("document.fonts.ready.then(() => true)");
      const m = await run(`({ height: document.documentElement.scrollHeight, scrollWidth: document.documentElement.scrollWidth })`);
      metrics[`kit-${w}`] = m;
      const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: m.height, scale: 1 } });
      writeFileSync(join(out, `kit-${w}.png`), Buffer.from(r.result.data, "base64"));
    }
    console.log(`kit: ${Object.keys(metrics).map(k => `${k}.png`).join(", ")} in ${out}${errors.length ? `, errors: ${errors.join("; ")}` : ""}`);
    done(errors.length ? 1 : 0); await new Promise(() => {});  // done() exits
  }
  for (const w of widths) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 768 });
    await send("Page.navigate", { url: `file://${page}#equipment` });
    await sleep(5000);
    await run("document.fonts.ready.then(() => true)");
    const tabs = opt("--tabs") ? opt("--tabs").split(",") : await run("VIEWS");
    for (const ed of ["java", "bedrock"]) {
      await run(`document.querySelector('#edition button[data-ed="${ed}"]').click()`);
      await sleep(400);
      for (const t of tabs) {
        if (!await run(`typeof viewShown !== "function" || viewShown("${t}")`)) continue;  // Armor Stands: Bedrock only
        await run(`location.hash = "${t}"; window.scrollTo(0, 0)`);
        await sleep(1800);
        await run("document.fonts.ready.then(() => true)");
        const m = await run(`({ height: document.documentElement.scrollHeight, scrollWidth: document.documentElement.scrollWidth })`);
        metrics[`${t}-${w}-${ed}`] = m;
        const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(m.height, 16000), scale: 1 } });
        writeFileSync(join(out, `${t}-${w}-${ed}.png`), Buffer.from(r.result.data, "base64"));
        process.stdout.write(".");
      }
    }
  }
  writeFileSync(join(out, "metrics.json"), JSON.stringify({ page, motion, metrics, errors }, null, 1));
  console.log(`\n${Object.keys(metrics).length} screenshots in ${out}${errors.length ? `, ${errors.length} errors (metrics.json)` : ""}`);
  done(0);
} catch (e) {
  console.error(e);
  done(1);
}
