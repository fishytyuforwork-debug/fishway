/** 登記 service worker，等魚路冇網都開到（只快取網站檔案，唔會傳資料出去） */
export function registerOffline() {
  if (!import.meta.env.PROD || typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  // 喺 Claude 或者其他網頁嘅 iframe 入面唔好裝
  if (window.top !== window || location.protocol !== "https:") return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
