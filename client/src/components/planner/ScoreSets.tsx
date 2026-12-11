import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { addSet, MAX_SETS, removeSet, renameSet, sameScores, updateSet, type ScoreData, type ScoreSet } from "@/lib/pathway/scoresets";
import { best5Raw } from "@/lib/pathway/engine";
import { Card } from "./ui";

/** 多組成績：例如「Mock」「校內試」「放榜預測」，一撳切換 */
export default function ScoreSets({ cur, sets, setSets, active, setActive, load }: {
  cur: ScoreData; sets: ScoreSet[]; setSets: (s: ScoreSet[]) => void; active?: string; setActive: (id?: string) => void; load: (d: ScoreData) => void;
}) {
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const act = sets.find((s) => s.id === active);
  const dirty = act ? !sameScores(cur, act) : false;
  const save = () => {
    const id = `set-${Date.now().toString(36)}`;
    const next = addSet(sets, cur, name, id);
    if (next !== sets) { setSets(next); setActive(id); setName(""); }
  };
  return (
    <Card className="mb-3 !p-4">
      <p className="text-sm font-bold text-[#0F2D3B]">我嘅成績組合</p>
      <p className="mt-0.5 text-[12px] leading-5 text-[#5B6F7C]">儲起幾組成績（例如 Mock、校內試、放榜預測），一撳就切換，全部都只存喺你部機。</p>
      {sets.length > 0 && (
        <ul className="mt-3 space-y-2">
          {sets.map((s) => {
            const on = s.id === active;
            return (
              <li key={s.id} className={`flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2 ${on ? "border-[#0E6188] bg-[#EAF5FA]" : "border-[#E3EAEF] bg-white"}`}>
                {editing === s.id ? (
                  <form className="flex flex-1 items-center gap-2" onSubmit={(e) => { e.preventDefault(); setSets(renameSet(sets, s.id, editName)); setEditing(null); }}>
                    <input value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={20} aria-label="組合名稱" className="h-8 min-w-0 flex-1 rounded-lg border border-[#D7E2E9] px-2 text-sm" />
                    <button type="submit" className="rounded-full bg-[#0E6188] px-3 py-1 text-xs font-bold text-white">確定</button>
                  </form>
                ) : (
                  <>
                    <button type="button" onClick={() => { load(s); setActive(s.id); }} aria-pressed={on} className="min-w-0 flex-1 text-left">
                      <span className="text-[14px] font-bold text-[#0F2D3B]">{s.name}</span>
                      <span className="ml-2 text-[11px] text-[#5B6F7C]">最佳五科 {best5Raw(s.grades)}</span>
                      {on && <span className="ml-2 rounded-full bg-[#0E6188] px-2 py-0.5 text-[10px] font-bold text-white">使用中</span>}
                    </button>
                    {on && dirty && <button type="button" onClick={() => setSets(updateSet(sets, s.id, cur))} className="rounded-full border border-[#0E6188] px-3 py-1 text-xs font-bold text-[#0E6188]">更新儲存</button>}
                    <button type="button" aria-label={`改名：${s.name}`} onClick={() => { setEditing(s.id); setEditName(s.name); }} className="rounded-lg p-1.5 text-[#8A989D] hover:text-[#0E6188]"><Pencil className="size-4" /></button>
                    <button type="button" aria-label={`刪除：${s.name}`} onClick={() => { if (window.confirm(`刪除「${s.name}」？`)) { setSets(removeSet(sets, s.id)); if (active === s.id) setActive(undefined); } }} className="rounded-lg p-1.5 text-[#8A989D] hover:bg-[#FFF0E9] hover:text-[#A24527]"><Trash2 className="size-4" /></button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {dirty && <p className="mt-2 text-[12px] text-[#8A6A2A]">你改咗成績，但「{act?.name}」仲係舊數字。撳「更新儲存」，或者儲做新組合。</p>}
      {sets.length < MAX_SETS ? (
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="組合名，例如：校內試" aria-label="新組合名稱" className="h-10 min-w-0 flex-1 rounded-xl border border-[#D7E2E9] bg-white px-3 text-sm" />
          <button type="submit" className="shrink-0 rounded-full bg-[#0E6188] px-4 py-2 text-[13px] font-bold text-white">儲存而家成績</button>
        </form>
      ) : <p className="mt-2 text-[12px] text-[#5B6F7C]">最多 {MAX_SETS} 組，刪除一組先再儲存。</p>}
    </Card>
  );
}
