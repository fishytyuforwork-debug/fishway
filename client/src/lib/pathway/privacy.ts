import { inClaudeArtifact } from "./pdf";

/** 私隱政策連結：喺 Claude 預覽入面冇 /privacy 呢個頁，就開返正式網站 */
export const privacyHref = () => (inClaudeArtifact() ? "https://fishway-rho.vercel.app/privacy" : "/privacy");
