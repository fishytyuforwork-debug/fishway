/** 自述計劃（Personal Statement）嘅資料類型；同 PSPlanner 畫面分開，等 App 唔使一開就載入自述內容 */
export type PSExp = { id: string; title: string; q: [boolean, boolean, boolean] };
export type PSPlan = {
  target?: string; traits: string[]; proofs: Record<string, string>; exps: PSExp[]; main?: string;
  story: { like?: string; situation?: string; action?: string; result?: string; change?: string; future?: string };
  opening?: string; openText?: string; ending?: string; draft?: string; checks: string[];
};
export const EMPTY_PS: PSPlan = { traits: [], proofs: {}, exps: [], story: {}, checks: [] };
