/** A kaali-peeli with a very large umbrella on the roof. */
export function Taxi({ className }: { className?: string }) {
  const ink = "#16130d", yellow = "#ffc914", cream = "#fff8e6", pink = "#ff4d8d", blue = "#2242f0";
  const xs = [124, 180, 236, 292, 348, 404];
  const wheel = (cx: number) => (
    <g className="wheel">
      <circle cx={cx} cy="232" r="35" fill={ink} stroke={yellow} strokeWidth="5" /><circle cx={cx} cy="232" r="15" fill={cream} />
      <path d={`M${cx} 220v24M${cx - 12} 232h24`} stroke={ink} strokeWidth="5" />
    </g>
  );
  return (
    <svg viewBox="0 -150 530 425" className={className} role="img" aria-label="A black and yellow Mumbai taxi carrying a giant open umbrella">
      <g className="body">
        <path d="M264 84V-18" stroke={ink} strokeWidth="9" />
        {xs.slice(0, 5).map((x, i) => {
          const n = xs[i + 1];
          return <path key={x} d={`M264-132Q${x + (264 - x) * 0.12}-112 ${x}-12Q${(x + n) / 2}-34 ${n}-12Q${n + (264 - n) * 0.12}-112 264-132Z`} fill={i % 2 ? cream : pink} stroke={ink} strokeWidth="6" strokeLinejoin="round" />;
        })}
        <path d="M264-132v-13" stroke={ink} strokeWidth="9" strokeLinecap="round" />
        <path d="M150 104L178 78Q186 70 200 70H332Q346 70 354 78L382 104Z" fill={yellow} stroke={ink} strokeWidth="7" strokeLinejoin="round" />
        <rect x="222" y="54" width="84" height="18" rx="4" fill={ink} />
        <path d="M30 236Q18 236 18 222L20 182Q22 162 46 157L112 147L154 102H378L420 147L478 156Q502 161 504 182L508 222Q508 236 496 236Z" fill={ink} />
        <path d="M166 114H254V148H134Z" fill={cream} /><path d="M268 114H366L396 148H268Z" fill={cream} />
        <path d="M196 148q-2-26 15-26t15 26z" fill={pink} /><circle cx="211" cy="120" r="11" fill={ink} />
        <path d="M306 148q-2-26 15-26t15 26z" fill={blue} /><circle cx="321" cy="120" r="11" fill={ink} />
        <path d="M24 186H502" stroke={yellow} strokeWidth="6" /><path d="M260 152V226M418 152V186M118 152V186" stroke={yellow} strokeWidth="2.5" opacity=".7" />
        <rect x="278" y="164" width="22" height="6" rx="3" fill={cream} /><rect x="136" y="164" width="22" height="6" rx="3" fill={cream} />
        <circle cx="488" cy="176" r="11" fill={cream} /><rect x="18" y="168" width="11" height="17" rx="3" fill={pink} />
        <rect x="490" y="214" width="32" height="11" rx="5" fill={cream} stroke={ink} strokeWidth="4" /><rect x="4" y="214" width="32" height="11" rx="5" fill={cream} stroke={ink} strokeWidth="4" />
      </g>
      {wheel(122)}{wheel(402)}
      <g fill="none" stroke={blue} strokeWidth="7" strokeLinecap="round"><path d="M72 262q-22-4-36-24M58 268q-30 0-50-18M352 264q-12-3-20-14" /></g>
    </svg>
  );
}
