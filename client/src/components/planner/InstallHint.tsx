import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { inClaudeArtifact } from "@/lib/pathway/pdf";
import { Mascot } from "./ui";

const KEY = "fishway-install-hint-v2"; // "never" 或者「遲啲先」到期時間（ms）
const SNOOZE_DAYS = 3;

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export const isIOS = () => typeof navigator !== "undefined"
  && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
export const isStandalone = () => typeof window !== "undefined"
  && (window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
const isMobile = () => typeof navigator !== "undefined" && /Mobi|Android|iPhone|iPad|iPod/.test(navigator.userAgent);

/** 第一次喺手機開連結（未加主畫面）就應該彈出 */
export function shouldAutoShowInstall(): boolean {
  if (inClaudeArtifact() || isStandalone() || !isMobile()) return false;
  try {
    const v = localStorage.getItem(KEY);
    if (v === "never") return false;
    if (v && Date.now() < Number(v)) return false;
  } catch { /* 冇 storage 照彈 */ }
  return true;
}
export const canInstallHere = () => !inClaudeArtifact() && !isStandalone();

/**
 * 提學生／家長將魚路加落主畫面：手機底部彈出嘅 sheet。
 * registered：已經入咗資料嘅話，提佢點樣帶資料過去（iPhone 主畫面 App 唔同 Safari 共用資料）。
 */
export default function InstallHint({ open, onClose, registered }: { open: boolean; onClose: () => void; registered: boolean }) {
  const [bip, setBip] = useState<BIPEvent | null>(null);
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setBip(e as BIPEvent); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);
  if (!open || !canInstallHere()) return null;

  const save = (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* ignore */ } onClose(); };
  const later = () => save(String(Date.now() + SNOOZE_DAYS * 86400000));
  const never = () => save("never");
  const ios = isIOS();

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#0A2C3A]/45 sm:items-center print:hidden" role="dialog" aria-modal="true" aria-label="加到主畫面" onClick={later}>
      <div className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#D7E2E9] sm:hidden" />
        <div className="flex items-start gap-3">
          <Mascot size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-[19px] font-black leading-tight tracking-tight text-[#0F2D3B]">先將魚路加落主畫面</p>
            <p className="mt-1 text-[14px] leading-6 text-[#4E6674]">好似 App 咁一撳就開，唔使再搵連結。</p>
          </div>
          <button type="button" onClick={later} aria-label="關閉" className="rounded-lg p-1 text-[#8A989D]"><X className="size-5" /></button>
        </div>

        {ios ? (
          <ol className="mt-4 space-y-2.5">
            {[
              <>用 <b>Safari</b> 開呢個連結（喺 IG／WhatsApp 入面開嘅，先撳右上角揀「用 Safari 開啟」）</>,
              <>撳底部嘅 <b>分享</b> 掣（⬆️ 方格向上箭咀）</>,
              <>向下碌，揀 <b>「加入主畫面」</b>，再撳 <b>「新增」</b></>,
            ].map((t, i) => (
              <li key={i} className="flex gap-3 text-[14px] leading-6 text-[#1E4A5F]"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#0E6188] text-[12px] font-black text-white">{i + 1}</span><span>{t}</span></li>
            ))}
          </ol>
        ) : bip ? (
          <button type="button" onClick={async () => { await bip.prompt(); setBip(null); never(); }} className="mt-4 w-full rounded-full bg-[#0E6188] py-3 text-[15px] font-bold text-white">加到主畫面</button>
        ) : (
          <p className="mt-4 text-[14px] leading-6 text-[#1E4A5F]">撳瀏覽器右上角選單（⋮），揀 <b>「加到主畫面」</b> 或者 <b>「安裝應用程式」</b>。</p>
        )}

        <div className="mt-4 rounded-2xl bg-[#F5F9FC] p-3 text-[13px] leading-6 text-[#1E4A5F]">
          {registered
            ? <>💡 {ios ? "iPhone 會將主畫面個魚路當新 App，已入嘅資料唔會自動搬過去。" : "主畫面個魚路有機會由頭開始。"}想帶埋資料：喺儀表板撳「分享連結」複製，再喺主畫面個魚路嘅儀表板最底「收到分享連結？」貼上，揀「用呢份做我自己嘅計劃」。</>
            : <>💡 建議<b>而家先加</b>，之後喺主畫面個魚路先開始填資料，咁你嘅成績同選科就會一直留喺嗰度。</>}
        </div>

        <div className="mt-4 flex gap-2">
          <button type="button" onClick={later} className="flex-1 rounded-full bg-[#0E6188] py-3 text-[15px] font-bold text-white">{ios ? "知道，等我加" : "遲啲先"}</button>
          <button type="button" onClick={never} className="rounded-full border border-[#D7E2E9] px-4 py-3 text-[14px] font-bold text-[#4E6674]">唔再提我</button>
        </div>
      </div>
    </div>
  );
}
