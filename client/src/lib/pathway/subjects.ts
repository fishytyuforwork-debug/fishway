// 科目代號 ↔ 顯示名稱（中英對照）
export type SubjectKey =
  | "CHI" | "ENG" | "MATH" | "M1M2" | "PHY" | "CHEM" | "BIO" | "CSCI" | "ISCI"
  | "ECON" | "BAFS" | "ICT" | "GEOG" | "HIST" | "CHIST" | "CLIT" | "ELIT" | "VA"
  | "MUS" | "PE" | "DAT" | "THS" | "TL" | "HMSC" | "ERS" | "OL";

export const SUBJECT_LABEL: Record<SubjectKey, string> = {
  CHI: "中文", ENG: "英文", MATH: "數學", M1M2: "M1/M2",
  PHY: "物理", CHEM: "化學", BIO: "生物", CSCI: "組合科學", ISCI: "綜合科學",
  ECON: "經濟", BAFS: "BAFS", ICT: "ICT", GEOG: "地理", HIST: "歷史", CHIST: "中史",
  CLIT: "中國文學", ELIT: "英國文學", VA: "視藝", MUS: "音樂", PE: "體育",
  DAT: "設計與應用科技", THS: "旅遊與款待", TL: "科技與生活", HMSC: "健康管理與社會關懷", ERS: "倫理與宗教", OL: "其他語言",
};

export const ELECTIVE_OPTIONS: SubjectKey[] = [
  "PHY", "CHEM", "BIO", "ECON", "BAFS", "ICT", "GEOG", "HIST", "CHIST", "CLIT", "ELIT",
  "VA", "MUS", "PE", "DAT", "THS", "TL", "HMSC", "ERS", "CSCI", "ISCI",
];

export const LEVELS = ["5**", "5*", "5", "4", "3", "2", "1", "U"] as const;
export type Level = (typeof LEVELS)[number];

export const UNI_LABEL: Record<string, string> = {
  HKU: "港大 HKU", CUHK: "中大 CUHK", HKUST: "科大 HKUST", PolyU: "理大 PolyU", CityU: "城大 CityU",
  HKBU: "浸大 HKBU", LingU: "嶺大 LingU", EdUHK: "教大 EdUHK", HKMU: "都大 HKMU", SSSDP: "SSSDP",
};
export const UNI_ORDER = ["HKU", "CUHK", "HKUST", "PolyU", "CityU", "HKBU", "LingU", "EdUHK", "HKMU", "SSSDP"];
export const PROVIDER_LABEL: Record<string, string> = {
  HKMU: "都大", "VTC-THEi": "THEi", TWC: "東華學院", SFU: "聖方濟各", HSUHK: "恒大", HKSYU: "樹仁", UOWCHK: "UOW College", HKCHC: "珠海學院",
};
/** 卡片上顯示嘅院校名（SSSDP 課程顯示開辦院校） */
export const uniName = (p: { u: string; pv?: string }) => (p.u === "SSSDP" ? `SSSDP · ${PROVIDER_LABEL[p.pv ?? ""] ?? p.pv ?? ""}` : UNI_LABEL[p.u] ?? p.u);

/** 範疇（同《擇路手記》Step 1 Dream Industry 一致） */
export const FIELD_LABEL: Record<string, string> = {
  health: "醫療衛生", eng: "工程科技", biz: "商業金融", law: "法律", edu: "教育", creative: "創意設計",
  social: "社會服務", it: "IT／資訊科技", media: "傳媒／傳播", science: "科學研究", tourism: "酒店旅遊", lang: "語言人文", sport: "運動",
};
