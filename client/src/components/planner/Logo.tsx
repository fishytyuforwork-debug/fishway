/** 魚路 Fishway 標誌：魚跳上魚梯（每級＝升學一步） */
export function FishwayMark({ size = 40, id = "fw" }: { size?: number; id?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="魚路 Fishway" className="shrink-0">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1C93C7" /><stop offset="1" stopColor="#0B5A80" /></linearGradient>
        <linearGradient id={`${id}-st`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FE3F0" /><stop offset="1" stopColor="#3FC1D6" /></linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${id}-bg)`} />
      <circle cx="51" cy="12" r="7" fill="#fff" opacity=".08" />
      <path d="M8 56 V47 H20 V39 H32 V31 H44 V23 H56 V56 Z" fill={`url(#${id}-st)`} />
      <path d="M8 47 H20 V39 H32 V31 H44 V23 H56" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      <path d="M10 40 Q22 18 38 14" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="0.1 3.6" opacity=".9" />
      <g transform="translate(43 13) rotate(-22)">
        <path d="M-8 0 C-4 -6 6 -6 9 0 C6 6 -4 6 -8 0 Z" fill="#fff" />
        <path d="M-7 0 L-13 -5 L-12 0 L-13 5 Z" fill="#fff" />
        <circle cx="4.5" cy="-1.2" r="1.3" fill="#0A2C3A" />
      </g>
    </svg>
  );
}

export function FishwayLogo({ size = 44, sub = true, id = "fwl" }: { size?: number; sub?: boolean; id?: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <FishwayMark size={size} id={id} />
      <span className="leading-none">
        <span className="block text-[20px] font-black tracking-[0.04em] text-[#0A2C3A]">魚路 <span className="font-extrabold tracking-normal text-[#1680B0]">Fishway</span></span>
        {sub && <span className="mt-1 block text-[11px] font-bold text-[#7890A1]">by FishEnglish · 升學儀表板</span>}
      </span>
    </span>
  );
}
