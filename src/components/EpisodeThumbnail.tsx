import React from "react";
import { AbsoluteFill } from "remotion";

export const EpisodeThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        width: 1920,
        height: 1080,
        backgroundColor: "#0D0F12",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* LAYER 1: Split Atmospheric Background (#0D0F12 Left / #2A0808 Emergency Glow Right) + Technical Blueprint Grid */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          {/* Technical blueprint subtle grid */}
          <pattern
            id="thumbBlueprintGrid"
            width="52"
            height="52"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 52 0 L 0 0 0 52"
              fill="none"
              stroke="rgba(255, 255, 255, 0.04)"
              strokeWidth="1.5"
            />
          </pattern>

          {/* Right side emergency dark red atmosphere */}
          <linearGradient id="splitBackdrop" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0A0C10" />
            <stop offset="40%" stopColor="#0D0F12" />
            <stop offset="56%" stopColor="#2A0808" />
            <stop offset="100%" stopColor="#1B0505" />
          </linearGradient>

          {/* Dramatic emergency spotlight behind laminated sheet */}
          <radialGradient id="redEmergencySpot" cx="74%" cy="62%" r="44%">
            <stop offset="0%" stopColor="#7A1212" stopOpacity="0.68" />
            <stop offset="55%" stopColor="#2A0808" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0D0F12" stopOpacity="0" />
          </radialGradient>

          {/* Conical Yellow Headlamp Beam projecting toward the right */}
          <linearGradient id="headlampCone" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.55" />
            <stop offset="35%" stopColor="#EAB308" stopOpacity="0.24" />
            <stop offset="85%" stopColor="#EAB308" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#EAB308" stopOpacity="0" />
          </linearGradient>

          {/* Subtle cool rim light on operator's left side */}
          <radialGradient id="operatorHalo" cx="24%" cy="56%" r="36%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#0D0F12" stopOpacity="0" />
          </radialGradient>

          {/* Glossy lamination glare */}
          <linearGradient id="laminationGlare" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="32%" stopColor="#FFFFFF" stopOpacity="0.02" />
            <stop offset="68%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.14" />
          </linearGradient>

          {/* Intense Cinematic Radial Vignette */}
          <radialGradient id="thumbVignette" cx="50%" cy="50%" r="62%">
            <stop offset="48%" stopColor="#000000" stopOpacity="0" />
            <stop offset="85%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.82" />
          </radialGradient>

          {/* Bright red glow for 03:33 and warning elements */}
          <filter id="redGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base split atmospheric canvas */}
        <rect width={1920} height={1080} fill="url(#splitBackdrop)" />
        <rect width={1920} height={1080} fill="url(#redEmergencySpot)" />
        <rect width={1920} height={1080} fill="url(#operatorHalo)" />
        <rect width={1920} height={1080} fill="url(#thumbBlueprintGrid)" />

        {/* Subtle technical floorplan lines in background */}
        <g stroke="rgba(255,255,255,0.06)" strokeWidth={2} fill="none">
          <rect x={890} y={290} width={940} height={680} strokeDasharray="10 10" />
          <line x1={864} y1={0} x2={864} y2={1080} stroke="rgba(255,46,46,0.22)" strokeWidth={3} />
          <circle cx={864} cy={540} r={240} stroke="rgba(255,255,255,0.035)" />
        </g>

        {/* LAYER 2 (LEFT 45%): Dramatic Enlarged Close-Up Operator with Yellow Hard Hat & Conical Headlamp Beam */}
        <g>
          {/* Conical Yellow Headlamp Beam slicing right toward the laminated sheet */}
          <polygon
            points="606,464 1880,180 1880,860 606,522"
            fill="url(#headlampCone)"
          />
          {/* Secondary tighter bright core beam */}
          <polygon
            points="606,474 1460,340 1460,670 606,512"
            fill="url(#headlampCone)"
            opacity={0.75}
          />

          {/* Dramatic Close-Up Operator (high-detail 2D ink style) */}
          <g transform="translate(80, 195)">
            {/* Broad Tactical Uniform Shoulders & Torso */}
            <path
              d="M -20 920 C 18 670, 140 602, 295 602 C 470 602, 578 676, 620 920 Z"
              fill="#19212C"
              stroke="#111111"
              strokeWidth={14}
              strokeLinejoin="round"
            />
            {/* Shoulder emergency red rim reflection on right side */}
            <path
              d="M 460 618 C 540 652, 586 730, 610 890"
              fill="none"
              stroke="#FF2E2E"
              strokeOpacity={0.45}
              strokeWidth={9}
              strokeLinecap="round"
            />
            {/* Reflective chest harness stripes */}
            <rect
              x={116}
              y={715}
              width={368}
              height={42}
              rx={6}
              fill="#2B3748"
              stroke="#111111"
              strokeWidth={8}
            />
            <line x1={315} y1={606} x2={315} y2={920} stroke="#111111" strokeWidth={10} />
            {/* Collar */}
            <path
              d="M 218 602 L 315 692 L 412 602"
              fill="#0F141C"
              stroke="#111111"
              strokeWidth={10}
              strokeLinejoin="round"
            />
            {/* Pocket ID Tag OP-07 */}
            <g transform="translate(362, 780)">
              <rect
                x={0}
                y={0}
                width={118}
                height={74}
                rx={8}
                fill="#E2E8F0"
                stroke="#111111"
                strokeWidth={7}
              />
              <rect x={0} y={0} width={118} height={24} rx={4} fill="#D92B2B" />
              <text
                x={59}
                y={58}
                textAnchor="middle"
                fill="#111111"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={28}
                fontWeight={900}
              >
                OP-07
              </text>
            </g>

            {/* Neck */}
            <rect
              x={256}
              y={530}
              width={116}
              height={94}
              rx={28}
              fill="#CBD5E1"
              stroke="#111111"
              strokeWidth={12}
            />

            {/* Enlarged Iconic Round White Head */}
            <circle
              cx={318}
              cy={378}
              r={186}
              fill="#F8FAFC"
              stroke="#111111"
              strokeWidth={14}
            />
            {/* Dramatic shadow crescent on left side of face */}
            <path
              d="M 164 274 A 178 178 0 0 0 264 550 A 152 178 0 0 1 164 274 Z"
              fill="#CBD5E1"
              opacity={0.78}
            />
            {/* Subtle red emergency cheek glow on right side of face */}
            <path
              d="M 460 280 A 178 178 0 0 1 428 520 A 145 175 0 0 0 460 280 Z"
              fill="#FF2E2E"
              opacity={0.18}
            />

            {/* Tense Side-Glancing Eyes looking nervously toward the right */}
            <g transform="translate(26, 12)">
              {/* Left eye */}
              <ellipse
                cx={310}
                cy={395}
                rx={24}
                ry={32}
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth={8}
              />
              <ellipse cx={322} cy={395} rx={12} ry={18} fill="#111111" />
              <circle cx={326} cy={387} r={4.5} fill="#FFFFFF" />

              {/* Right eye */}
              <ellipse
                cx={404}
                cy={395}
                rx={24}
                ry={32}
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth={8}
              />
              <ellipse cx={416} cy={395} rx={12} ry={18} fill="#111111" />
              <circle cx={420} cy={387} r={4.5} fill="#FFFFFF" />

              {/* Tense furrowed eyebrows */}
              <path
                d="M 274 348 L 338 362"
                stroke="#111111"
                strokeWidth={13}
                strokeLinecap="round"
              />
              <path
                d="M 378 362 L 436 346"
                stroke="#111111"
                strokeWidth={13}
                strokeLinecap="round"
              />

              {/* Subtle tense sweat drop on temple */}
              <path
                d="M 232 396 C 232 396, 218 424, 218 434 A 14 14 0 0 0 246 434 C 246 424, 232 396, 232 396 Z"
                fill="#BAE6FD"
                stroke="#111111"
                strokeWidth={5}
              />
            </g>

            {/* Yellow Technician Hard Hat (#EAB308) */}
            <path
              d="M 114 316 C 122 126, 514 126, 522 316 Z"
              fill="#EAB308"
              stroke="#111111"
              strokeWidth={14}
              strokeLinejoin="round"
            />
            {/* Hard hat glossy top highlight */}
            <path
              d="M 192 212 C 236 168, 344 162, 412 194"
              fill="none"
              stroke="#FEF08A"
              strokeWidth={14}
              strokeLinecap="round"
              opacity={0.72}
            />
            {/* Hard hat center structural ridge */}
            <path
              d="M 264 168 C 296 152, 346 152, 376 168 L 386 308 L 254 308 Z"
              fill="#CA8A04"
              stroke="#111111"
              strokeWidth={10}
              strokeLinejoin="round"
              opacity={0.85}
            />
            {/* Hard hat thick brim */}
            <path
              d="M 86 312 L 568 312 C 584 312, 584 348, 548 348 L 106 348 C 72 348, 72 312, 86 312 Z"
              fill="#CA8A04"
              stroke="#111111"
              strokeWidth={13}
              strokeLinejoin="round"
            />

            {/* Headlamp Strap & Lit Front Headlamp Unit */}
            <rect
              x={124}
              y={278}
              width={388}
              height={24}
              fill="#1E293B"
              stroke="#111111"
              strokeWidth={7}
            />
            <rect
              x={468}
              y={254}
              width={66}
              height={68}
              rx={12}
              fill="#2B3442"
              stroke="#111111"
              strokeWidth={10}
            />
            {/* Glowing Bright Yellow Bulb */}
            <rect
              x={516}
              y={264}
              width={24}
              height={48}
              rx={8}
              fill="#FEF08A"
              stroke="#111111"
              strokeWidth={5}
            />
            <circle cx={532} cy={288} r={44} fill="#FDE047" opacity={0.35} />
          </g>
        </g>

        {/* LAYER 3 (RIGHT 55%): Angled Laminated Instruction Sheet (-4deg) with Scratched Rules 1-3 & Highlighted 4th Line */}
        <g transform="translate(1335, 650) rotate(-4)">
          {/* Deep drop shadow under laminated sheet */}
          <rect
            x={-358}
            y={-268}
            width={740}
            height={560}
            rx={22}
            fill="#000000"
            fillOpacity={0.62}
          />
          {/* Plastic lamination translucent rim */}
          <rect
            x={-392}
            y={-300}
            width={784}
            height={592}
            rx={24}
            fill="#CBD5E1"
            fillOpacity={0.22}
            stroke="#94A3B8"
            strokeOpacity={0.55}
            strokeWidth={4}
          />
          {/* Paper sheet body */}
          <rect
            x={-370}
            y={-278}
            width={740}
            height={548}
            rx={10}
            fill="#EDEBE4"
            stroke="#111111"
            strokeWidth={9}
          />

          {/* Sheet Header */}
          <rect x={-370} y={-278} width={740} height={66} rx={8} fill="#141820" />
          <text
            x={0}
            y={-236}
            textAnchor="middle"
            fill="#F8FAFC"
            fontFamily="'JetBrains Mono', monospace"
            fontSize={26}
            fontWeight={900}
            letterSpacing="4"
          >
            PROTOCOLO TURNO ZERO // MANUAL
          </text>

          {/* Rules 1, 2, 3 — Faded & Crossed Out */}
          {[
            { num: "01", text: "NUNCA ABRA A PORTA DO SETOR C" },
            { num: "02", text: "NÃO RESPONDA AO RÁDIO PELO SEU NOME" },
            { num: "03", text: "DESLIGUE OS MONITORES ÀS 03:33" },
          ].map((rule, idx) => {
            const ry = -168 + idx * 78;
            return (
              <g key={rule.num} opacity={0.44}>
                <rect x={-328} y={ry - 26} width={52} height={38} rx={4} fill="#334155" />
                <text
                  x={-302}
                  y={ry}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={22}
                  fontWeight={800}
                >
                  {rule.num}
                </text>
                <text
                  x={-258}
                  y={ry + 1}
                  fill="#1E293B"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={24}
                  fontWeight={800}
                >
                  {rule.text}
                </text>
                {/* Rough dark scratch-out strike line */}
                <path
                  d={`M -334 ${ry - 8} Q -60 ${ry - 14 + idx * 3} 326 ${ry - 6}`}
                  fill="none"
                  stroke="#111111"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Separator line */}
          <line
            x1={-330}
            y1={42}
            x2={330}
            y2={42}
            stroke="#94A3B8"
            strokeWidth={3}
            strokeDasharray="8 8"
          />

          {/* 4th LINE HIGHLIGHTED IN VIVID RED (#FF2E2E) WITH CRISP WHITE OUTLINE */}
          <g transform="translate(0, 146)">
            {/* Dark urgency backing strip so white-outlined bright red pops even at YouTube thumbnail size */}
            <rect
              x={-344}
              y={-78}
              width={688}
              height={166}
              rx={14}
              fill="#1A0505"
              stroke="#FF2E2E"
              strokeWidth={6}
            />
            <text
              x={0}
              y={-32}
              textAnchor="middle"
              fill="#FCA5A5"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={22}
              fontWeight={900}
              letterSpacing="4"
            >
              REGRA 04 — ESCRITA NO VERSO
            </text>
            <text
              x={0}
              y={40}
              textAnchor="middle"
              fill="#FF2E2E"
              stroke="#FFFFFF"
              strokeWidth={6}
              paintOrder="stroke fill"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize={50}
              fontWeight={900}
              letterSpacing="0.5"
            >
              NÃO VOLTE NA 2ª NOITE
            </text>
            {/* Urgent red hand-drawn double underline */}
            <path
              d="M -290 62 Q 0 54 294 62"
              fill="none"
              stroke="#FF2E2E"
              strokeWidth={6}
              strokeLinecap="round"
            />
          </g>

          {/* Glossy lamination glare overlay */}
          <rect
            x={-370}
            y={-278}
            width={740}
            height={548}
            rx={10}
            fill="url(#laminationGlare)"
            pointerEvents="none"
          />
        </g>

        {/* BOLD BRIGHT RED ARROW POINTING DIRECTLY TO THE 4TH RULE */}
        <g filter="url(#redGlow)">
          <path
            d="M 790 835 C 845 842, 888 832, 932 808"
            fill="none"
            stroke="#111111"
            strokeWidth={28}
            strokeLinecap="round"
          />
          <path
            d="M 790 835 C 845 842, 888 832, 932 808"
            fill="none"
            stroke="#FF2E2E"
            strokeWidth={16}
            strokeLinecap="round"
          />
          <polygon
            points="962,792 894,782 924,846"
            fill="#FF2E2E"
            stroke="#111111"
            strokeWidth={8}
            strokeLinejoin="round"
          />
        </g>

        {/* Intense Vignette */}
        <rect
          width={1920}
          height={1080}
          fill="url(#thumbVignette)"
          pointerEvents="none"
        />

        {/* LAYER 4 (BOTTOM-RIGHT): Minimalist Digital Clock Cravado em 03:33 in Bright Glowing Red (#FF2E2E) */}
        <g transform="translate(1524, 924)">
          <rect
            x={8}
            y={8}
            width={340}
            height={110}
            rx={14}
            fill="#000000"
            fillOpacity={0.75}
          />
          <rect
            x={0}
            y={0}
            width={340}
            height={110}
            rx={14}
            fill="#0B0506"
            stroke="#FF2E2E"
            strokeWidth={5}
          />
          <circle cx={34} cy={55} r={9} fill="#FF2E2E" filter="url(#redGlow)" />
          <text
            x={190}
            y={79}
            textAnchor="middle"
            fill="#FF2E2E"
            filter="url(#redGlow)"
            fontFamily="'JetBrains Mono', monospace"
            fontSize={74}
            fontWeight={900}
            letterSpacing="6"
          >
            03:33
          </text>
        </g>
      </svg>

      {/* LAYER 5 (TOP-LEFT): Red Episode Badge with 4px solid #111 border */}
      <div
        style={{
          position: "absolute",
          top: 48,
          left: 52,
          backgroundColor: "#D92B2B",
          border: "4px solid #111111",
          borderRadius: 12,
          boxShadow: "7px 7px 0px #111111",
          padding: "16px 32px",
          zIndex: 20,
        }}
      >
        <span
          style={{
            fontFamily: "'Impact', 'Arial Black', sans-serif",
            fontSize: 36,
            fontWeight: 900,
            letterSpacing: "0.05em",
            color: "#FFFFFF",
            textTransform: "uppercase",
            WebkitTextStroke: "1.5px #111111",
            paintOrder: "stroke fill",
            textShadow: "3px 3px 0px #111111",
          }}
        >
          EP. 01 • A SUBESTAÇÃO 09
        </span>
      </div>

      {/* LAYER 6 (TOP-RIGHT): High-Impact 96px Comic Uppercase Headline */}
      <div
        style={{
          position: "absolute",
          top: 40,
          right: 56,
          width: 1030,
          display: "flex",
          justifyContent: "flex-end",
          zIndex: 20,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: "'Impact', 'Arial Black', sans-serif",
            fontSize: 96,
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            textAlign: "right",
            color: "#FFFFFF",
            WebkitTextStroke: "5px #111111",
            paintOrder: "stroke fill",
            textShadow: "8px 8px 0px #111111",
          }}
        >
          AS 3 REGRAS
          <br />
          DA MADRUGADA
        </h1>
      </div>
    </AbsoluteFill>
  );
};
