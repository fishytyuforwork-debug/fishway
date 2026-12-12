// build 完之後，為每篇懶人包砌一份靜態 HTML（有標題、描述同內文），Google／WhatsApp 預覽先睇得到。
// React 開咗之後會照常接手。用法：node scripts/prerender-guides.mjs [dist/public]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const SITE = "https://fishway-rho.vercel.app";
const dist = process.argv[2] ?? "dist/public";
const guides = JSON.parse(readFileSync("client/src/content/guides.json", "utf8"));
const base = readFileSync(join(dist, "index.html"), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function page({ path, title, desc, body }) {
  let h = base
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}" />`);
  const tags = [
    `<link rel="canonical" href="${SITE}${path}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="魚路 Fishway" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${SITE}${path}" />`,
  ].join("\n    ");
  h = h.replace("</head>", `    ${tags}\n  </head>`);
  h = h.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  const out = join(dist, path.replace(/^\//, ""));
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "index.html"), h);
}

const updated = JSON.parse(readFileSync("client/src/data/data_status.json", "utf8")).updated;
const REF = "資料參考：JUPASCal、JUPAS 官網同各大學公布嘅計分方法。請以大學官方資料為準。";
const DISCLAIMER = "此乃根據 2025、2026 年收生分數及 2027 年入學要求自動估算，僅供參考，並非保證——實際取錄機會仍視乎學額、面試及其他申請人的情況。";
for (const g of guides) {
  const body = `<main style="max-width:760px;margin:0 auto;padding:24px 16px;font-family:sans-serif"><h1>${esc(g.title)}</h1><p>${esc(g.lead)}</p>` +
    g.sections.map((s) => `<h2>${esc(s.h)}</h2>${s.p.map((t) => `<p>${esc(t)}</p>`).join("")}`).join("") +
    `<p>${esc(REF)}（資料更新：${updated}）</p><p>${esc(DISCLAIMER)}</p><p><a href="/">用魚路計我嘅分</a></p></main>`;
  page({ path: `/guide/${g.slug}`, title: `${g.title}｜魚路 Fishway`, desc: g.desc, body });
}
page({
  path: "/guide", title: "JUPAS 懶人包｜魚路 Fishway", desc: "JUPAS 計分換算、Median／LQ、Band A 策略、Best 5、M1／M2、放榜後改選、覆核、重讀同副學位。",
  body: `<main style="max-width:760px;margin:0 auto;padding:24px 16px;font-family:sans-serif"><h1>JUPAS 懶人包</h1><ul>${guides.map((g) => `<li><a href="/guide/${g.slug}">${esc(g.title)}</a></li>`).join("")}</ul></main>`,
});

const urls = ["/", "/guide", ...guides.map((g) => `/guide/${g.slug}`), "/privacy"];
writeFileSync(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`prerendered ${guides.length} guides + index, sitemap, robots`);
