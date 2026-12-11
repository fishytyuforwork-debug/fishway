import { applyScenario, rainyDesc, best5Raw, checkProgramme, fmt, pathways, PROGRAMME_MAP, type ProgrammeCheck, type PathResult, type Student } from "@/lib/pathway/engine";
import { SUBJECT_LABEL, type SubjectKey } from "@/lib/pathway/subjects";
import { upcoming } from "@/lib/pathway/dates";
import { bandChecks } from "./BandPlanner";
import { eappChecks, type EAppChoice } from "@/lib/pathway/eapp";

export const SRC: Record<string, string> = { mock: "Mock", school: "校內試", f5: "中五成績", dse: "DSE 真實成績" };
export const SHORT: Record<string, string> = { ugc: "資助學士", sssdp: "SSSDP／自資學士", subdeg: "副學士／HD", dfs: "基礎文憑", mainland: "內地", taiwan: "台灣", overseas: "海外" };

export type PlanModel = {
  name: string; source: string; gradesText: string; best5: number; rainy5: number; rainyText: string;
  paths: PathResult[]; rpaths: PathResult[]; checks: { c: ProgrammeCheck; r: ProgrammeCheck }[];
  sunny: number; actions: { t: string; go: string }[]; eapp: EAppChoice[]; deadlines: ReturnType<typeof upcoming>;
};

export function buildModel(st: Student, name: string, source: string, list: string[], happy: string[], eapp: EAppChoice[]): PlanModel {
  const rainy = applyScenario(st, "rainy");
  const checks = list.map((c) => PROGRAMME_MAP.get(c)).filter(Boolean).map((p) => ({ c: checkProgramme(p!, st), r: checkProgramme(p!, rainy) }));
  const rainySafe = checks.filter((x) => x.r.verdict === "sunny" || x.r.verdict === "edge").length;
  const bc = bandChecks(st, list, happy).checks;
  const ec = eappChecks(st, eapp);
  const actions: { t: string; go: string }[] = [];
  if (!list.length) actions.push({ t: "揀幾個 Dream Programme，睇清楚差幾多分", go: "jupas" });
  if (list.length && rainySafe === 0) actions.push({ t: "Rainy Day 下冇一個 JUPAS 課程夠 LQ：而家就報一兩個 E-APP 課程做 Shield", go: "eapp" });
  if (!eapp.length && list.length) actions.push({ t: "加一兩個 E-APP 副學位／SSSDP 課程做後備", go: "eapp" });
  const up = checks.map((x) => x.c.upgrade).find(Boolean);
  if (up) actions.push({ t: `主攻 ${SUBJECT_LABEL[up.s]}：升一級對你嘅 choice 最有幫助（+${fmt(up.gain)} 分）`, go: "grades" });
  const badBand = bc.find((x) => !x.ok); if (list.length && badBand) actions.push({ t: badBand.text, go: "jupas" });
  const badE = ec.find((x) => !x.ok); if (eapp.length && badE) actions.push({ t: badE.text, go: "eapp" });
  actions.push({ t: "同老師／屋企人傾一次，唔使一個人決定晒", go: "guide" });
  return {
    name, source,
    gradesText: (Object.keys(st.grades) as SubjectKey[]).map((s) => `${SUBJECT_LABEL[s]} ${st.grades[s]}`).join("、") + `、公民 ${st.csd ? "達標" : "未達標"}`,
    best5: best5Raw(st.grades), rainy5: best5Raw(rainy.grades), rainyText: rainyDesc(st),
    paths: pathways(st), rpaths: pathways(rainy), checks,
    sunny: checks.filter((x) => x.c.verdict === "sunny").length,
    actions, eapp, deadlines: upcoming(4),
  };
}
