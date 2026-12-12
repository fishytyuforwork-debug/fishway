import A from "@/data/admissions.json";

/** 「放榜前一星期」清單：改編自 Fish《DSE 放榜急救包》。全部係準備提示，唔係官方要求。
 *  金額同日子盡量由 admissions.json 計；覆核費係 2026 年嘅參考數字。 */
export type WeekGroup = "week" | "days3" | "night" | "bag";
export type WeekCheck = { id: string; group: WeekGroup; text: string };

export const WEEK_GROUPS: { key: WeekGroup; label: string }[] = [
  { key: "week", label: "放榜前 7 日" },
  { key: "days3", label: "放榜前 3 日" },
  { key: "night", label: "放榜前一晚" },
  { key: "bag", label: "放榜當日要帶" },
];

const fee = A.jupas.fees.acceptance_fee_hkd.toLocaleString();
const mod = A.jupas.programme_choices.post_results_modification_period;

export const WEEK_CHECKS: WeekCheck[] = [
  { id: "wk-login", group: "week", text: "試登入一次 JUPAS 同 E-APP，登入資料預先存好。建議用 iPad 或電腦，唔好淨係靠手機。" },
  { id: "wk-slot", group: "week", text: `睇清楚 JUPAS 通知你嘅改選安排（免費改選期 ${mod.start.slice(5, 10).replace("-", "/")} 至 ${mod.end.slice(5, 10).replace("-", "/")}），唔好等放榜當日先搵。` },
  { id: "wk-plan", group: "week", text: "寫低「最好」同「最差」情況計劃：最好嘅話 A1–A3 要唔要改；最差嘅話 Plan B 係咩、第一個搵邊個、俾自己幾多時間先決定。" },
  { id: "wk-planb", group: "week", text: "預先睇定副學位、高級文憑：HKCC、HKU SPACE、CIE、LiPACE 等，放榜後熱門課程好多已經滿位或者要排候補。" },
  { id: "wk-talk", group: "week", text: "同屋企人講定放榜當日點樣互相支持。家長唔使急住講道理，陪住佢已經好有用。" },
  { id: "wk-docs", group: "days3", text: "預備齊文件影印：身份證、證件相數張、校內成績表（中四至中六）、SLP、OLE 證明。" },
  { id: "wk-money", group: "days3", text: `預備現金同流動資金：留位費 HK$${fee}（副學位通常都係呢個水平）、搭車／叫車約 HK$500、覆核費（2026 年每科 HK$180 至 HK$1,416 不等）。` },
  { id: "wk-interview", group: "days3", text: "有面試嘅課程（醫科、護理、社工、法律等）：重溫 SLP 同個人陳述，練習中英文自我介紹。放榜後電話同 email 都要開住。" },
  { id: "wk-dress", group: "days3", text: "揀好 Smart Casual 或校服，避免牛仔褲、短褲、拖鞋，準備好即場「叩門」面試。" },
  { id: "wk-info", group: "days3", text: "出發叩門前，先確認心儀院校當日有冇設即場收表或面試。唔係個個院校都有。" },
  { id: "wk-charge", group: "night", text: "手機、iPad、流動電源叉滿電，帶定充電線。屋企人電話會打爆。" },
  { id: "wk-calc", group: "night", text: "喺魚路「三大選擇」睇定 Plan A／B／C，用預估成績預演一次，到時入真成績就知點做。" },
  { id: "wk-sleep", group: "night", text: "盡量早啲瞓。瞓唔着都冇問題，放榜唔係考試。" },
  { id: "bag-id", group: "bag", text: "身份證、DSE 成績通知書（當日學校派）、證件相" },
  { id: "bag-note", group: "bag", text: "筆同便條紙／Notebook：記低分數、老師講嘅嘢，仲有面試電話嘅日期、時間、地點同要帶嘅嘢" },
  { id: "bag-misc", group: "bag", text: "水樽、少少小食、紙巾（開心喊定唔開心喊都用得着），同一件風褸" },
];

/** 距離放榜仲有幾多日；0 = 今日；負數 = 已過 */
export function daysToResults(now: Date, resultsDay: Date) {
  const a = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const b = new Date(resultsDay.getFullYear(), resultsDay.getMonth(), resultsDay.getDate()).getTime();
  return Math.round((b - a) / 86400000);
}
/** 目前應該著重邊組：7 日前以外當 week；之後按日子 */
export function activeGroup(days: number): WeekGroup {
  if (days <= 0) return "bag";
  if (days <= 1) return "night";
  if (days <= 3) return "days3";
  return "week";
}
