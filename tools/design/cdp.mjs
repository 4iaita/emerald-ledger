// A small headless Chrome driver for the design tools: const p = await open(page, { width }); await p.go(url); await p.run(js); await p.shot(file, selector); await p.close().
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function open(page, { width = 1400, height = 1000, motion = false } = {}) {
  const port = 9900 + Math.floor(Math.random() * 900), profile = mkdtempSync(join(tmpdir(), "cdp-"));
  const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`, "--allow-file-access-from-files", `--window-size=${width},${height}`, "--force-device-scale-factor=1",
    "--use-angle=swiftshader", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  let ws;
  for (let i = 0; i < 80 && !ws; i++) {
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
  const run = async x => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || JSON.stringify(r.result.exceptionDetails)); return r.result.result?.value; };
  await send("Page.enable"); await send("Runtime.enable");
  if (!motion) await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const size = async (w, h = 900) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
  await size(width, height);
  const go = async url => { await send("Page.navigate", { url }); for (let i = 0; i < 100; i++) { await sleep(200); if (await run("document.readyState") === "complete") break; } await sleep(800); };
  const shot = async (file, sel) => {
    let clip;
    if (sel) clip = await run(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height, scale: 1 }; })()`);
    const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, ...(clip ? { clip } : {}) });
    writeFileSync(file, Buffer.from(r.result.data, "base64"));
  };
  const close = () => new Promise(res => { const fin = () => { try { rmSync(profile, { recursive: true, force: true }); } catch {} res(); }; chrome.once("exit", fin); chrome.kill(); setTimeout(fin, 3000); });
  return { run, send, go, shot, size, close, errors, sleep };
}
