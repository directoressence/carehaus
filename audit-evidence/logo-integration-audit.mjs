import fs from "node:fs/promises";

const base = process.env.CARE_HAUS_BASE_URL || "http://localhost:3000";
const isPreview = base.startsWith("https://");
const requestedCase = process.env.CARE_HAUS_CASE;
const evidenceName = isPreview
  ? `audit-evidence/logo-integration-preview-verification${requestedCase ? `-${requestedCase}` : ""}.json`
  : "audit-evidence/logo-integration-verification.json";
const screenshotPrefix = isPreview ? "preview-final-logo" : "logo";
const approvedPath = "/brand/care-haus-logo-primary.png";
const targets = await (await fetch("http://127.0.0.1:9222/json")).json();
const target = targets.find((item) => item.type === "page");
if (!target) throw new Error("No Chrome page target is available.");

const ws = new WebSocket(target.webSocketDebuggerUrl);
let sequence = 0;
const pending = new Map();
const events = [];
ws.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && pending.has(message.id)) {
    const pair = pending.get(message.id);
    pending.delete(message.id);
    message.error ? pair.reject(message.error) : pair.resolve(message.result);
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

const seedPatient = `(() => {
  const user={id:"logo-patient",name:"Riley Quinn",email:"riley.logo@demo.care",pass:"audit",phone:"(310) 555-0123",created:Date.now()};
  localStorage.setItem("ch_users",JSON.stringify([user]));
  localStorage.setItem("ch_session",JSON.stringify({id:user.id,name:user.name,email:user.email}));
  localStorage.setItem("ch_appts",JSON.stringify([{id:"logo-appt",userId:user.id,name:user.name,email:user.email,phone:user.phone,service:"Urinary tract infection",price:39,provider:"Care Haus medical team",date:"2026-08-04",time:"2:00 PM",mode:"Virtual",reason:"Fictional demo",status:"Confirmed",created:Date.now()}]));
})()`;

const cases = [
  ["home-desktop", "/", 1440, 1100],
  ["home-mobile", "/", 390, 844],
  ["mobile-menu", "/", 390, 844, "", true],
  ["public-footer", "/", 1440, 900, "", false, true],
  ["care", "/care", 1280, 900],
  ["care-large-mobile", "/care", 430, 900],
  ["assessment", "/start", 390, 844],
  ["pathway", "/pathway?service=uti", 834, 1000],
  ["booking", "/book?service=uti", 834, 1050],
  ["referral", "/refer", 1280, 900],
  ["patient-login", "/login", 390, 844],
  ["patient-desktop", "/account", 1440, 1000, seedPatient],
  ["patient-mobile", "/account?tab=follow-up", 390, 844, seedPatient],
  ["staff-login", "/staff", 390, 844],
  ["staff-clinician", "/staff", 1440, 1000, `sessionStorage.setItem("ch_staff_user","a.okafor@carehaus.co")`],
  ["staff-frontdesk", "/staff", 1280, 900, `sessionStorage.setItem("ch_staff_user","m.santos@carehaus.co")`],
  ["staff-frontdesk-mobile", "/staff", 390, 844, `sessionStorage.setItem("ch_staff_user","m.santos@carehaus.co")`],
  ["staff-nurse", "/staff", 834, 1000, `sessionStorage.setItem("ch_staff_user","j.lin@carehaus.co")`],
  ["staff-pharmacy", "/staff", 1280, 900, `sessionStorage.setItem("ch_staff_user","r.daniels@carehaus.co")`],
  ["staff-finance", "/staff", 1280, 900, `sessionStorage.setItem("ch_staff_user","d.cole@carehaus.co")`],
  ["staff-marketing", "/staff", 1280, 900, `sessionStorage.setItem("ch_staff_user","t.morales@carehaus.co")`],
  ["staff-admin", "/staff", 1440, 1000, `sessionStorage.setItem("ch_staff_user","admin@carehaus.co")`],
  ["telehealth", "/telehealth?name=Riley", 1440, 900],
  ["legacy-visit", "/visit", 834, 800],
  ["not-found", "/missing-care-haus-route", 390, 844],
];

const report = [];
for (const [name, path, width, height, seed = "", openMenu = false, scrollBottom = false] of cases.filter(([name]) => !requestedCase || name === requestedCase)) {
  events.length = 0;
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  if (seed) {
    await send("Page.navigate", { url: base });
    await wait(300);
    await send("Runtime.evaluate", { expression: seedPatient });
    await send("Runtime.evaluate", { expression: seed });
    events.length = 0;
  }
  await send("Page.navigate", { url: `${base}${path}` });
  await wait(150);
  await send("Page.reload", { ignoreCache: true });
  await wait(seed ? 1200 : 700);
  if (openMenu) {
    await send("Runtime.evaluate", { expression: `document.querySelector("nav details")?.setAttribute("open","")` });
    await wait(150);
  }
  if (scrollBottom) {
    await send("Runtime.evaluate", { expression: `document.querySelector("footer")?.scrollIntoView({block:"end"})` });
    await wait(500);
  }
  const evaluated = await send("Runtime.evaluate", {
    expression: `(() => {
      const logos=[...document.querySelectorAll("[data-care-haus-logo='approved']")];
      const images=logos.map((node)=>{
        const img=node.querySelector("img");
        const rect=(img||node).getBoundingClientRect();
        return {
          component: node.getAttribute("data-care-haus-logo"),
          sourceAsset: node.getAttribute("data-logo-source"),
          src: img?.getAttribute("src")||null,
          resolvedSrc: img?.src||null,
          naturalWidth: img?.naturalWidth||0,
          naturalHeight: img?.naturalHeight||0,
          displayedWidth: Math.round(rect.width*10)/10,
          displayedHeight: Math.round(rect.height*10)/10,
          fallbackVisible: !img,
          visible: rect.width>0 && rect.height>0
        };
      });
      const legacy=[...document.querySelectorAll("img,svg,[class*='logo'],[style*='background-image']")]
        .filter((node)=>{
          const value=[node.getAttribute("src"),node.getAttribute("class"),node.getAttribute("style"),node.id]
            .filter(Boolean).join(" ").toLowerCase();
          return /wordmark-(ink|cream)|brand-logo-monogram|icon\\.svg|favicon\\.ico/.test(value);
        })
        .map((node)=>node.outerHTML.slice(0,300));
      return {
        url:location.href,
        title:document.title,
        bodyText:document.body.innerText.slice(0,500),
        session:localStorage.getItem("ch_session"),
        users:localStorage.getItem("ch_users"),
        width:document.documentElement.scrollWidth,
        clientWidth:document.documentElement.clientWidth,
        logos: images,
        legacy,
        approvedAssetRequests:performance.getEntriesByType("resource").filter((entry)=>entry.name.includes("${approvedPath}")).map((entry)=>entry.name)
      };
    })()`,
    returnByValue: true,
  });
  const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  await fs.writeFile(`audit-evidence/screenshots/${screenshotPrefix}-${name}.png`, Buffer.from(screenshot.data, "base64"));
  const errors = events.filter((event) =>
    event.method === "Runtime.exceptionThrown" ||
    (event.method === "Runtime.consoleAPICalled" && event.params.type === "error") ||
    (event.method === "Log.entryAdded" &&
      event.params.entry.level === "error" &&
      !event.params.entry.text.includes("webpack-hmr") &&
      !(name === "not-found" && event.params.entry.url?.includes("/missing-care-haus-route")))
  );
  report.push({ name, route: path, viewport: { width, height }, ...evaluated.result.value, errors });
}

const legacyMatches = report.flatMap((item) => item.legacy);
const missingLogos = report.filter((item) => item.logos.length === 0);
const brokenLogos = report.flatMap((item) => item.logos).filter((logo) =>
  logo.src !== approvedPath ||
  logo.naturalWidth !== 1280 ||
  logo.naturalHeight !== 320 ||
  logo.fallbackVisible
);
const unexpectedErrors = report.flatMap((item) => item.errors);
const overflow = report.filter((item) => item.width > item.clientWidth);

const evidence = {
  generatedAt: new Date().toISOString(),
  sourceLogoPath: "/Users/directoressence/Downloads/care-haus-site/Logo final 1.png",
  productionDerivativePath: "/Users/directoressence/Downloads/care-haus-site/carehaus-app/public/brand/care-haus-logo-primary.png",
  expectedRenderedSrc: approvedPath,
  selector: "[data-care-haus-logo='approved'] img",
  routesChecked: report,
  summary: {
    routeCount: report.length,
    legacyLogoMatchesFound: legacyMatches.length,
    routesWithoutLogo: missingLogos.map((item) => item.name),
    brokenLogoCount: brokenLogos.length,
    unexpectedConsoleOrNetworkErrors: unexpectedErrors.length,
    overflowRoutes: overflow.map((item) => item.name),
    result: legacyMatches.length === 0 && missingLogos.length === 0 && brokenLogos.length === 0 && unexpectedErrors.length === 0 && overflow.length === 0 ? "pass" : "fail",
  },
};
await fs.writeFile(evidenceName, JSON.stringify(evidence, null, 2));
ws.close();
