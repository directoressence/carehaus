import fs from "node:fs/promises";

const base = (process.env.CARE_HAUS_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const phase = process.env.CARE_HAUS_BRAND_PHASE || "before";
const targets = await (await fetch("http://127.0.0.1:9222/json")).json();
const target = targets.find((item) => item.type === "page");
if (!target) throw new Error("No Chrome page target.");

const ws = new WebSocket(target.webSocketDebuggerUrl);
let sequence = 0;
let events = [];
const pending = new Map();
ws.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && pending.has(message.id)) {
    const pair = pending.get(message.id);
    pending.delete(message.id);
    message.error ? pair.reject(new Error(JSON.stringify(message.error))) : pair.resolve(message.result);
  } else if (message.method) {
    events.push(message);
  }
};
await new Promise((resolve) => { ws.onopen = resolve; });
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Log.enable");
await fs.mkdir("audit-evidence/brand-presence-screenshots", { recursive: true });

const cases = [
  ["home-390", 390, 844],
  ["home-430", 430, 900],
  ["home-834", 834, 1112],
  ["home-1280", 1280, 1000],
  ["home-1440", 1440, 1200],
  ["desktop-dropdown", 1440, 900, `document.querySelector("nav details")?.setAttribute("open","")`],
  ["mobile-menu", 390, 844, `[...document.querySelectorAll("nav details")].at(-1)?.setAttribute("open","")`],
];

const results = [];
for (const [name, width, height, action] of cases) {
  events = [];
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 600,
  });
  await send("Page.navigate", { url: `${base}/` });
  await wait(base.startsWith("https:") ? 2400 : 1100);
  await send("Runtime.evaluate", { expression: `scrollTo(0,0)` });
  await wait(100);
  if (action) {
    await send("Runtime.evaluate", { expression: action });
    await wait(300);
  }
  const evaluated = await send("Runtime.evaluate", {
    expression: `(() => {
      const details = (element) => {
        if (!element) return null;
        const image = element.querySelector("img");
        const box = element.getBoundingClientRect();
        const imageBox = image?.getBoundingClientRect();
        return {
          asset: image?.currentSrc || image?.src || null,
          source: element.dataset.logoSource || null,
          fallbackVisible: Boolean(element.querySelector(".brand-logo-fallback")),
          alt: image?.alt ?? null,
          naturalWidth: image?.naturalWidth || 0,
          naturalHeight: image?.naturalHeight || 0,
          displayedWidth: Number(box.width.toFixed(2)),
          displayedHeight: Number(box.height.toFixed(2)),
          imageWidth: Number((imageBox?.width || 0).toFixed(2)),
          imageHeight: Number((imageBox?.height || 0).toFixed(2)),
          aspectRatio: Number((box.width / box.height).toFixed(3)),
        };
      };
      const header = document.querySelector('[data-logo-placement="header"]') || document.querySelector("nav .brand-logo");
      const hero = document.querySelector('[data-logo-placement="hero"]');
      const primary = [...document.querySelectorAll("a")].find((link) => link.textContent.trim() === "Explore services");
      const primaryBox = primary?.getBoundingClientRect();
      const h1 = document.querySelector("h1")?.getBoundingClientRect();
      const heroImage = document.querySelector(".hero-editorial-image img")?.getBoundingClientRect();
      return {
        pathname: location.pathname,
        headerLogo: details(header),
        heroLogo: details(hero),
        logoCount: document.querySelectorAll('[data-care-haus-logo="approved"]').length,
        legacyMatches: [...document.querySelectorAll("img")].map((image)=>image.currentSrc||image.src).filter((src)=>/wordmark-(?:ink|cream)|icon\\.svg|care-haus_clinic/i.test(src)),
        viewport: { width: innerWidth, height: innerHeight },
        document: { width: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth },
        horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        primaryCta: primaryBox ? { top:Number(primaryBox.top.toFixed(2)), bottom:Number(primaryBox.bottom.toFixed(2)), visibleAboveFold:primaryBox.top < innerHeight } : null,
        headline: h1 ? { top:Number(h1.top.toFixed(2)), bottom:Number(h1.bottom.toFixed(2)) } : null,
        heroImage: heroImage ? { top:Number(heroImage.top.toFixed(2)), height:Number(heroImage.height.toFixed(2)), visiblePixels:Number(Math.max(0,Math.min(innerHeight,heroImage.bottom)-Math.max(0,heroImage.top)).toFixed(2)) } : null,
        menuOpen: document.querySelectorAll("nav details[open]").length,
      };
    })()`,
    returnByValue: true,
  });
  const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  const screenshotPath = `audit-evidence/brand-presence-screenshots/${phase}-${name}.png`;
  await fs.writeFile(screenshotPath, Buffer.from(screenshot.data, "base64"));
  const problems = events.filter((event) => (
    event.method === "Runtime.exceptionThrown"
    || (event.method === "Network.loadingFailed"
      && event.params?.errorText !== "net::ERR_ABORTED"
      && !event.params?.canceled)
    || (event.method === "Log.entryAdded" && event.params?.entry?.level === "error")
  ));
  results.push({
    name,
    screenshotPath,
    ...evaluated.result.value,
    browserProblems: problems,
  });
}

const report = {
  generatedAt: new Date().toISOString(),
  phase,
  baseUrl: base,
  approvedSource: "Logo final 1.png",
  approvedAsset: "/brand/care-haus-logo-primary.png",
  cases: results,
  summary: {
    caseCount: results.length,
    overflowCases: results.filter((item) => item.horizontalOverflow).map((item) => item.name),
    browserProblemCases: results.filter((item) => item.browserProblems.length).map((item) => item.name),
    legacyLogoCases: results.filter((item) => item.legacyMatches.length).map((item) => item.name),
    missingHeaderLogoCases: results.filter((item) => !item.headerLogo).map((item) => item.name),
    missingHeroLogoCases: results.filter((item) => !item.heroLogo).map((item) => item.name),
    pass: results.every((item) => !item.horizontalOverflow && !item.browserProblems.length && !item.legacyMatches.length && item.headerLogo && item.heroLogo),
  },
};
await fs.writeFile(`audit-evidence/brand-presence-${phase}.json`, JSON.stringify(report, null, 2));
ws.close();
console.log(JSON.stringify(report.summary));
