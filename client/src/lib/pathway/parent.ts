import { uniName } from "./subjects";
import { best5Raw, checkProgramme, PROGRAMME_MAP, VERDICT_LABEL, type Student, type Verdict } from "./engine";
import type { SharePlan } from "./share";

/** 家長摘要：只由分享連結入面嘅計劃計出，唔儲存、唔上載任何嘢。分數只作參考。 */
export type ParentChoice = { pos: string; code: string; title: string; uni: string; verdict: Verdict; label: string };
export type ParentSummary = {
  name: string; best5: number | null; total: number; bandA: ParentChoice[]; sunnyInA: number;
  eapp: { total: number; offers: number; deposits: number };
  notes: string[];
};

const BAND_POS = (i: number) => (i < 3 ? `A${i + 1}` : i < 6 ? `B${i - 2}` : i < 10 ? `C${i - 5}` : i < 15 ? `D${i - 9}` : `E${i - 14}`);

export function studentOf(p: SharePlan): Student {
  return { grades: p.g, csd: p.c, drops: p.d, ol: p.ol, apl: p.ap, retake: p.y === "repeat" };
}

export function parentSummary(p: SharePlan): ParentSummary {
  const st = studentOf(p);
  const gradeCount = Object.keys(p.g ?? {}).length;
  const bandA: ParentChoice[] = [];
  p.l.slice(0, 3).forEach((code, i) => {
    const prog = PROGRAMME_MAP.get(code);
    if (!prog) return;
    const c = checkProgramme(prog, st);
    bandA.push({ pos: BAND_POS(i), code, title: prog.z || prog.t, uni: uniName(prog), verdict: c.verdict, label: VERDICT_LABEL[c.verdict] });
  });
  const sunnyInA = bandA.filter((x) => x.verdict === "sunny").length;
  const eapp = p.e ?? [];
  const notes: string[] = [];
  if (!p.l.length) notes.push("JUPAS 仲未排 choice。");
  else if (bandA.length && sunnyInA === 0) notes.push("Band A 入面暫時未有一個夠往年 Median 嘅課程，值得同老師傾傾，加返一個比較穩陣嘅保底。");
  else if (bandA.length && bandA[2] && bandA[2].verdict !== "sunny") notes.push("A3 最好係夠 Median、而且就算派到都甘心讀嘅保底。");
  if (!eapp.length) notes.push("E-APP 仲未有紀錄。副學位係一條可以早啲部署嘅後備路，放榜前後好多課程會好快滿位。");
  if (p.y === "F4") notes.push("仲係中四，可以先了解，唔使急。");
  return {
    name: p.n, best5: gradeCount >= 5 ? best5Raw(p.g) : null, total: p.l.length, bandA, sunnyInA,
    eapp: { total: eapp.length, offers: eapp.filter((e) => e.st === "offer").length, deposits: eapp.filter((e) => e.st === "deposit").length },
    notes,
  };
}

/** 家長摘要連結：同分享連結一樣，只係加 &view=parent */
export const PARENT_FLAG = "view=parent";
export const parentUrl = (shareUrl: string) => `${shareUrl}&${PARENT_FLAG}`;
export const isParentLink = (hash: string) => /(^|[#&])view=parent(&|$)/.test(hash);
