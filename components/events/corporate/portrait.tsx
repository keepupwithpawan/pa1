import type { ReactNode } from "react";

/* Cut-paper speaker portraits in a 200 x 220 box. Pupils follow --ex/--ey (see Speakers). */
type Face = { bg: string; skin: string; top: string; back?: ReactNode; front?: ReactNode; collar?: ReactNode; brow?: string };
const ink = "#141210", red = "#ff3d14", pink = "#f3b4d4", sky = "#a9c9f5", green = "#0b5a43", stone = "#e7e8e2", sun = "#ffc53d";
const glasses = (c: string) => <g fill="none" stroke={c} strokeWidth="5"><circle cx="80" cy="102" r="17" /><circle cx="120" cy="102" r="17" /><path d="M97 100q3-3 6 0M63 99l-10-4M137 99l10-4" /></g>;

const faces: Record<string, Face> = {
  "Ira Vaswani": { bg: red, skin: "#a9673f", top: ink,
    back: <path d="M44 96Q40 34 100 34T156 96V152H44z" fill="#4b4a48" />,
    front: <><path d="M54 92Q58 52 108 50 142 52 146 92 128 66 104 66 76 68 54 92z" fill="#4b4a48" /><path d="M104 50Q140 50 147 96L156 150V96Q156 40 104 34z" fill={stone} /><circle cx="52" cy="132" r="7" fill={sun} /><circle cx="148" cy="132" r="7" fill={sun} /></> },
  "Kabir Anand-Rao": { bg: sky, skin: "#8a4f30", top: green,
    front: <><path d="M53 92Q46 44 100 42T147 92Q142 70 128 66 92 74 70 64 58 72 53 92z" fill={ink} /><path d="M54 108Q56 176 100 176T146 108Q140 128 122 128 100 122 78 128 60 128 54 108z" fill={ink} /><path d="M88 143h24" stroke="#c98a72" strokeWidth="6" strokeLinecap="round" />{glasses(stone)}</> },
  "Dr. Nilofer Sayani": { bg: green, skin: "#c98a5c", top: pink,
    back: <><circle cx="100" cy="30" r="24" fill={ink} /><path d="M50 100Q44 40 100 40T150 100z" fill={ink} /></>,
    front: <><path d="M52 96Q52 50 100 48 90 74 52 96zM100 48Q148 50 148 96 116 78 100 48z" fill={ink} />{glasses(red)}</> },
  "Tobias Lindqvist": { bg: pink, skin: "#f0c3a2", top: "#274a8f",
    front: <><path d="M52 94Q44 38 104 36 158 40 148 94 144 72 132 68 88 74 70 58 62 74 52 94z" fill="#d9a441" /><path d="M76 134Q88 124 100 130 112 124 124 134 112 142 100 137 88 142 76 134z" fill="#d9a441" /></>, brow: "#b07f26",
    collar: <><path d="M76 184l24 22 24-22v36H76z" fill={stone} /><path d="M94 200h12l5 20H89z" fill={red} /></> },
  "Anjali Thottathil": { bg: sun, skin: "#7a4327", top: red,
    back: <path d="M40 100Q36 32 100 32T160 100L172 220H28z" fill={ink} />,
    front: <><path d="M53 104Q52 54 100 48 148 54 147 104 138 70 100 58 62 70 53 104z" fill={ink} /><circle cx="100" cy="82" r="4.5" fill={red} /></> },
  "Devraj Kulkarni": { bg: stone, skin: "#b0744a", top: "#274a8f",
    back: <path d="M47 106Q46 66 62 58L60 116zM153 106Q154 66 138 58l2 58z" fill="#4b4a48" />,
    front: <path d="M70 138Q72 122 100 126 128 122 130 138 134 148 124 142 112 134 100 136 88 134 76 142 66 148 70 138z" fill="#4b4a48" />, brow: "#4b4a48" },
  "Mei-Lin Okafor": { bg: "#274a8f", skin: "#6b3a22", top: sun,
    back: <><circle cx="100" cy="76" r="66" fill={ink} /><circle cx="44" cy="98" r="26" fill={ink} /><circle cx="156" cy="98" r="26" fill={ink} /></>,
    front: <><path d="M54 92Q58 58 100 56T146 92Q128 72 100 72T54 92z" fill={ink} /><circle cx="52" cy="136" r="10" fill="none" stroke={red} strokeWidth="5" /><circle cx="148" cy="136" r="10" fill="none" stroke={red} strokeWidth="5" /></> },
  "Rehaan Mistry": { bg: red, skin: "#d39a6a", top: green,
    back: <path d="M50 84h100v34H50z" fill={ink} />,
    front: <><path d="M48 82Q48 30 100 30T152 82z" fill={sun} /><path d="M90 30h20v40H90z" fill="#e5a717" /><path d="M36 80h128v12H36z" fill={sun} /><path d="M58 128Q66 172 100 172T142 128Q128 148 100 148T58 128z" fill={ink} fillOpacity=".22" /></> },
};

export function Portrait({ name }: { name: string }) {
  const f = faces[name] ?? faces["Ira Vaswani"];
  return (
    <svg viewBox="0 0 200 220" className="portrait" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMax slice">
      <rect x="-60" width="320" height="220" fill={f.bg} />
      <g className="bust">
        {f.back}
        <path d="M14 220Q18 184 78 176H122Q182 184 186 220z" fill={f.top} />
        {f.collar}
        <path d="M80 150h40v30q-20 22-40 0z" fill={f.skin} /><path d="M80 160h40v10q-20 16-40 0z" fill="#000" fillOpacity=".18" />
        <ellipse cx="50" cy="108" rx="8" ry="12" fill={f.skin} /><ellipse cx="150" cy="108" rx="8" ry="12" fill={f.skin} />
        <path d="M52 92Q52 46 100 46T148 92V116Q146 168 100 168T52 116z" fill={f.skin} />
        <path d="M100 46Q148 46 148 92V116Q146 168 100 168z" fill="#000" fillOpacity=".09" />
        <path d="M100 104v20q0 5-7 5" fill="none" stroke="#000" strokeOpacity=".4" strokeWidth="4" strokeLinecap="round" />
        <path d="M86 145q14 9 28 0" fill="none" stroke={ink} strokeOpacity=".75" strokeWidth="4.5" strokeLinecap="round" />
        <g className="eyes"><ellipse cx="80" cy="102" rx="11" ry="8" fill="#fff" /><ellipse cx="120" cy="102" rx="11" ry="8" fill="#fff" />
          <g className="pupils"><circle cx="80" cy="102" r="5" fill={ink} /><circle cx="120" cy="102" r="5" fill={ink} /></g></g>
        <path d="M68 85q12-6 23-1M132 85q-12-6-23-1" fill="none" stroke={f.brow ?? ink} strokeWidth="5" strokeLinecap="round" />
        {f.front}
      </g>
    </svg>
  );
}
