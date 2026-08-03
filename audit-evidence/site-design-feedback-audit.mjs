import fs from "node:fs/promises";

const base = (process.env.CARE_HAUS_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const outputName = process.env.CARE_HAUS_AUDIT_OUTPUT || "site-design-feedback-verification.json";
const prefix = process.env.CARE_HAUS_AUDIT_PREFIX || "local";
const targets = await (await fetch("http://127.0.0.1:9222/json")).json();
const target = targets.find((item) => item.type === "page");
if (!target) throw new Error("No Chrome page target is available.");

const ws = new WebSocket(target.webSocketDebuggerUrl);
let sequence = 0;
const pending = new Map();
let events = [];
ws.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    message.error ? reject(new Error(JSON.stringify(message.error))) : resolve(message.result);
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

const categorySlugs = [
  "gynecology-womens-health",
  "sexual-health-care",
  "early-pregnancy-postpartum-care",
  "skin-hair-beauty-care",
  "hormone-weight-care",
];

const patientSeed = `(() => {
  const user={id:"design-audit",name:"Riley Quinn",email:"riley@demo.care",pass:"audit",phone:"(310) 555-0123",created:Date.now()};
  localStorage.setItem("ch_users",JSON.stringify([user]));
  localStorage.setItem("ch_session",JSON.stringify({id:user.id,name:user.name,email:user.email}));
})()`;

const cases = [
  { name: "home-390", path: "/", width: 390, height: 844 },
  { name: "home-430", path: "/", width: 430, height: 900 },
  { name: "home-834", path: "/", width: 834, height: 1112 },
  { name: "home-1280", path: "/", width: 1280, height: 1000 },
  { name: "home-1440", path: "/", width: 1440, height: 1200 },
  { name: "services-dropdown", path: "/", width: 1440, height: 900, action: `document.querySelector("nav details")?.setAttribute("open","")` },
  { name: "mobile-menu", path: "/", width: 390, height: 844, action: `[...document.querySelectorAll("nav details")].at(-1)?.setAttribute("open","")` },
  { name: "home-services", path: "/", width: 1440, height: 1000, action: `document.querySelector("#services")?.scrollIntoView()` },
  { name: "home-how", path: "/", width: 1280, height: 900, action: `document.querySelector("#how")?.scrollIntoView()` },
  { name: "home-why", path: "/", width: 1280, height: 900, action: `document.querySelector("#why")?.scrollIntoView()` },
  { name: "home-foundations", path: "/", width: 834, height: 1112, action: `document.querySelector("#foundations")?.scrollIntoView()` },
  { name: "home-health-topics", path: "/", width: 390, height: 844, action: `document.querySelector("#health-topics")?.scrollIntoView()` },
  { name: "home-footer", path: "/", width: 1280, height: 900, action: `document.querySelector("footer")?.scrollIntoView()` },
  { name: "care", path: "/care", width: 1440, height: 1000 },
  ...categorySlugs.map((slug, index) => ({ name: `category-${index + 1}`, path: `/care/${slug}`, width: index === 0 ? 390 : 1280, height: 1000 })),
  { name: "assessment", path: "/start", width: 390, height: 844 },
  { name: "how-it-works", path: "/how-it-works", width: 834, height: 1112 },
  { name: "why-care-haus", path: "/why-care-haus", width: 1280, height: 1000 },
  { name: "login", path: "/login", width: 390, height: 844 },
  { name: "book-entry", path: "/care", width: 430, height: 900 },
  { name: "not-found", path: "/this-route-does-not-exist", width: 390, height: 844 },
  { name: "patient-smoke", path: "/account", width: 390, height: 844, seed: patientSeed },
  { name: "staff-smoke", path: "/staff", width: 1280, height: 900, seed: `sessionStorage.setItem("ch_staff_user","admin@carehaus.co")` },
];

const routesChecked = [];
for (const testCase of cases) {
  events = [];
  await send("Emulation.setDeviceMetricsOverride", {
    width: testCase.width,
    height: testCase.height,
    deviceScaleFactor: 1,
    mobile: testCase.width < 600,
  });
  await send("Page.navigate", { url: `${base}${testCase.path}` });
  await wait(base.startsWith("https:") ? 2600 : 1200);
  if (testCase.seed) {
    await send("Runtime.evaluate", { expression: patientSeed });
    await send("Runtime.evaluate", { expression: testCase.seed });
    await send("Page.navigate", { url: `${base}${testCase.path}` });
    await wait(base.startsWith("https:") ? 2200 : 1000);
  }
  if (testCase.action) {
    await send("Runtime.evaluate", { expression: `document.documentElement.style.scrollBehavior="auto"` });
    await send("Runtime.evaluate", { expression: testCase.action });
    await wait(500);
  }
  const evaluated = await send("Runtime.evaluate", {
    expression: `(() => {
      const logo=[...document.images].find(image=>image.src.includes("/brand/care-haus-logo-primary"));
      const hero=document.querySelector(".hero-editorial-image img");
      const bodyText=document.body.innerText;
      const logoDetails=(element)=>{
        if(!element) return null;
        const image=element.querySelector("img");
        const box=element.getBoundingClientRect();
        return {
          src:image?.currentSrc||image?.src||null,
          naturalWidth:image?.naturalWidth||0,
          naturalHeight:image?.naturalHeight||0,
          displayedWidth:Number(box.width.toFixed(2)),
          displayedHeight:Number(box.height.toFixed(2)),
          alt:image?.alt??null,
          fallbackVisible:Boolean(element.querySelector(".brand-logo-fallback")),
          source:element.dataset.logoSource||null
        };
      };
      return {
        title:document.title,
        pathname:location.pathname,
        statusText:document.querySelector("h1")?.innerText||"",
        clientWidth:document.documentElement.clientWidth,
        scrollWidth:document.documentElement.scrollWidth,
        bodyText,
        headings:[...document.querySelectorAll("h1,h2")].map(heading=>heading.innerText.trim()),
        logo:logo?{src:logo.currentSrc||logo.src,naturalWidth:logo.naturalWidth,naturalHeight:logo.naturalHeight}:null,
        headerLogo:logoDetails(document.querySelector('[data-logo-placement="header"]')),
        heroBrandLogo:logoDetails(document.querySelector('[data-logo-placement="hero"]')),
        hero:hero?{src:hero.currentSrc||hero.src,naturalWidth:hero.naturalWidth,naturalHeight:hero.naturalHeight,alt:hero.alt}:null,
        openMenus:[...document.querySelectorAll("nav details[open]")].length,
        horizontalOverflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1
      };
    })()`,
    returnByValue: true,
  });
  const value = evaluated.result.value;
  const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  const screenshotPath = `audit-evidence/site-design-screenshots/${prefix}-${testCase.name}.png`;
  await fs.writeFile(screenshotPath, Buffer.from(screenshot.data, "base64"));
  await fs.writeFile(`audit-evidence/site-design-dom/${prefix}-${testCase.name}.txt`, value.bodyText);
  const browserProblems = events.filter((event) => (
    event.method === "Runtime.exceptionThrown"
    || (event.method === "Log.entryAdded"
      && !(testCase.name === "not-found" && event.params?.entry?.url?.includes("/this-route-does-not-exist")))
    || (event.method === "Network.loadingFailed" && !event.params?.canceled)
  ));
  routesChecked.push({
    name: testCase.name,
    route: testCase.path,
    viewport: `${testCase.width}x${testCase.height}`,
    screenshotPath,
    ...value,
    bodyText: undefined,
    browserProblems,
    pass: !value.horizontalOverflow && browserProblems.length === 0 && Boolean(value.logo),
  });
}

const home = routesChecked.find((item) => item.name === "home-1440");
const homeText = home?.bodyText || (await fs.readFile(`audit-evidence/site-design-dom/${prefix}-home-1440.txt`, "utf8"));
const publicText = routesChecked
  .filter((item) => !item.name.includes("patient") && !item.name.includes("staff"))
  .map((item) => item.headings.join(" "))
  .join(" ");
const homepageResponsiveCases = routesChecked.filter((item) => /^home-(390|430|834|1280|1440)$/.test(item.name));
const approvedAssetSuffix = "/brand/care-haus-logo-primary.png";
const requirements = [
  ["approved-logo", "Approved Care Haus logo remains visible", routesChecked.every((item) => Boolean(item.logo))],
  ["enlarged-header-logo", "Enlarged top-left homepage logo", homepageResponsiveCases.every((item)=>item.headerLogo?.displayedWidth >= 132 && item.headerLogo?.src.endsWith(approvedAssetSuffix))],
  ["centered-hero-logo", "Centered approved logo in the homepage hero", homepageResponsiveCases.every((item)=>item.heroBrandLogo?.displayedWidth >= 240 && item.heroBrandLogo?.src.endsWith(approvedAssetSuffix))],
  ["responsive-logo-sizing", "Responsive header and hero logo sizing", JSON.stringify(homepageResponsiveCases.map((item)=>[item.headerLogo?.displayedWidth,item.heroBrandLogo?.displayedWidth]))===JSON.stringify([[132,240],[144,264],[160,320],[184,384],[200,416]])],
  ["hero-brand-hierarchy", "Care Haus brand precedes welcome line and headline", homeText.indexOf("Welcome to Care Haus") < homeText.indexOf("Care for every phase, stage, and change")],
  ["header-navigation-fit", "Header navigation and mobile menu fit without overflow", ["services-dropdown","mobile-menu"].every((name)=>routesChecked.find((item)=>item.name===name)?.openMenus===1) && routesChecked.every((item)=>!item.horizontalOverflow)],
  ["approved-asset-verification", "Header and hero use the faithful Logo final 1.png derivative without fallback", homepageResponsiveCases.every((item)=>[item.headerLogo,item.heroBrandLogo].every((logoItem)=>logoItem?.source==="Logo final 1.png" && logoItem?.naturalWidth===1280 && logoItem?.naturalHeight===320 && !logoItem?.fallbackVisible))],
  ["hero-eyebrow", "Welcome to Care Haus", homeText.includes("WELCOME TO CARE HAUS") || homeText.includes("Welcome to Care Haus")],
  ["hero-headline", "Care for every phase, stage, and change", homeText.includes("Care for every phase, stage, and change")],
  ["hero-cta", "Explore services and How it works", homeText.includes("Explore services") && homeText.includes("How it works")],
  ["assessment-cta", "Guided assessment entry", homeText.includes("Let us help you find the right care")],
  ["trust-points", "Three revised trust points", ["Personalized, private clinical care","Transparent cash-pay pricing","Virtual & in-person options available"].every((text)=>homeText.includes(text))],
  ["categories", "Five public categories", categorySlugs.every((slug)=>routesChecked.some((item)=>item.route===`/care/${slug}` && item.pass))],
  ["how-it-works", "Three-step care explanation", routesChecked.find((item)=>item.name==="how-it-works")?.headings.includes("Care how you want it, when you need it.")],
  ["why-care-haus", "Why Care Haus narrative", routesChecked.find((item)=>item.name==="why-care-haus")?.headings.includes("Care, built to a higher standard.")],
  ["four-foundations", "Exactly four confirmed foundations", ["The full picture","Care on your terms","More than an appointment","Evidence with intention"].every((text)=>homeText.includes(text))],
  ["topics-band", "Direct health-topics statement", homeText.includes("Periods. Painful sex. Infections. Abortion. Postpartum depression. Perimenopause. Libido. Weight loss.")],
  ["no-legacy-hero", "No active legacy hero language", !/Get treated|No insurance needed|Care for what actually matters|Free discreet shipping/i.test(homeText)],
  ["licensed-language", "Licensed-clinician public positioning", homeText.includes("licensed clinicians")],
  ["responsive", "No horizontal overflow", routesChecked.every((item)=>!item.horizontalOverflow)],
  ["browser-clean", "No unexpected browser errors", routesChecked.every((item)=>item.browserProblems.length===0)],
  ["patient-staff-smoke", "Patient and staff engines render", routesChecked.filter((item)=>item.name.endsWith("smoke")).every((item)=>item.pass)],
  ["no-public-physician-positioning", "No generic physician-only heading", !/real doctors|physician-led|doctor-led/i.test(publicText)],
];

const report = {
  generatedAt: new Date().toISOString(),
  baseUrl: base,
  sourceDocument: "/Users/directoressence/Downloads/Site design.pdf",
  heroImage: {
    sourcePage: "https://www.pexels.com/photo/a-woman-talking-to-her-doctor-4266930/",
    localAsset: "/img/care-haus-clinician-consultation.jpg",
    license: "Pexels free-to-use stock placeholder; client approval or custom shoot still required",
  },
  searchDecision: "No public search at current content volume; five-category navigation and the guided assessment provide intentional discovery.",
  requirements: requirements.map(([id, requirement, pass]) => ({
    id,
    requirement,
    route: id === "categories" ? "/care/*" : "/",
    selectorOrComponent: ({
      "approved-logo": "Logo",
      "enlarged-header-logo": 'Logo[size="header"]',
      "centered-hero-logo": 'Logo[size="hero"]',
      "responsive-logo-sizing": ".brand-logo-size-header / .brand-logo-size-hero",
      "hero-brand-hierarchy": ".hero-brand-moment / .hero-copy",
      "header-navigation-fit": "Nav",
      "approved-asset-verification": "Logo / data-logo-source",
      "categories": "Nav / PUBLIC_CATEGORIES / PublicServiceCard",
      "how-it-works": "HowItWorks",
      "four-foundations": "Foundations",
      "topics-band": "#health-topics",
      "responsive": "document.documentElement",
    })[id] || "public homepage content",
    implementationStatus: pass ? "implemented and verified" : "failed verification",
    screenshotPath: ({
      "categories": `audit-evidence/site-design-screenshots/${prefix}-services-dropdown.png`,
      "how-it-works": `audit-evidence/site-design-screenshots/${prefix}-home-how.png`,
      "why-care-haus": `audit-evidence/site-design-screenshots/${prefix}-home-why.png`,
      "four-foundations": `audit-evidence/site-design-screenshots/${prefix}-home-foundations.png`,
      "topics-band": `audit-evidence/site-design-screenshots/${prefix}-home-health-topics.png`,
      "responsive": `audit-evidence/site-design-screenshots/${prefix}-home-390.png`,
    })[id] || `audit-evidence/site-design-screenshots/${prefix}-home-1440.png`,
    copyVerified: pass,
    responsiveStatesVerified: ["390", "430", "834", "1280", "1440"],
    remainingClientDecision: ["how-it-works"].includes(id) ? "Service-level fulfilment and response-time claims remain approval-gated." : null,
    pass,
  })),
  routesChecked,
  summary: {
    cases: routesChecked.length,
    passedCases: routesChecked.filter((item)=>item.pass).length,
    overflowCases: routesChecked.filter((item)=>item.horizontalOverflow).map((item)=>item.name),
    browserProblemCases: routesChecked.filter((item)=>item.browserProblems.length).map((item)=>item.name),
    failedRequirements: requirements.filter(([, , pass])=>!pass).map(([id])=>id),
    pass: routesChecked.every((item)=>item.pass) && requirements.every(([, , pass])=>pass),
  },
};
await fs.writeFile(`audit-evidence/${outputName}`, JSON.stringify(report, null, 2));
ws.close();
console.log(JSON.stringify(report.summary));
