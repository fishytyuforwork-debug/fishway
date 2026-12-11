import { applyScenario, checkProgramme, fmt, naTags, unmetReq, PROGRAMME_MAP, VERDICT_LABEL, type Student } from "./engine";
import { SUBJECT_LABEL, uniName } from "./subjects";

export type CompareData = { heads: { code: string; title: string; uni: string }[]; rows: [string, string[]][] };

/** 比較表嘅純文字版（複製、列印／PDF 用） */
export function compareData(st: Student, codes: string[]): CompareData {
  const rainy = applyScenario(st, "rainy");
  const cols = codes.filter((c) => PROGRAMME_MAP.has(c)).map((code) => {
    const p = PROGRAMME_MAP.get(code)!;
    return { p, c: checkProgramme(p, st), r: checkProgramme(p, rainy) };
  });
  const rows: [string, (x: (typeof cols)[number]) => string][] = [
    ["你嘅分", ({ c }) => fmt(c.score)],
    ["LQ／Median／UQ", ({ p }) => `${fmt(p.l)}／${fmt(p.m)}／${fmt(p.q)}`],
    ["判斷", ({ c }) => VERDICT_LABEL[c.verdict]],
    ["Rainy Day", ({ r }) => VERDICT_LABEL[r.verdict]],
    ["距離 Median", ({ c }) => (c.gapMedian === 99 ? "—" : c.gapMedian <= 0 ? `夠（多 ${fmt(-c.gapMedian)}）` : `差 ${fmt(c.gapMedian)}`)],
    ["計分用咗", ({ c }) => (c.used.length ? c.used.map((s) => `${SUBJECT_LABEL[s]} ${st.grades[s] ?? ""}`.trim()).join("、") : "—")],
    ["入學要求", ({ p }) => { const m = unmetReq(p, st.grades); return m.length ? `未達：${m.join("、")}` : "達到"; }],
    ["面試／作品集", ({ p }) => naTags(p).map((n) => n.label).join("、") || "冇"],
    ["分數年份", ({ p }) => (p.m == null ? "未有" : `${p.y} 年`)],
  ];
  return {
    heads: cols.map(({ p }) => ({ code: p.c, title: p.z || p.t, uni: uniName(p) })),
    rows: rows.map(([label, f]) => [label, cols.map(f)]),
  };
}

export const DISCLAIMER = "分數只作參考，唔代表取錄機會。各課程計分方法唔同，「你嘅分」要同各自嘅 Median 比，唔可以互相比高低。（魚路 Fishway · fishway-rho.vercel.app）";

export function compareText(d: CompareData): string {
  const out: string[] = ["魚路 課程比較"];
  d.heads.forEach((h, i) => {
    out.push("", `■ ${h.title}（${h.uni} · ${h.code}）`);
    d.rows.forEach(([label, vals]) => out.push(`${label}：${vals[i]}`));
  });
  out.push("", DISCLAIMER);
  return out.join("\n");
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** 獨立 HTML（開新視窗列印／存成 PDF） */
export function compareHtml(d: CompareData): string {
  const head = d.heads.map((h) => `<th>${esc(h.uni)} · ${esc(h.code)}<br><b>${esc(h.title)}</b></th>`).join("");
  const body = d.rows.map(([l, v]) => `<tr><th>${esc(l)}</th>${v.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("");
  return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>魚路 課程比較</title><style>
body{font-family:"Noto Sans TC",sans-serif;color:#0F2D3B;margin:24px}h1{font-size:20px}table{border-collapse:collapse;width:100%;font-size:12px}
th,td{border:1px solid #D7E2E9;padding:6px 8px;text-align:left;vertical-align:top}thead th{background:#F5F9FC}tbody th{background:#F5F9FC;width:90px}p{font-size:11px;color:#4E6674}
@page{size:A4 landscape;margin:12mm}</style></head><body><h1>魚路 課程比較</h1><table><thead><tr><th></th>${head}</tr></thead><tbody>${body}</tbody></table><p>${esc(DISCLAIMER)}</p></body></html>`;
}
