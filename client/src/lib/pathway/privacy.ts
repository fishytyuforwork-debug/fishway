import { inClaudeArtifact } from "./pdf";

/** 私隱政策連結：喺 Claude 預覽入面冇 /privacy 呢個頁，就開返正式網站 */
export const privacyHref = () => (inClaudeArtifact() ? "https://fishway-rho.vercel.app/privacy" : "/privacy");

/** 升學指南連結（同樣喺 Claude 預覽開正式網站） */
export const guideHref = () => (inClaudeArtifact() ? "https://fishway-rho.vercel.app/guide" : "/guide");
