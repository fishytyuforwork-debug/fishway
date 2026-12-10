import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { inClaudeArtifact } from "@/lib/pathway/pdf";
import { Mascot } from "./ui";

const KEY = "fishway-install-hint-v1";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const isIOS = () => typeof navigator !== "undefined"
  && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
const isStandalone = () => typeof window !== "undefined"
  && (window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
const isMobile = () => typeof navigator !== "undefined" && /Mobi|Android|iPhone|iPad|iPod/.test(navigator.userAgent);

/** 提學生／家長將魚路加落主畫面（iPhone：分享 → 加入主畫面；Android：直接安裝） */
export default function InstallHint({ force, onClose }: { force?: boolean; onClose?: () => void }) {
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } });
  const [bip, setBip] = useState<BIPEvent | null>(null);

  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setBip(e as BIPEvent); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  if (inClaudeArtifact() || isStandalone()) return null;
  if (!force && (hidden || !isMobile())) return null;

  const close = () => { try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } setHidden(true); onClose?.(); };
  const ios = isIOS();

  return (
    <div className="relative mb-4 flex items-start gap-3 rounded-2xl border border-[#1680B0]/20 bg-white p-4 shadow-sm print:hidden">
      <Mascot size={40} />
      <div className="min-w-0 flex-1 text-[13px] leading-6 text-[#1E4A5F]">
        <p className="font-bold text-[#0E6188]">📱 將魚路加落主畫面</p>
        <p>好似 App 咁，一撳就開，唔使再搵網址。</p>
        {ios ? (
          <ol className="mt-1 list-decimal pl-5">
            <li>用 <b>Safari</b> 開呢版，撳底部嘅 <b>分享</b> 掣（⬆️ 方格向上箭咀）</li>
            <li>向下碌，揀 <b>「加入主畫面」</b></li>
            <li>右上角撳 <b>「新增」</b></li>
          </ol>
        ) : bip ? (
          <button type="button" onClick={async () => { await bip.prompt(); setBip(null); close(); }}
            className="mt-2 rounded-xl bg-[#1680B0] px-4 py-2 text-sm font-bold text-white">加到主畫面</button>
        ) : (
          <p className="mt-1">喺瀏覽器選單（⋮）揀 <b>「加到主畫面」</b>或<b>「安裝應用程式」</b>。</p>
        )}
        <p className="mt-1.5 text-[12px] text-[#6B7C88]">
          {ios ? "小貼士：iPhone 會將主畫面個魚路當新 App，已入嘅資料唔會自動搬過去。" : "小貼士：主畫面個魚路有機會由頭開始。"}
          想帶埋而家嘅成績同選科：先喺呢度撳儀表板嘅「分享連結」複製，再喺主畫面個魚路，儀表板最底「收到分享連結？」貼上，揀「用呢份做我自己嘅計劃」。
        </p>
      </div>
      <button type="button" onClick={close} aria-label="唔再提我" className="rounded-lg p-1 text-[#8A989D] hover:text-[#0E6188]"><X className="size-4" /></button>
    </div>
  );
}
