import fs from "node:fs/promises";

const base = "https://6a6a4abdd46e399e34432857--carehaus-live-25346.netlify.app";
const targets = await (await fetch("http://127.0.0.1:9222/json")).json();
const target = targets.find((item) => item.type === "page");
if (!target) throw new Error("No Chrome page target.");
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const events = [];
ws.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && pending.has(message.id)) {
    const pair = pending.get(message.id);
    pending.delete(message.id);
    message.error ? pair.reject(message.error) : pair.resolve(message.result);
  } else if (message.method) events.push(message);
};
await new Promise((resolve) => { ws.onopen = resolve; });
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const next = ++id;
  pending.set(next, { resolve, reject });
  ws.send(JSON.stringify({ id: next, method, params }));
});
const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Log.enable");

const cases = [
  ["home-desktop", "/", 1440, 1000],
  ["home-mobile", "/", 390, 844],
  ["services-mobile", "/care", 390, 844],
  ["assessment-mobile", "/start", 390, 844],
  ["pathway-mobile", "/pathway?service=uti", 390, 844],
  ["pathway-desktop", "/pathway?service=std-sti", 1440, 1000],
  ["booking-tablet", "/book?service=uti", 834, 1112],
  ["login-mobile", "/login", 390, 844],
  ["patient-mobile", "/account", 390, 844],
  ["staff-laptop", "/staff", 1280, 800],
  ["telehealth-desktop", "/telehealth", 1440, 900],
  ["legacy-visit", "/visit", 834, 700],
  ["missing-route", "/not-a-care-haus-route", 390, 844],
];

const report = [];
for (const [name, path, width, height] of cases) {
  events.length = 0;
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send("Page.navigate", { url: `${base}${path}` });
  await wait(1600);
  const evaluated = await send("Runtime.evaluate", {
    expression: `({
      url: location.href,
      title: document.title,
      h1: document.querySelector("h1")?.innerText || "",
      width: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      text: document.body.innerText.slice(0, 1000)
    })`,
    returnByValue: true,
  });
  const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  await fs.writeFile(`audit-evidence/screenshots/preview-${name}.png`, Buffer.from(screenshot.data, "base64"));
  report.push({
    name,
    ...evaluated.result.value,
    errors: events.filter((event) =>
      event.method === "Runtime.exceptionThrown" ||
      (event.method === "Log.entryAdded" && event.params.entry.level === "error")
    ),
  });
}
await fs.writeFile("audit-evidence/preview-smoke.json", JSON.stringify(report, null, 2));
ws.close();
