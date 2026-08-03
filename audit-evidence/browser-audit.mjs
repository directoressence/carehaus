import fs from "node:fs/promises";

const targets = await (await fetch("http://127.0.0.1:9222/json")).json();
const pageTarget = targets.find((target) => target.type === "page");
if (!pageTarget) throw new Error("No Chrome page target is available for the browser audit.");
const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
let seq = 0;
const pending = new Map();
const events = [];
ws.onmessage = ({ data }) => {
  const msg = JSON.parse(data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
  } else if (msg.method) {
    events.push(msg);
  }
};
await new Promise((resolve) => { ws.onopen = resolve; });
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Log.enable");

const seedPatient = `(() => {
  const user = {id:"audit-patient",name:"Riley Quinn",email:"riley.quinn@demo.care",pass:"audit",phone:"(310) 555-0123",created:Date.now(),dob:"1994-03-12",pharmacy:"Care Haus Pharmacy · Los Angeles",allergies:"None known",conditions:"Demo profile",meds:"None"};
  localStorage.setItem("ch_users", JSON.stringify([user]));
  localStorage.setItem("ch_session", JSON.stringify({id:user.id,name:user.name,email:user.email}));
  localStorage.setItem("ch_appts", JSON.stringify([{id:"audit-appt",userId:user.id,name:user.name,email:user.email,phone:user.phone,service:"Urinary tract infection",price:39,provider:"Care Haus medical team",date:"2026-08-04",time:"2:00 PM",mode:"Virtual",reason:"Demo symptoms",status:"Confirmed",created:Date.now()}]));
  localStorage.setItem("ch_rx", JSON.stringify([{id:"audit-rx",userId:user.id,patient:user.name,email:user.email,medication:"Nitrofurantoin 100mg",instructions:"Twice daily for 5 days",provider:"Care Haus medical team",status:"Sent to pharmacy",created:Date.now()}]));
})()`;

const cases = [
  ["local-home-desktop", "http://127.0.0.1:3000/", 1440, 1200],
  ["local-care-desktop", "http://127.0.0.1:3000/care", 1440, 1200],
  ["local-book-tablet", "http://127.0.0.1:3000/book", 834, 1112],
  ["local-start-mobile", "http://127.0.0.1:3000/start", 390, 844],
  ["local-pathway-mobile", "http://127.0.0.1:3000/pathway?service=uti", 390, 844],
  ["local-pathway-desktop", "http://127.0.0.1:3000/pathway?service=std-sti", 1440, 1000],
  ["local-refer-desktop", "http://127.0.0.1:3000/refer", 1440, 1000],
  ["local-legal-mobile", "http://127.0.0.1:3000/legal", 390, 844],
  ["local-login-mobile", "http://127.0.0.1:3000/login", 390, 844],
  ["local-remote-mobile", "http://127.0.0.1:3000/remote", 390, 844],
  ["local-visit-tablet", "http://127.0.0.1:3000/visit?room=audit&name=Riley", 834, 700],
  ["local-telehealth-desktop", "http://127.0.0.1:3000/telehealth?name=Riley", 1440, 900],
  ["live-home-desktop", "https://carehaus-live-25346.netlify.app/", 1440, 1200],
  ["live-care-mobile", "https://carehaus-live-25346.netlify.app/care", 390, 844],
  ["live-staff-desktop", "https://carehaus-live-25346.netlify.app/staff", 1440, 1000],
];

const report = [];
for (const [name, url, width, height] of cases) {
  events.length = 0;
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send("Page.navigate", { url });
  await wait(url.startsWith("https:") ? 3500 : 1600);
  if (name.startsWith("local-") && !name.includes("login")) {
    await send("Runtime.evaluate", { expression: seedPatient });
    if (name.includes("staff")) await send("Runtime.evaluate", { expression: `sessionStorage.setItem("ch_staff_user","admin@carehaus.co")` });
    await send("Page.reload");
    await wait(1000);
  }
  const result = await send("Runtime.evaluate", {
    expression: `({
      title: document.title,
      url: location.href,
      text: document.body.innerText,
      width: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      height: document.documentElement.scrollHeight,
      headings: [...document.querySelectorAll("h1,h2,h3")].map(x => ({tag:x.tagName,text:x.innerText})),
      links: [...document.querySelectorAll("a")].map(x => ({text:x.innerText.trim(),href:x.href})),
      buttons: [...document.querySelectorAll("button")].map(x => x.innerText.trim()),
      inputs: [...document.querySelectorAll("input,textarea,select")].map(x => ({tag:x.tagName,type:x.type,name:x.name,label:x.labels?.[0]?.innerText||"",aria:x.getAttribute("aria-label")})),
      images: [...document.images].map(x => ({src:x.src,alt:x.alt,naturalWidth:x.naturalWidth,naturalHeight:x.naturalHeight})),
      resources: performance.getEntriesByType("resource").map(x => ({name:x.name,type:x.initiatorType,bytes:x.transferSize,duration:Math.round(x.duration)}))
    })`,
    returnByValue: true,
  });
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  await fs.writeFile(`audit-evidence/screenshots/${name}.png`, Buffer.from(shot.data, "base64"));
  await fs.writeFile(`audit-evidence/dom/${name}.txt`, result.result.value.text);
  report.push({
    name, ...result.result.value,
    console: events.filter((e) => ["Runtime.consoleAPICalled", "Runtime.exceptionThrown", "Log.entryAdded"].includes(e.method)),
  });
}

// Authenticated patient and every seeded staff role.
const authCases = [
  ["local-account-desktop", "http://127.0.0.1:3000/account", 1440, 1000, seedPatient],
  ["local-account-mobile", "http://127.0.0.1:3000/account", 390, 844, seedPatient],
  ["local-staff-admin-desktop", "http://127.0.0.1:3000/staff", 1440, 1000, `sessionStorage.setItem("ch_staff_user","admin@carehaus.co")`],
  ["local-staff-clinician-desktop", "http://127.0.0.1:3000/staff", 1440, 1000, `sessionStorage.setItem("ch_staff_user","a.okafor@carehaus.co")`],
  ["local-staff-nurse-tablet", "http://127.0.0.1:3000/staff", 834, 1112, `sessionStorage.setItem("ch_staff_user","j.lin@carehaus.co")`],
  ["local-staff-frontdesk-mobile", "http://127.0.0.1:3000/staff", 390, 844, `sessionStorage.setItem("ch_staff_user","m.santos@carehaus.co")`],
  ["local-staff-pharmacy-desktop", "http://127.0.0.1:3000/staff", 1440, 1000, `sessionStorage.setItem("ch_staff_user","r.daniels@carehaus.co")`],
  ["local-staff-finance-desktop", "http://127.0.0.1:3000/staff", 1440, 1000, `sessionStorage.setItem("ch_staff_user","d.cole@carehaus.co")`],
  ["local-staff-marketing-desktop", "http://127.0.0.1:3000/staff", 1440, 1000, `sessionStorage.setItem("ch_staff_user","t.morales@carehaus.co")`],
];
for (const [name, url, width, height, seed] of authCases) {
  events.length = 0;
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send("Page.navigate", { url });
  await wait(700);
  await send("Runtime.evaluate", { expression: seedPatient });
  await send("Runtime.evaluate", { expression: seed });
  await send("Page.reload");
  await wait(1200);
  const result = await send("Runtime.evaluate", {
    expression: `({title:document.title,url:location.href,text:document.body.innerText,width:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,height:document.documentElement.scrollHeight,headings:[...document.querySelectorAll("h1,h2,h3")].map(x=>({tag:x.tagName,text:x.innerText})),buttons:[...document.querySelectorAll("button")].map(x=>x.innerText.trim()),links:[...document.querySelectorAll("a")].map(x=>({text:x.innerText.trim(),href:x.href}))})`,
    returnByValue: true,
  });
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  await fs.writeFile(`audit-evidence/screenshots/${name}.png`, Buffer.from(shot.data, "base64"));
  await fs.writeFile(`audit-evidence/dom/${name}.txt`, result.result.value.text);
  report.push({ name, ...result.result.value, console: events.filter((e) => ["Runtime.exceptionThrown", "Log.entryAdded"].includes(e.method)) });
}
await fs.writeFile("audit-evidence/browser-audit.json", JSON.stringify(report, null, 2));
ws.close();
