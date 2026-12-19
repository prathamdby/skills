export function Diagram() {
  return (
    <svg
      className="diagram"
      viewBox="0 0 550 414"
      fill="none"
      aria-hidden="true"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".85" fill="#abbcff" />
        </pattern>
        <pattern id="board" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" stroke="#788196" opacity=".4" strokeWidth=".8" />
        </pattern>
        <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0V5" stroke="#8694b1" strokeWidth="1" />
        </pattern>
        <linearGradient id="face" x1="0" y1="0" x2="1" y2="1">
          <stop style={{ stopColor: "#363943" }} />
          <stop offset=".5" style={{ stopColor: "#1c1c20" }} />
          <stop offset="1" style={{ stopColor: "#111114" }} />
        </linearGradient>
        <linearGradient id="cobalt" x1="0" y1="1" x2=".84" y2="0">
          <stop style={{ stopColor: "#112b87" }} />
          <stop offset=".53" style={{ stopColor: "#244cee" }} />
          <stop offset="1" style={{ stopColor: "#668fff" }} />
        </linearGradient>
        <path id="fileShape" d="M12 0H158L212 54V151Q212 162 200 162H12Q0 162 0 150V12Q0 0 12 0Z" />
        <g id="chip">
          <rect
            width="262"
            height="206"
            rx="13"
            stroke="#737783"
            fill="#191a20"
            strokeWidth="1.6"
          />
        </g>
        <g id="via">
          <circle r="4.8" fill="#101115" stroke="#9196ab" strokeWidth="1.3" />
          <circle r="2" fill="#bfc7de" />
        </g>
        <g id="pins" stroke="#848893" strokeWidth="2">
          <path d="M0 0v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7" />
        </g>
      </defs>
      <g stroke="#585b67" strokeWidth=".8" strokeDasharray="3 5">
        <path d="M8 92 538 371M11 348 533 73M266 15V398M71 132V284M483 131V298" />
      </g>
      <g stroke="#676d82" strokeWidth="1" opacity=".76">
        <path d="M4 241 60 270H134L179 294M4 250 55 277H123L173 303M3 259 52 285H118L169 312M392 288l65 35h35l54 29M383 295l65 35h34l63 33M427 216l50-27h32l41-22M427 208l46-26h32l45-24M135 195 90 171H56L1 142M140 188 94 164H59L1 133" />
      </g>
      <g stroke="#5d87ff" strokeWidth="1.6">
        <path d="M1 266 48 292H109L153 315M418 231l62-34h31l38-20" />
        <circle cx="109" cy="292" r="2.6" fill="#99baff" />
        <circle cx="480" cy="197" r="2.6" fill="#99baff" />
      </g>
      <g className="signal">
        <path pathLength="100" d="M1 266 48 292H109L153 315" />
        <path pathLength="100" d="M418 231l62-34h31l38-20" />
      </g>
      <g className="plate socket">
        <g transform="matrix(.94 .49 -.94 .49 249 164)">
          <use href="#chip" />
          <use href="#chip" y="-5" x="-5" />
          <use href="#chip" y="-10" x="-10" />
        </g>
        <g transform="matrix(.94 .49 -.94 .49 249 144)">
          <use href="#chip" />
          <rect x="6" y="6" width="250" height="194" rx="10" stroke="#505569" fill="url(#face)" />
          <rect x="6" y="6" width="250" height="194" rx="10" fill="url(#board)" />
          <g fill="#0b0d16" stroke="#777e97">
            <rect x="23" y="21" width="216" height="164" rx="9" />
            <rect x="29" y="27" width="204" height="152" rx="6" fill="url(#hatch)" />
          </g>
          <use href="#via" x="15" y="15" />
          <use href="#via" x="247" y="15" />
          <use href="#via" x="15" y="191" />
          <use href="#via" x="247" y="191" />
          <use href="#pins" x="43" y="188" />
          <use href="#pins" x="141" y="188" />
          <path d="M251 49v108" stroke="#759aff" strokeWidth="4" strokeDasharray="3 4" />
        </g>
      </g>
      <g className="plate data">
        <g transform="matrix(.94 .49 -.94 .49 249 107)">
          <rect
            width="262"
            height="206"
            rx="13"
            stroke="#6687ff"
            fill="#18389a"
            fillOpacity=".45"
            strokeWidth="1.6"
          />
          <rect
            x="8"
            y="8"
            width="246"
            height="190"
            rx="8"
            stroke="#7aa3ff"
            strokeDasharray="4 4"
          />
          <rect x="14" y="14" width="234" height="178" rx="6" fill="url(#weave)" opacity=".8" />
          <g stroke="#bbceff" strokeWidth="2">
            <path d="M39 60h66m-66 9h119M39 84h52m-52 9h83M39 109h103m-103 9h69M39 130h138m-138 9h51m-51 9h90M182 151h40m-40 7h40" />
          </g>
        </g>
      </g>
      <g stroke="#8ca9ff" strokeWidth="1" strokeDasharray="3 4">
        <path d="M98 131V245M448 158V265M250 44V150M297 227V345" />
      </g>
      <path className="trace" pathLength="100" d="M98 245V131" />
      <g className="plate sheet">
        <g transform="matrix(.94 .49 -.94 .49 250 46)">
          <use href="#fileShape" x="7" y="7" fill="#172d92" stroke="#91aaff" />
          <use href="#fileShape" x="4" y="4" fill="#3059ed" stroke="#aabfff" />
          <use href="#fileShape" fill="url(#cobalt)" stroke="#b4cbff" strokeWidth="1.7" />
          <use href="#fileShape" fill="url(#weave)" opacity=".28" />
          <path d="M158 0v40q0 14 14 14h40" stroke="#c0cfff" fill="#2948b9" strokeWidth="1.8" />
          <path d="M23 52 39 20H50L34 52ZM41 52 57 20H68L52 52Z" fill="var(--atlas-ink)" />
          <text
            x="22"
            y="103"
            fill="var(--atlas-ink)"
            style={{
              fontFamily: "var(--atlas-mono)",
              fontSize: "32px",
              fontWeight: 500,
              letterSpacing: "-1.3px",
            }}
          >
            SKILL.md
          </text>
          <path d="M25 124h160m-160 8h102m6 0h23" stroke="#aec7ff" strokeWidth="2.5" />
        </g>
      </g>
      <g stroke="#868b9c">
        <path d="M53 98h12m-6-6v12m422-8h12m-6-6v12M47 329h12m-6-6v12m433-4h12m-6-6v12" />
      </g>
    </svg>
  );
}
