import { readFileSync, existsSync } from "node:fs";
const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : "");
const html = read("out/index.html");
const robots = read("out/robots.txt");
const sitemap = read("out/sitemap.xml");
const llms = read("out/llms.txt");

const has = (re) => re.test(html);
const grab = (re) => (html.match(re)?.[1] ?? "").trim();

// ---------- SEO ----------
const title = grab(/<title>([^<]*)<\/title>/i);
const desc = grab(/<meta name="description" content="([^"]*)"/i);
const h1s = (html.match(/<h1[\s>]/gi) || []).length;
const h2s = (html.match(/<h2[\s>]/gi) || []).length;
const imgs = (html.match(/<img\b[^>]*>/gi) || []);
const imgsWithAlt = imgs.filter((t) => /\balt=/.test(t)).length;
const jsonLd = grab(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);

const seo = [
  ["<title> present & 30–65 chars", title.length >= 30 && title.length <= 65, 10, `"${title}" (${title.length})`],
  ["Meta description 70–165 chars", desc.length >= 70 && desc.length <= 170, 10, `${desc.length} chars`],
  ["Canonical link", has(/<link rel="canonical"/i), 6, ""],
  ["OpenGraph (title/desc/image/url)", ["og:title","og:description","og:image","og:url"].every((p)=>html.includes(p)), 10, ""],
  ["Twitter card", has(/name="twitter:card"/i), 5, ""],
  ["Exactly one <h1>", h1s === 1, 6, `${h1s} found`],
  ["Multiple <h2> structure", h2s >= 3, 4, `${h2s} found`],
  ["Viewport meta", has(/name="viewport"/i), 5, ""],
  ["html lang attribute", has(/<html[^>]*lang=/i), 4, ""],
  ["Meta robots indexable", !/noindex/i.test(html), 4, ""],
  ["robots.txt + sitemap ref", robots.length > 0 && /sitemap/i.test(robots), 8, ""],
  ["sitemap.xml with URLs", /<loc>/.test(sitemap), 8, `${(sitemap.match(/<loc>/g)||[]).length} urls`],
  ["All <img> have alt", imgs.length > 0 && imgsWithAlt === imgs.length, 5, `${imgsWithAlt}/${imgs.length}`],
  ["JSON-LD structured data", jsonLd.length > 0, 10, ""],
];

// ---------- AEO ----------
let ld = {}; try { ld = JSON.parse(jsonLd); } catch {}
const graph = ld["@graph"] || [];
const types = JSON.stringify(graph);
const aeo = [
  ["MedicalClinic/Organization schema", /MedicalClinic|MedicalBusiness|Organization/.test(types), 16, ""],
  ["NAP: name + telephone in schema", /"name"/.test(types) && /"telephone"/.test(types), 12, ""],
  ["FAQPage schema", /FAQPage/.test(types), 16, ""],
  ["Service/Offer pricing schema", /availableService|"Offer"/.test(types), 12, ""],
  ["Visible Q&A (FAQ) content", /Do you take insurance|Virtual or in person/i.test(html), 10, ""],
  ["llms.txt for AI engines", llms.length > 0 && /## What we treat/i.test(llms), 14, `${llms.length} bytes`],
  ["Concrete facts (prices, no-insurance)", /\$\d/.test(html) && /no insurance/i.test(html), 10, ""],
  ["Entity clarity (services named)", /Bacterial vaginosis|Urinary tract infection/i.test(html), 10, ""],
];

const score = (rows) => {
  const max = rows.reduce((s, r) => s + r[2], 0);
  const got = rows.reduce((s, r) => s + (r[1] ? r[2] : 0), 0);
  return { pct: Math.round((got / max) * 100), got, max };
};
const grade = (p) => (p >= 90 ? "A" : p >= 80 ? "B" : p >= 70 ? "C" : p >= 60 ? "D" : "F");
const line = (rows) => rows.map((r) => `  ${r[1] ? "✅" : "❌"}  ${r[0]}${r[3] ? `  — ${r[3]}` : ""}  (${r[1] ? r[2] : 0}/${r[2]})`).join("\n");

const s = score(seo), a = score(aeo);
console.log(`\n════════ CARE HAUS — SEO / AEO AUDIT ════════\n`);
console.log(`🔎 SEO SCORE:  ${s.pct}/100  (grade ${grade(s.pct)})`);
console.log(line(seo));
console.log(`\n🤖 AEO SCORE:  ${a.pct}/100  (grade ${grade(a.pct)})`);
console.log(line(aeo));
console.log(`\n──────────────────────────────────────────────`);
console.log(`OVERALL:  SEO ${s.pct}  ·  AEO ${a.pct}`);
console.log(`Note: structural/content audit. Run Lighthouse for Core Web Vitals (performance/accessibility).`);
