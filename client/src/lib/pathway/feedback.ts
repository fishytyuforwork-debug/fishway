/** 意見回饋：只係打開 Instagram／WhatsApp 對話，預填文字。魚路本身唔收任何嘢。 */
export const FEEDBACK = {
  igUser: "fishsirenglish",
  /** WhatsApp 號碼（國碼＋號碼，例如 85212345678）。未填就唔顯示 WhatsApp 掣。 */
  waNumber: "85298835215",
};

export const TOPICS = [
  { v: "data", label: "分數／資料唔啱" },
  { v: "bug", label: "用唔到／有 bug" },
  { v: "idea", label: "我有建議" },
  { v: "other", label: "其他" },
] as const;
export type Topic = (typeof TOPICS)[number]["v"];

/** 預填訊息：淨係包頁面名同資料更新日，唔包你嘅成績或者名 */
export function feedbackText(topic: Topic, page: string, dataUpdated: string): string {
  const t = TOPICS.find((x) => x.v === topic)?.label ?? "其他";
  return `【魚路 Fishway 意見】\n類型：${t}\n喺邊頁：${page}\n資料更新日：${dataUpdated}\n我想講：`;
}
export const waUrl = (num: string, text: string) => `https://wa.me/${num.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
export const igUrl = () => `https://ig.me/m/${FEEDBACK.igUser}`;
