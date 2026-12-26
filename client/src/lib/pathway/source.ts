import type { Programme } from "./engine";

/** JUPAS 官網每個課程都有自己一頁：https://www.jupas.edu.hk/en/programme/<院校>/<Code>/ */
const JUPAS_SLUG: Record<string, string> = {
  HKU: "hku", CUHK: "cuhk", HKUST: "hkust", PolyU: "polyu", CityU: "cityuhk",
  HKBU: "hkbu", LingU: "lingnanu", EdUHK: "eduhk", HKMU: "hkmu", SSSDP: "sssdp",
};

export function officialUrl(p: Pick<Programme, "u" | "c">): string | null {
  const slug = JUPAS_SLUG[p.u];
  return slug ? `https://www.jupas.edu.hk/en/programme/${slug}/${p.c}/` : null;
}

export type SourceInfo = {
  /** 分數嚟自邊一年、點樣得出 */
  scores: string;
  /** 計分方法係咪完全按大學公布 */
  formula: string;
  /** 估算 */
  estimated: boolean;
};

export function sourceInfo(p: Programme): SourceInfo {
  const scores = p.m == null
    ? "未有往年收生分數（新課程或大學未公布）"
    : p.k === "profile"
      ? `${p.y} 年收生：大學只公布成績分佈，LQ／Median 係推算`
      : `${p.y} 年收生分數（請向院校核實來源及計算方法）`;
  const formula = p.k === "exact" ? "計分方法請核對院校最新公布" : p.k === "est" ? "計分方法部分係估算，大學未完全公開" : "計分方法請核對院校公布，分數由成績分佈推算";
  return { scores, formula, estimated: p.k !== "exact" };
}
