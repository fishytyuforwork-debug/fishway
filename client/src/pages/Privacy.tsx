import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { FishwayMark } from "@/components/planner/Logo";
import { PageTitle } from "@/components/planner/ui";

/** 私隱政策＋免責聲明（/privacy） */
const UPDATED = "2026 年 12 月 12 日";

function Sec({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-[#E3EAEF] py-6">
      <h2 className="text-[19px] font-black text-[#0F2D3B]"><span className="mr-2 text-[#1680B0]">{String(n).padStart(2, "0")}</span>{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-7 text-[#3F5566]">{children}</div>
    </section>
  );
}

export default function Privacy() {
  return (
    <div className="min-h-screen bg-[#F3F9FC] text-[#0F2D3B]">
      <header className="sticky top-0 z-30 border-b border-[#E3EAEF] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[760px] items-center justify-between px-4 py-3">
          <a href="/" className="flex items-center gap-2 text-[17px] font-black text-[#0E6188]"><FishwayMark size={32} id="fw-privacy" />魚路 Fishway</a>
          <a href="/" className="inline-flex items-center gap-1 rounded-full border border-[#D7E2E9] px-3 py-1.5 text-[13px] font-bold text-[#0E6188]"><ArrowLeft className="size-4" />返回魚路</a>
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 pb-20 pt-8">
        <PageTitle crumb="魚路 › 私隱政策" title="私隱政策" sub={`最後更新：${UPDATED}`} />

        <div className="rounded-2xl border border-[#E3EAEF] border-t-[3px] border-t-[#0E6188] bg-white p-5">
          <p className="text-[17px] font-black leading-8 text-[#0F2D3B]">一句講晒：你嘅資料只會儲喺你自己部機。Fish Sir 唔會收、唔會睇、唔會賣，乜都唔攞。</p>
          <p className="mt-2 text-[14px] leading-7 text-[#3F5566]">魚路冇帳戶、冇登入、冇伺服器資料庫，亦冇任何追蹤、廣告或者分析工具。</p>
        </div>

        <Sec n={1} title="你入嘅資料去咗邊？">
          <p>你喺魚路入嘅嘢，例如名、年級、學校、成績、JUPAS／E-APP 選擇、面試日子、自述草稿，<b className="text-[#0F2D3B]">全部只會儲喺你部機嘅瀏覽器入面</b>（localStorage）。</p>
          <p>呢啲資料唔會上載去任何伺服器，Fish Sir 同 FishEnglish 都睇唔到、攞唔到。所有計分、判斷都係喺你部機度即時計。</p>
        </Sec>

        <Sec n={2} title="點樣刪除？會唔會唔見咗？">
          <p>想刪晒：喺魚路撳「重新開始」（電腦版喺頂部 ↺ 掣，手機喺「更多」入面），或者喺瀏覽器設定清除呢個網站嘅資料。</p>
          <p>因為資料只喺你部機，<b className="text-[#0F2D3B]">換手機、換瀏覽器、清除瀏覽器資料，資料都會冇咗</b>，我哋亦冇辦法幫你搵返。想留底，可以用儀表板嘅「分享連結」或者「下載 PDF」自己備份。</p>
        </Sec>

        <Sec n={3} title="分享連結、PDF、日曆檔">
          <p><b className="text-[#0F2D3B]">分享連結</b>：你嘅計劃係寫喺條連結入面（「#」後面嗰段），呢段唔會傳去我哋嘅伺服器。不過你將條連結傳俾邊個，邊個就睇到入面嘅成績同選擇，傳之前諗清楚。</p>
          <p><b className="text-[#0F2D3B]">家長摘要連結</b>：同分享連結一樣，計劃寫喺「#」後面，唔會傳去我哋嘅伺服器。收到嘅人打開條連結，喺自己部機計出摘要，唔會儲落去。</p>
          <p><b className="text-[#0F2D3B]">成績組合</b>：你儲嘅幾組成績（例如 Mock、放榜預測）都只儲喺你部機嘅瀏覽器。</p>
          <p><b className="text-[#0F2D3B]">畀意見</b>：撳掣只會預填一段文字（類型、頁面名、資料更新日，唔包你嘅成績或者名），再由你自己決定去 Instagram 或 WhatsApp send 俾 Fish Sir。魚路自己唔會傳送任何嘢。你一撳開 Instagram 或 WhatsApp，就受佢哋嘅私隱政策約束。</p>
          <p><b className="text-[#0F2D3B]">下載 PDF、加入日曆</b>：檔案喺你部機度整，直接儲落你部機。</p>
          <p><b className="text-[#0F2D3B]">冇網都用得</b>：魚路會將網站本身嘅檔案（版面、程式、圖、字型）儲喺你部機嘅瀏覽器快取，等你冇網都開到。呢個快取只係網站檔案，唔包你入嘅資料，亦唔會傳任何嘢出去；清除瀏覽器資料就會刪走。</p>
          <p><b className="text-[#0F2D3B]">匯入 JUPAS PDF</b>：個 PDF 喺你部機度讀，唔會上載。第一次用嘅時候，瀏覽器會由 cdnjs（Cloudflare）下載一個開源 PDF 閱讀工具。</p>
        </Sec>

        <Sec n={4} title="網站本身用嘅服務">
          <p>魚路放喺 Vercel，字型由 Google Fonts 提供。好似所有網站一樣，佢哋會收到送網頁俾你所需嘅基本技術資料（例如 IP 位址、瀏覽器類型），用嚟運作同保安。佢哋收唔到你喺魚路入嘅成績同選擇。詳情可以睇 Vercel 同 Google 嘅私隱政策。</p>
        </Sec>

        <Sec n={5} title="只作參考，請小心考慮">
          <p>魚路嘅分數、判斷（較有把握、較為進取、風險較高等）係根據大學同 JUPAS 往年公布嘅資料推算，<b className="text-[#0F2D3B]">只作參考，唔代表取錄機會</b>。每年收生分數、計分方法、面試安排都會變，大學亦會睇面試、Band 次序、SLP 等。</p>
          <p>一切以 JUPAS、各大學、E-APP 同教育局嘅官方資料為準。作任何升學決定之前，請小心考慮，同老師、家人傾清楚。</p>
        </Sec>

        <Sec n={6} title="聯絡">
          <p>有問題或者發現資料唔啱，歡迎喺 Instagram 搵 Fish Sir：<a href="https://www.instagram.com/fishsirenglish/" target="_blank" rel="noreferrer" className="font-bold text-[#0E6188] underline">@fishsirenglish</a>。</p>
          <p className="text-[13px] text-[#5B6F7C]">如果魚路將來有任何改動會收集資料，我哋會先更新呢頁，並喺 App 入面講明。</p>
        </Sec>
      </main>
    </div>
  );
}
