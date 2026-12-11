import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

/** 冇網嗰陣喺底部提一句：App 照用得，資料照樣喺部機 */
export default function OfflineNote() {
  const [off, setOff] = useState(() => typeof navigator !== "undefined" && navigator.onLine === false);
  useEffect(() => {
    const on = () => setOff(false), offF = () => setOff(true);
    window.addEventListener("online", on); window.addEventListener("offline", offF);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", offF); };
  }, []);
  if (!off) return null;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-3 bottom-[88px] z-[70] mx-auto flex max-w-md items-center justify-center gap-2 rounded-full bg-[#0A2C3A] px-4 py-2 text-center text-[12px] font-bold leading-5 text-white shadow-lg md:bottom-5">
      <WifiOff className="size-3.5 shrink-0" />
      冇網都照用得，資料照樣喺你部機
    </div>
  );
}
