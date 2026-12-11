/**
 * 將升學計劃畫成 A4 頁面（canvas），再交俾 canvasesToPdf 砌成 PDF。
 * 用 canvas 畫字：中文用裝置本身字體，iPhone／Android／電腦都得，唔使下載字體。
 */
import { fmt, VERDICT_LABEL, type Verdict, type PathStatus } from "@/lib/pathway/engine";
import { uniName } from "@/lib/pathway/subjects";
import { fmtDate } from "@/lib/pathway/dates";
import { bandLabel } from "./BandPlanner";
import { STATUS } from "@/lib/pathway/eapp";
import { SHORT, SRC, type PlanModel } from "./model";

const W = 1240, H = 1754, M = 80; // A4 @ 150dpi
const FONT = '"Noto Sans TC","PingFang TC","Hiragino Sans TC","Microsoft JhengHei","Heiti TC",sans-serif';
const SERIF = '"Noto Serif TC","Songti TC","PMingLiU",serif';
const NAVY = "#0E6188", INK = "#0F2D3B", MUTE = "#6B7C88", ORANGE = "#1680B0", LINE = "#DCEAF1";
const VCOL: Record<Verdict, [string, string]> = { sunny: ["#E7F1E5", "#2F5B3E"], edge: ["#FFF4D9", "#7A5A12"], rainy: ["#FBEBDD", "#A4581F"], danger: ["#FCE4E4", "#B3261E"], blocked: ["#ECEFF3", "#4E6674"], nodata: ["#EAF5FA", "#6B7C88"] };
const PCOL: Record<PathStatus, string> = { open: "#5E9A6D", maybe: "#E0A93B", closed: "#C9CFD6" };
const PLAB: Record<PathStatus, string> = { open: "開咗", maybe: "有條件", closed: "未夠" };

class Doc {
  pages: HTMLCanvasElement[] = [];
  ctx!: CanvasRenderingContext2D;
  y = 0;
  constructor(private footer: string) { this.newPage(); }
  newPage() {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.textBaseline = "alphabetic";
    this.pages.push(c); this.ctx = x; this.y = M;
  }
  ensure(h: number) { if (this.y + h > H - M - 30) this.newPage(); }
  font(size: number, weight = 400, fam = FONT) { this.ctx.font = `${weight} ${size}px ${fam}`; }
  text(s: string, x: number, y: number, color = INK) { this.ctx.fillStyle = color; this.ctx.fillText(s, x, y); }
  /** 逐字量度換行（中文冇空格） */
  wrap(s: string, maxW: number): string[] {
    const lines: string[] = []; let cur = "";
    for (const ch of s) {
      if (this.ctx.measureText(cur + ch).width > maxW && cur) { lines.push(cur); cur = ch.trim() ? ch : ""; } else cur += ch;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  clip(s: string, maxW: number) {
    if (this.ctx.measureText(s).width <= maxW) return s;
    let t = s; while (t && this.ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
    return t + "…";
  }
  para(s: string, size = 22, color = INK, x = M, maxW = W - 2 * M, lh = 1.55) {
    this.font(size);
    for (const l of this.wrap(s, maxW)) { this.ensure(size * lh); this.y += size * lh; this.text(l, x, this.y - size * 0.35, color); }
  }
  section(title: string) {
    this.ensure(90); this.y += 34;
    this.font(26, 700); this.text(title, M, this.y + 26, NAVY);
    this.y += 40; this.ctx.fillStyle = NAVY; this.ctx.fillRect(M, this.y, 46, 4); this.y += 18;
  }
  pill(s: string, x: number, y: number, bg: string, fg: string, size = 18) {
    this.font(size, 700); const w = this.ctx.measureText(s).width + 20;
    this.ctx.fillStyle = bg; this.round(x, y - size - 4, w, size + 14, 14); this.ctx.fill(); this.text(s, x + 10, y, fg); return w;
  }
  round(x: number, y: number, w: number, h: number, r: number) {
    const c = this.ctx; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  finish() {
    this.pages.forEach((p, i) => {
      const c = p.getContext("2d")!; c.font = `400 16px ${FONT}`; c.fillStyle = MUTE;
      c.fillText(this.footer, M, H - 44); const pg = `${i + 1} / ${this.pages.length}`; c.fillText(pg, W - M - c.measureText(pg).width, H - 44);
    });
    return this.pages;
  }
}

export function loadMascot(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
}

export function drawReport(m: PlanModel, mascot?: HTMLImageElement | null): HTMLCanvasElement[] {
  const today = new Date();
  const d = new Doc(`魚路 Fishway · FishEnglish · ${today.getFullYear()}/${today.getMonth() + 1}/${today.getDate()} · 分數只作參考，唔代表取錄機會，最終以院校官網為準`);
  const c = d.ctx;
  // Header band
  const grad = c.createLinearGradient(M, M, W - M, M + 190); grad.addColorStop(0, "#1680B0"); grad.addColorStop(1, "#0E6188");
  c.fillStyle = grad; d.round(M, M, W - 2 * M, 190, 24); c.fill();
  c.fillStyle = "rgba(255,255,255,0.1)"; c.beginPath(); c.arc(W - M - 60, M + 30, 90, 0, Math.PI * 2); c.fill();
  if (mascot) { c.save(); c.beginPath(); c.arc(W - M - 110, M + 95, 66, 0, Math.PI * 2); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.beginPath(); c.arc(W - M - 110, M + 95, 61, 0, Math.PI * 2); c.clip(); c.drawImage(mascot, W - M - 171, M + 34, 122, 122); c.restore(); }
  d.font(18, 700); d.text("魚路 FISHWAY · FISHENGLISH 擇路手記 26/27", M + 36, M + 50, "#8FDDEA");
  d.font(44, 700, SERIF); d.text(`${m.name || "我"} 嘅升學計劃`, M + 36, M + 112, "#fff");
  d.font(20); d.text(`成績來源：${SRC[m.source]}　·　製作日期：${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`, M + 36, M + 156, "rgba(255,255,255,0.75)");
  d.y = M + 190;

  // Grades
  d.section("成績");
  d.para(m.gradesText, 22);
  d.ensure(120); d.y += 16;
  const tiles: [string, string, string, string][] = [
    ["預期 Best 5", String(m.best5), NAVY, "#fff"], [`Rainy Day（${m.rainyText}）`, String(m.rainy5), "#FDE8E1", "#A24527"],
    ["JUPAS 夠 Median", `${m.sunny}/${m.checks.length}`, "#EAF5FA", NAVY], ["E-APP 選擇", String(m.eapp.length), "#EAF5FA", NAVY],
  ];
  const tw = (W - 2 * M - 3 * 16) / 4;
  tiles.forEach(([k, v, bg, fg], i) => {
    const x = M + i * (tw + 16); c.fillStyle = bg; d.round(x, d.y, tw, 104, 16); c.fill();
    d.font(17); d.text(k, x + 18, d.y + 32, fg); d.font(40, 700); d.text(v, x + 18, d.y + 84, fg);
  });
  d.y += 104;

  // Pathways
  d.section("可以行嘅路（預期 → Rainy Day）");
  const colW = (W - 2 * M) / 2;
  m.paths.forEach((p, i) => {
    const col = i % 2, x = M + col * colW;
    if (col === 0) { d.ensure(44); d.y += 44; }
    d.font(21, 600); d.text(SHORT[p.key], x, d.y - 12);
    const r = m.rpaths[i];
    const dot = (cx: number, s: PathStatus) => { c.fillStyle = PCOL[s]; c.beginPath(); c.arc(cx, d.y - 19, 8, 0, Math.PI * 2); c.fill(); d.font(18); d.text(PLAB[s], cx + 14, d.y - 12, MUTE); };
    dot(x + 250, p.status); d.font(18); d.text("→", x + 340, d.y - 12, "#B9C2CA"); dot(x + 380, r.status);
  });

  // JUPAS
  d.section(`JUPAS 排位（${m.checks.length} 個 choice）`);
  if (!m.checks.length) d.para("未揀課程。", 21, MUTE);
  else {
    const cols = [M, M + 64, M + 640, M + 730, M + 820, M + 900];
    d.ensure(40); d.y += 34; d.font(16, 700);
    ["", "課程", "你嘅分", "Median", "LQ", "預期 / Rainy"].forEach((h, i) => d.text(h, cols[i], d.y, MUTE));
    d.y += 10; c.fillStyle = LINE; c.fillRect(M, d.y, W - 2 * M, 2);
    m.checks.forEach((x, i) => {
      d.ensure(76); d.y += 64;
      d.font(20, 700); d.text(bandLabel(i), cols[0], d.y - 22, ORANGE);
      d.font(20, 600); d.text(d.clip(x.c.p.z || x.c.p.t, 560), cols[1], d.y - 30);
      d.font(16); d.text(`${uniName(x.c.p)} · ${x.c.p.c}${x.c.p.k !== "exact" ? " · 估算" : ""}`, cols[1], d.y - 6, MUTE);
      d.font(21, 700); d.text(fmt(x.c.score), cols[2], d.y - 18, NAVY);
      d.font(20); d.text(fmt(x.c.p.m), cols[3], d.y - 18); d.text(fmt(x.c.p.l), cols[4], d.y - 18);
      const [b1, f1] = VCOL[x.c.verdict], [b2, f2] = VCOL[x.r.verdict];
      const w1 = d.pill(VERDICT_LABEL[x.c.verdict].replace(/^\S+\s/, ""), cols[5], d.y - 16, b1, f1, 15);
      d.pill(x.r.verdict === "sunny" ? "☔✓" : x.r.verdict === "edge" ? "☔△" : x.r.verdict === "nodata" ? "☔–" : "☔✕", cols[5] + w1 + 8, d.y - 16, b2, f2, 15);
      c.fillStyle = LINE; c.fillRect(M, d.y + 4, W - 2 * M, 1);
    });
  }

  // E-APP
  d.section("E-APP 選擇");
  if (!m.eapp.length) d.para("未有 E-APP 選擇。", 21, MUTE);
  m.eapp.forEach((e) => {
    d.ensure(62); d.y += 58; const s = STATUS.find((x) => x.v === e.status)!;
    d.font(20, 600); d.text(d.clip(e.title, 820), M, d.y - 26);
    d.font(16); d.text(d.clip(e.inst + (e.sssdp ? " · SSSDP 資助" : ""), 820), M, d.y - 4, MUTE);
    d.pill(s.label, W - M - 150, d.y - 14, "#DCEEF6", NAVY, 17);
  });

  // Next steps
  d.section("下一步");
  m.actions.slice(0, 4).forEach((a, i) => { d.para(`${i + 1}.  ${a.t}`, 21, INK); });

  // Deadlines
  d.section("就快到嘅死線");
  m.deadlines.forEach((x) => { d.para(`${fmtDate(x.date)}（${x.days} 日後）  ${x.label}`, 20, INK); });

  d.section("俾家長");
  d.para("分數只作參考，唔係取錄保證。副學位、SSSDP、內地、台灣都係正式嘅升學路——最重要係課程啱唔啱佢、佢自己想唔想讀。支持係話俾仔女知「無論考成點，我都陪你搵出路」。", 20, "#1E4A5F");
  return d.finish();
}
