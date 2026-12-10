/** 整 .ics 日曆檔（iPhone／Google Calendar 都開到），等學生將放榜日期加入日曆並收提醒 */
export type CalEvent = { id: string; title: string; start: Date; end?: Date; note?: string; alarms?: string[] };

const pad = (n: number) => String(n).padStart(2, "0");
const utc = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** alarms：ISO 8601 時距，例如 "-P1D"（前一日）、"-PT2H"（兩個鐘前） */
export function buildIcs(events: CalEvent[], calName = "魚路 Fishway 放榜提醒"): string {
  const now = utc(new Date());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FishEnglish//Fishway//ZH-HK", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${esc(calName)}`];
  for (const e of events) {
    const end = e.end ?? new Date(+e.start + 30 * 60000);
    lines.push("BEGIN:VEVENT", `UID:${e.id}@fishway`, `DTSTAMP:${now}`, `DTSTART:${utc(e.start)}`, `DTEND:${utc(end)}`, `SUMMARY:${esc(e.title)}`);
    if (e.note) lines.push(`DESCRIPTION:${esc(e.note)}`);
    for (const a of e.alarms ?? ["-P1D"]) lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.title)}`, `TRIGGER:${a}`, "END:VALARM");
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
