import A from "@/data/admissions_2027.json";

export type Deadline = { date: Date; label: string; tag: "JUPAS" | "E-APP" | "DSE" };

const J = A.jupas, E = A.eapp;
const at = (iso: string) => new Date(iso.length === 10 ? `${iso}T23:59:00+08:00` : iso);
const pre = J.programme_choices.pre_results_update_period;
const post = J.programme_choices.post_results_modification_period;
const kd = Object.fromEntries(J.key_dates.map((k) => [k.id, k] as const)) as Record<string, { date?: string; deadline?: string; end?: string }>;
const oea = J.optional_information_deadlines.find((x) => x.item.startsWith("Other Experiences"))!;

export const DEADLINES: Deadline[] = ([
  { date: at(J.application_periods[1].end), label: "JUPAS 逾期報名截止（HK$1,000）", tag: "JUPAS" },
  { date: at(oea.deadline), label: "JUPAS OEA 截止", tag: "JUPAS" },
  { date: at(E.application_rounds[0].end), label: "E-APP 首輪截止", tag: "E-APP" },
  { date: at(pre.end), label: "JUPAS SLP 截止＋放榜前最後改 choice", tag: "JUPAS" },
  { date: at(kd.confirm_hkdse_years.deadline!), label: "JUPAS 確認 DSE 考試年份", tag: "JUPAS" },
  { date: at(E.application_rounds[1].end), label: "E-APP 次輪截止", tag: "E-APP" },
  { date: at(kd.hkdse_results.date!), label: "DSE 放榜", tag: "DSE" },
  { date: at(post.end), label: "JUPAS 免費改選完結（最多換 5 個）", tag: "JUPAS" },
  { date: at(kd.main_round_acceptance.deadline!), label: "JUPAS 交留位費 HK$5,000", tag: "JUPAS" },
] as Deadline[]).sort((a, b) => +a.date - +b.date);

export function upcoming(n = 3, now = new Date()) {
  return DEADLINES.filter((d) => +d.date >= +now).slice(0, n).map((d) => ({ ...d, days: Math.ceil((+d.date - +now) / 86400000) }));
}
export const fmtDate = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`;
export const EAPP_MAIN_END = at(E.application_rounds[0].end);
export const EAPP_INSTITUTIONS = E.participating_institutions;
