import React from "react";
import {
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CinematicFrame } from "../components/CinematicFrame";
import { OperatorCharacter } from "../components/OperatorCharacter";
import { getActiveSubtitle, narrationScripts } from "../data/narrationScripts";

export type ActProps = {
  readonly actDurationInFrames?: number;
};

const act1Data = narrationScripts[0];
const BREATH_FRAMES = 15;

export const Act1Contract: React.FC<ActProps> = ({ actDurationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: compositionDuration } = useVideoConfig();
  const totalFrames = actDurationInFrames ?? compositionDuration;
  const audioFrames = Math.max(1, totalFrames - BREATH_FRAMES);
  const progress = Math.max(0, Math.min(1, frame / audioFrames));

  const subtitleText = getActiveSubtitle(act1Data.subtitles, progress);

  // Word-synced visual timeline for Act 1 (58.25s narration):
  // 0.000 - 0.128: Topographic mountain map (40 KM) — "no meio da serra, a quarenta quilômetros..."
  // 0.128 - 0.238: Payslip + 3X counter + SIGILO ABSOLUTO stamp — "o pagamento... cobre três meses de aluguel"
  // 0.238 - 0.555: Substation 09 silhouette, parallax pines, fog, 00:00 -> 06:00
  // 0.555 - 0.915: Metal desk with grey keycard & laminated 3-rule sheet
  // 0.915 - 1.000: External steel gate closing + padlock locking — "antes que ele tranque o portão por fora"

  const mapOpacity = interpolate(
    progress,
    [0, 0.015, 0.118, 0.132],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const payslipOpacity = interpolate(
    progress,
    [0.122, 0.136, 0.23, 0.244],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const substationOpacity = interpolate(
    progress,
    [0.236, 0.252, 0.545, 0.562],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const deskOpacity = interpolate(
    progress,
    [0.552, 0.57, 0.905, 0.922],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const gateOpacity = interpolate(progress, [0.912, 0.926, 1], [0, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Map dashed route animation synced to "quarenta quilômetros"
  const routeDraw = interpolate(progress, [0.015, 0.105], [980, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const pinPulse = 1 + Math.sin(frame * 0.22) * 0.2;

  // Payslip counter (0 -> 3X) peaking on "cobre três meses de aluguel" (0.195 - 0.228)
  const rentMultiplier = interpolate(progress, [0.138, 0.202], [0, 3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const stampStartFrame = Math.round(audioFrames * 0.205);
  const stampSpring = spring({
    frame: Math.max(0, frame - stampStartFrame),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });
  const stampScale = interpolate(stampSpring, [0, 1], [2.4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampOpacity =
    frame >= stampStartFrame ? Math.min(1, stampSpring * 1.6) : 0;

  // Substation parallax & fog drift
  const pineFarShift = interpolate(progress, [0.24, 0.56], [0, -35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pineMidShift = interpolate(progress, [0.24, 0.56], [0, -75], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pineNearShift = interpolate(progress, [0.24, 0.56], [0, -135], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fogShiftA = interpolate(progress, [0.24, 0.56], [-120, 180], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fogShiftB = interpolate(progress, [0.24, 0.56], [160, -160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shiftClockBar = interpolate(progress, [0.42, 0.51], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Desk items entrance synced to "cartão magnético cinza" (0.77) and "folha plastificada" (0.83)
  const cardSlideX = interpolate(progress, [0.76, 0.815], [-260, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const cardOpacity = interpolate(progress, [0.75, 0.78], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sheetSlideY = interpolate(progress, [0.82, 0.875], [200, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const sheetOpacity = interpolate(progress, [0.81, 0.84], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gate closing + padlock locking synced to "tranque o portão por fora" (0.955)
  const gateSfxStartFrame = Math.round(audioFrames * 0.918);
  const gateClose = interpolate(progress, [0.918, 0.955], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const leftGateX = interpolate(gateClose, [0, 1], [-420, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rightGateX = interpolate(gateClose, [0, 1], [420, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lockStartFrame = gateSfxStartFrame + Math.round(2.45 * fps);
  const lockSpring = spring({
    frame: Math.max(0, frame - lockStartFrame),
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const shackleY = interpolate(lockSpring, [0, 1], [-24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const hudClock =
    progress < 0.24 ? "23:52" : progress < 0.915 ? "00:00" : "00:02";
  const substationStartFrame = Math.round(audioFrames * 0.24);
  const cardTickFrame = Math.round(audioFrames * 0.775);
  const sheetTickFrame = Math.round(audioFrames * 0.832);

  return (
    <CinematicFrame
      clockText={hudClock}
      subtitleText={subtitleText}
      backgroundColor="#0D0F12"
      accentColor={progress >= 0.125 && progress < 0.24 ? "#2EA043" : "#D92B2B"}
      actLabel="ATO 01"
    >
      {/* Main Narration */}
      <Audio src={staticFile(act1Data.audioFile)} volume={1} />

      {/* SFX: Subtle substation hum & mountain wind bed starting at Substation 09 */}
      <Sequence from={substationStartFrame}>
        <Audio
          src={staticFile("audio/sfx/ambient_hum.mp3")}
          volume={0.14}
          loop
        />
      </Sequence>

      {/* SFX: SIGILO ABSOLUTO stamp slam */}
      <Sequence from={stampStartFrame} durationInFrames={30}>
        <Audio src={staticFile("audio/sfx/stamp_slam.mp3")} volume={0.62} />
      </Sequence>

      {/* SFX: Subtle desk card & sheet placement clicks */}
      <Sequence from={cardTickFrame} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx/rule_tick.mp3")} volume={0.38} />
      </Sequence>
      <Sequence from={sheetTickFrame} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx/rule_tick.mp3")} volume={0.38} />
      </Sequence>

      {/* SFX: Heavy steel gate sliding shut & padlock snapping */}
      <Sequence from={gateSfxStartFrame} durationInFrames={105}>
        <Audio src={staticFile("audio/sfx/gate_lock.mp3")} volume={0.68} />
      </Sequence>

      {/* STAGE 1A: Topographic Map 40 KM to Isolated Mountain Point (0% - 13%) */}
      {mapOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: mapOpacity }}
        >
          <rect width={1920} height={1080} fill="#0A0E12" />

          {/* Topographic elevation contours */}
          <g fill="none" stroke="#1E2B38" strokeWidth={2}>
            <path d="M -60 880 Q 380 700 760 760 T 1560 540 T 2000 320" />
            <path d="M -60 760 Q 420 560 820 640 T 1580 420 T 2000 220" />
            <path d="M -60 630 Q 440 440 880 510 T 1620 310 T 2000 140" />
            <path d="M 180 960 Q 620 790 1020 820 T 1780 620" />
            <ellipse cx={1420} cy={430} rx={290} ry={175} stroke="#233445" />
            <ellipse cx={1420} cy={430} rx={210} ry={122} stroke="#2A4054" />
            <ellipse cx={1420} cy={430} rx={125} ry={74} stroke="#334E66" />
          </g>

          {/* Coordinate grid labels */}
          <g
            fill="#475569"
            fontFamily="'JetBrains Mono', monospace"
            fontSize={15}
            letterSpacing="2"
          >
            <text x={140} y={190}>
              LAT 22°41&apos;S // ELEV 1.420M
            </text>
            <text x={140} y={216}>
              ESTRADA DE TERRA — SEM SINAL CELULAR
            </text>
          </g>

          {/* City Origin Node */}
          <g transform="translate(360, 680)">
            <circle cx={0} cy={0} r={14} fill="#38BDF8" />
            <circle
              cx={0}
              cy={0}
              r={26}
              fill="none"
              stroke="#38BDF8"
              strokeOpacity={0.45}
              strokeWidth={2}
            />
            <text
              x={0}
              y={56}
              textAnchor="middle"
              fill="#CBD5E1"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={22}
              fontWeight={700}
            >
              CIDADE MAIS PRÓXIMA
            </text>
          </g>

          {/* Dashed animated 40 KM route */}
          <path
            d="M 378 674 C 580 650, 680 520, 880 535 C 1070 550, 1210 470, 1406 432"
            fill="none"
            stroke="#F59E0B"
            strokeWidth={5}
            strokeDasharray="16 14"
            strokeDashoffset={routeDraw}
            strokeLinecap="round"
          />

          {/* 40 KM distance badge */}
          <g transform="translate(885, 480)">
            <rect
              x={-96}
              y={-32}
              width={192}
              height={54}
              rx={8}
              fill="#111827"
              stroke="#F59E0B"
              strokeWidth={2.5}
            />
            <text
              x={0}
              y={4}
              textAnchor="middle"
              fill="#FBBF24"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={26}
              fontWeight={800}
              letterSpacing="2"
            >
              40 KM
            </text>
          </g>

          {/* Isolated Substation 09 Pin */}
          <g transform="translate(1420, 430)">
            <circle
              cx={0}
              cy={0}
              r={42 * pinPulse}
              fill="#D92B2B"
              fillOpacity={0.18}
            />
            <circle
              cx={0}
              cy={0}
              r={22 * pinPulse}
              fill="none"
              stroke="#D92B2B"
              strokeWidth={2.5}
            />
            <circle cx={0} cy={0} r={11} fill="#D92B2B" />
            <rect
              x={-165}
              y={-98}
              width={330}
              height={56}
              rx={8}
              fill="#1A0B0D"
              stroke="#D92B2B"
              strokeWidth={2}
            />
            <text
              x={0}
              y={-63}
              textAnchor="middle"
              fill="#F8FAFC"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={22}
              fontWeight={800}
              letterSpacing="2"
            >
              SUBESTAÇÃO 09
            </text>
          </g>
        </svg>
      ) : null}

      {/* STAGE 1B: Minimalist Payslip & SIGILO ABSOLUTO stamp (13% - 24%) */}
      {payslipOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: payslipOpacity }}
        >
          <defs>
            <pattern
              id="act1Grid"
              width="48"
              height="48"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="#1E293B"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width={1920} height={1080} fill="#0B0E13" />
          <rect
            width={1920}
            height={1080}
            fill="url(#act1Grid)"
            opacity={0.45}
          />

          {/* Payslip card */}
          <g transform="translate(500, 195)">
            <rect
              x={0}
              y={0}
              width={920}
              height={590}
              rx={14}
              fill="#121720"
              stroke="#2C3748"
              strokeWidth={3}
            />
            <rect x={0} y={0} width={920} height={74} rx={14} fill="#18202C" />
            <text
              x={44}
              y={46}
              fill="#E2E8F0"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={19}
              fontWeight={700}
              letterSpacing="1.5"
            >
              CONTRACHEQUE // CONTRATO #09-N
            </text>
            <text
              x={876}
              y={46}
              textAnchor="end"
              fill="#64748B"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={17}
            >
              TURNO: 00:00–06:00
            </text>

            {/* Payment details */}
            <text
              x={48}
              y={142}
              fill="#94A3B8"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={18}
              letterSpacing="1.5"
            >
              FUNÇÃO: VIGIA NOTURNO — SETOR ELÉTRICO
            </text>
            <text
              x={48}
              y={180}
              fill="#94A3B8"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={18}
              letterSpacing="1.5"
            >
              LOCALIZAÇÃO: SERRA ISOLADA (40 KM)
            </text>

            <line
              x1={48}
              y1={218}
              x2={872}
              y2={218}
              stroke="#253041"
              strokeWidth={2}
            />

            {/* Rent bar comparison */}
            <text
              x={48}
              y={276}
              fill="#CBD5E1"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={19}
              fontWeight={600}
            >
              EQUIVALÊNCIA SALARIAL (6 HORAS DE TURNO)
            </text>

            {[0, 1, 2].map((monthIndex) => {
              const barFill = interpolate(
                rentMultiplier,
                [monthIndex, monthIndex + 1],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
              );
              return (
                <g
                  key={monthIndex}
                  transform={`translate(48, ${310 + monthIndex * 66})`}
                >
                  <rect
                    x={0}
                    y={0}
                    width={460}
                    height={44}
                    rx={6}
                    fill="#0D1219"
                    stroke="#263244"
                    strokeWidth={2}
                  />
                  <rect
                    x={4}
                    y={4}
                    width={452 * barFill}
                    height={36}
                    rx={4}
                    fill="#2EA043"
                    fillOpacity={0.85}
                  />
                  <text
                    x={18}
                    y={28}
                    fill="#F8FAFC"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={17}
                    fontWeight={700}
                  >
                    MÊS 0{monthIndex + 1} — ALUGUEL COBERTO
                  </text>
                </g>
              );
            })}

            {/* Big Green 3X Counter */}
            <g transform="translate(560, 290)">
              <rect
                x={0}
                y={0}
                width={312}
                height={220}
                rx={12}
                fill="#0C1712"
                stroke="#2EA043"
                strokeWidth={2.5}
              />
              <text
                x={156}
                y={46}
                textAnchor="middle"
                fill="#7EE787"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={16}
                letterSpacing="2"
              >
                PAGAMENTO LÍQUIDO
              </text>
              <text
                x={156}
                y={146}
                textAnchor="middle"
                fill="#2EA043"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={106}
                fontWeight={800}
              >
                {`${rentMultiplier >= 2.95 ? "3" : rentMultiplier.toFixed(1)}X`}
              </text>
              <text
                x={156}
                y={192}
                textAnchor="middle"
                fill="#A7F3D0"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={17}
                letterSpacing="1.5"
              >
                MESES DE ALUGUEL
              </text>
            </g>

            {/* Red SIGILO ABSOLUTO Stamp slamming with spring */}
            <g
              transform={`translate(470, 320) rotate(-13) scale(${stampScale})`}
              opacity={stampOpacity}
            >
              <rect
                x={-255}
                y={-58}
                width={510}
                height={116}
                rx={10}
                fill="#240808"
                fillOpacity={0.86}
                stroke="#D92B2B"
                strokeWidth={7}
              />
              <rect
                x={-243}
                y={-46}
                width={486}
                height={92}
                rx={5}
                fill="none"
                stroke="#D92B2B"
                strokeWidth={2}
                strokeDasharray="8 6"
              />
              <text
                x={0}
                y={15}
                textAnchor="middle"
                fill="#D92B2B"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={42}
                fontWeight={900}
                letterSpacing="4"
              >
                SIGILO ABSOLUTO
              </text>
            </g>
          </g>
        </svg>
      ) : null}

      {/* STAGE 2: Substation 09 Silhouette, Parallax Pines, Drifting Fog, 00:00 -> 06:00 (24% - 56%) */}
      {substationOpacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: substationOpacity,
          }}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <defs>
              <linearGradient id="nightSky" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#070A0F" />
                <stop offset="55%" stopColor="#101824" />
                <stop offset="100%" stopColor="#1B2532" />
              </linearGradient>
              <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="fogGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#94A3B8" stopOpacity="0" />
                <stop offset="50%" stopColor="#94A3B8" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#94A3B8" stopOpacity="0" />
              </linearGradient>
            </defs>

            <rect width={1920} height={1080} fill="url(#nightSky)" />
            <circle cx={340} cy={260} r={220} fill="url(#moonGlow)" />
            <circle cx={340} cy={260} r={34} fill="#E2E8F0" opacity={0.7} />

            {/* Distant Mountain Ridge */}
            <polygon
              points="0,780 280,520 620,660 980,450 1380,610 1720,480 1920,620 1920,1080 0,1080"
              fill="#0D141D"
            />

            {/* Far Parallax Pine Layer */}
            <g transform={`translate(${pineFarShift}, 0)`} fill="#0A1017">
              {[80, 210, 350, 490, 1460, 1610, 1760, 1900].map((px) => (
                <g key={px} transform={`translate(${px}, 560)`}>
                  <polygon points="0,0 -44,220 44,220" />
                  <polygon points="0,-55 -32,120 32,120" />
                </g>
              ))}
            </g>

            {/* Substation 09 Concrete & Steel Silhouette */}
            <g transform="translate(560, 350)">
              <g stroke="#293548" strokeWidth={4} fill="none">
                <path d="M 110 230 L 145 30 L 180 230 M 115 110 L 175 110 M 102 170 L 188 170" />
                <path d="M 620 230 L 655 30 L 690 230 M 625 110 L 685 110 M 612 170 L 698 170" />
                <path
                  d="M 145 55 Q 400 115 655 55"
                  stroke="#475569"
                  strokeWidth={2.5}
                />
                <path
                  d="M 145 90 Q 400 148 655 90"
                  stroke="#475569"
                  strokeWidth={2}
                />
              </g>

              <rect
                x={160}
                y={195}
                width={480}
                height={235}
                fill="#141B24"
                stroke="#2B3748"
                strokeWidth={4}
              />
              <rect
                x={210}
                y={148}
                width={96}
                height={47}
                fill="#1B2430"
                stroke="#2B3748"
                strokeWidth={3}
              />
              <rect
                x={494}
                y={148}
                width={96}
                height={47}
                fill="#1B2430"
                stroke="#2B3748"
                strokeWidth={3}
              />

              <rect
                x={235}
                y={248}
                width={210}
                height={68}
                rx={4}
                fill="#1E3A5F"
                stroke="#38BDF8"
                strokeOpacity={0.5}
                strokeWidth={2}
              />
              <line
                x1={305}
                y1={248}
                x2={305}
                y2={316}
                stroke="#0F172A"
                strokeWidth={4}
              />
              <line
                x1={375}
                y1={248}
                x2={375}
                y2={316}
                stroke="#0F172A"
                strokeWidth={4}
              />

              <rect
                x={505}
                y={290}
                width={84}
                height={140}
                fill="#0D1218"
                stroke="#334155"
                strokeWidth={3}
              />
              <circle
                cx={628}
                cy={212}
                r={7}
                fill="#D92B2B"
                opacity={Math.sin(frame * 0.25) > 0 ? 1 : 0.25}
              />

              <rect
                x={230}
                y={346}
                width={220}
                height={38}
                fill="#0C1016"
                stroke="#334155"
                strokeWidth={2}
              />
              <text
                x={340}
                y={372}
                textAnchor="middle"
                fill="#CBD5E1"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={18}
                fontWeight={800}
                letterSpacing="2.5"
              >
                SUBESTAÇÃO 09
              </text>
            </g>

            {/* Mid Parallax Pine Layer */}
            <g transform={`translate(${pineMidShift}, 0)`} fill="#070B10">
              {[40, 170, 320, 450, 1520, 1680, 1820].map((px) => (
                <g key={px} transform={`translate(${px}, 590)`}>
                  <polygon points="0,0 -58,280 58,280" />
                  <polygon points="0,-70 -42,150 42,150" />
                </g>
              ))}
            </g>

            {/* Ground plane */}
            <rect x={0} y={775} width={1920} height={305} fill="#080B0F" />

            {/* Drifting Fog Layers */}
            <g transform={`translate(${fogShiftA}, 0)`}>
              <ellipse
                cx={640}
                cy={765}
                rx={680}
                ry={66}
                fill="url(#fogGrad)"
              />
              <ellipse
                cx={1420}
                cy={795}
                rx={620}
                ry={58}
                fill="url(#fogGrad)"
              />
            </g>
            <g transform={`translate(${fogShiftB}, 0)`}>
              <ellipse
                cx={980}
                cy={815}
                rx={780}
                ry={70}
                fill="url(#fogGrad)"
              />
            </g>

            {/* Foreground Parallax Pine Silhouettes */}
            <g transform={`translate(${pineNearShift}, 0)`} fill="#040608">
              <polygon points="90,460 -20,960 200,960" />
              <polygon points="1840,440 1720,960 1980,960" />
            </g>

            {/* Shift Hours Digital Widget: 00:00 -> 06:00 */}
            <g transform="translate(690, 175)">
              <rect
                x={0}
                y={0}
                width={540}
                height={118}
                rx={12}
                fill="rgba(10, 14, 20, 0.88)"
                stroke="#334155"
                strokeWidth={2.5}
              />
              <text
                x={46}
                y={72}
                fill="#F8FAFC"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={44}
                fontWeight={800}
              >
                00:00
              </text>
              <line
                x1={206}
                y1={56}
                x2={334}
                y2={56}
                stroke="#334155"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <line
                x1={206}
                y1={56}
                x2={206 + 128 * shiftClockBar}
                y2={56}
                stroke="#2EA043"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <polygon points="334,47 350,56 334,65" fill="#2EA043" />
              <text
                x={368}
                y={72}
                fill="#2EA043"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={44}
                fontWeight={800}
              >
                06:00
              </text>
              <text
                x={270}
                y={102}
                textAnchor="middle"
                fill="#94A3B8"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={14}
                letterSpacing="3"
              >
                MONITORAMENTO DE TENSÃO — 6 HORAS
              </text>
            </g>
          </svg>

          {/* Operator silhouette standing near entrance */}
          <div
            style={{
              position: "absolute",
              left: 1045,
              top: 575,
            }}
          >
            <OperatorCharacter
              pose="idle"
              facing="left"
              lighting="normal"
              scale={0.62}
            />
          </div>
        </div>
      ) : null}

      {/* STAGE 3A: Steel Desk with Keys, Grey Magnetic Card & Laminated Sheet (56% - 91.5%) */}
      {deskOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: deskOpacity }}
        >
          <defs>
            <linearGradient id="steelDesk" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1D2530" />
              <stop offset="50%" stopColor="#151B24" />
              <stop offset="100%" stopColor="#0E131A" />
            </linearGradient>
            <linearGradient
              id="plasticSheen"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          <rect width={1920} height={1080} fill="url(#steelDesk)" />
          <line
            x1={0}
            y1={180}
            x2={1920}
            y2={180}
            stroke="#2B3647"
            strokeWidth={3}
          />
          <ellipse
            cx={960}
            cy={520}
            rx={680}
            ry={390}
            fill="#94A3B8"
            fillOpacity={0.07}
          />

          {/* Metallic Keys resting on desk from supervisor handoff */}
          <g transform="translate(390, 260) rotate(-18)">
            <circle
              cx={0}
              cy={0}
              r={26}
              fill="none"
              stroke="#94A3B8"
              strokeWidth={7}
            />
            <rect
              x={22}
              y={-7}
              width={78}
              height={14}
              rx={4}
              fill="#CBD5E1"
              stroke="#111111"
              strokeWidth={3}
            />
            <rect x={68} y={6} width={10} height={14} fill="#CBD5E1" />
            <rect x={84} y={6} width={10} height={18} fill="#CBD5E1" />
            <text
              x={124}
              y={6}
              fill="#64748B"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={14}
              fontWeight={700}
              letterSpacing="2"
            >
              CHAVES // SUBESTAÇÃO 09
            </text>
          </g>

          {/* Grey Magnetic Keycard (widened to 420px so text has generous padding) */}
          <g
            transform={`translate(${375 + cardSlideX}, 400) rotate(-5)`}
            opacity={cardOpacity}
          >
            <rect
              x={8}
              y={14}
              width={420}
              height={244}
              rx={16}
              fill="#000000"
              fillOpacity={0.45}
            />
            <rect
              x={0}
              y={0}
              width={420}
              height={244}
              rx={16}
              fill="#7A8699"
              stroke="#111111"
              strokeWidth={4}
            />
            <rect x={0} y={36} width={420} height={44} fill="#1E242D" />
            <rect
              x={34}
              y={112}
              width={56}
              height={42}
              rx={6}
              fill="#CBD5E1"
              stroke="#334155"
              strokeWidth={2}
            />
            <text
              x={110}
              y={134}
              fill="#0F172A"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={21}
              fontWeight={800}
              letterSpacing="1.5"
            >
              SUBESTAÇÃO 09
            </text>
            <text
              x={110}
              y={162}
              fill="#1E293B"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={15}
              fontWeight={700}
            >
              CARTÃO MAGNÉTICO // OP-07
            </text>
            <text
              x={34}
              y={212}
              fill="#0F172A"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={14}
              fontWeight={700}
              letterSpacing="2"
            >
              ACESSO RESTRITO — TURNO ZERO
            </text>
          </g>

          {/* Laminated Sheet with 3 Black-Ink Rules */}
          <g
            transform={`translate(950, ${215 + sheetSlideY}) rotate(2)`}
            opacity={sheetOpacity}
          >
            <rect
              x={12}
              y={16}
              width={540}
              height={630}
              rx={14}
              fill="#000000"
              fillOpacity={0.5}
            />
            <rect
              x={-14}
              y={-14}
              width={568}
              height={658}
              rx={18}
              fill="#CBD5E1"
              fillOpacity={0.22}
              stroke="#94A3B8"
              strokeOpacity={0.5}
              strokeWidth={2}
            />
            <rect
              x={0}
              y={0}
              width={540}
              height={630}
              rx={6}
              fill="#ECEFF3"
              stroke="#111111"
              strokeWidth={4}
            />
            <text
              x={270}
              y={66}
              textAnchor="middle"
              fill="#111111"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={24}
              fontWeight={900}
              letterSpacing="2"
            >
              PROTOCOLO NOTURNO
            </text>
            <line
              x1={44}
              y1={90}
              x2={496}
              y2={90}
              stroke="#111111"
              strokeWidth={3}
            />

            {[
              {
                num: "01",
                title: "SETOR C — PORTA DE AÇO",
                sub: "NÃO ABRA SE O GERADOR PARAR.",
              },
              {
                num: "02",
                title: "RÁDIO TRANSMISSOR",
                sub: "RESPONDA APENAS: OPERADOR SETE.",
              },
              {
                num: "03",
                title: "03:33 — QUATRO MINUTOS",
                sub: "DESLIGUE TODOS OS MONITORES.",
              },
            ].map((item, idx) => (
              <g
                key={item.num}
                transform={`translate(44, ${136 + idx * 145})`}
              >
                <rect x={0} y={0} width={52} height={40} rx={4} fill="#111111" />
                <text
                  x={26}
                  y={27}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={20}
                  fontWeight={800}
                >
                  {item.num}
                </text>
                <text
                  x={68}
                  y={28}
                  fill="#111111"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={21}
                  fontWeight={800}
                >
                  {item.title}
                </text>
                <text
                  x={68}
                  y={62}
                  fill="#334155"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={16}
                  fontWeight={600}
                >
                  {item.sub}
                </text>
                <line
                  x1={0}
                  y1={98}
                  x2={452}
                  y2={98}
                  stroke="#CBD5E1"
                  strokeWidth={2}
                />
              </g>
            ))}

            <rect
              x={0}
              y={0}
              width={540}
              height={630}
              rx={6}
              fill="url(#plasticSheen)"
            />
          </g>
        </svg>
      ) : null}

      {/* STAGE 3B: External Gate Closing + Heavy SVG Padlock Locking (91.5% - 100%) */}
      {gateOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: gateOpacity }}
        >
          <rect width={1920} height={1080} fill="#090C10" />

          {/* Left Steel Gate Leaf */}
          <g transform={`translate(${leftGateX}, 0)`}>
            <rect
              x={60}
              y={140}
              width={895}
              height={800}
              fill="#131922"
              stroke="#2B3748"
              strokeWidth={6}
            />
            {Array.from({ length: 9 }).map((_, idx) => (
              <rect
                key={`lbar-${idx}`}
                x={120 + idx * 92}
                y={150}
                width={18}
                height={780}
                fill="#1F2937"
                stroke="#0B0F15"
                strokeWidth={2}
              />
            ))}
            <rect
              x={60}
              y={480}
              width={895}
              height={56}
              fill="#1E293B"
              stroke="#0B0F15"
              strokeWidth={4}
            />
          </g>

          {/* Right Steel Gate Leaf */}
          <g transform={`translate(${rightGateX}, 0)`}>
            <rect
              x={965}
              y={140}
              width={895}
              height={800}
              fill="#131922"
              stroke="#2B3748"
              strokeWidth={6}
            />
            {Array.from({ length: 9 }).map((_, idx) => (
              <rect
                key={`rbar-${idx}`}
                x={1010 + idx * 92}
                y={150}
                width={18}
                height={780}
                fill="#1F2937"
                stroke="#0B0F15"
                strokeWidth={2}
              />
            ))}
            <rect
              x={965}
              y={480}
              width={895}
              height={56}
              fill="#1E293B"
              stroke="#0B0F15"
              strokeWidth={4}
            />
          </g>

          {/* Center SVG Heavy Padlock Snapping Shut */}
          <g transform="translate(960, 485)">
            <circle
              cx={0}
              cy={10}
              r={138}
              fill="#07090D"
              fillOpacity={0.92}
              stroke="#D92B2B"
              strokeWidth={3.5}
            />
            <path
              d="M -38 -22 L -38 -64 A 38 38 0 0 1 38 -64 L 38 -22"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth={16}
              strokeLinecap="round"
              transform={`translate(0, ${shackleY})`}
            />
            <rect
              x={-62}
              y={-22}
              width={124}
              height={102}
              rx={14}
              fill="#263142"
              stroke="#111111"
              strokeWidth={5}
            />
            <circle cx={0} cy={20} r={12} fill="#090B0F" />
            <polygon points="-7,24 7,24 10,54 -10,54" fill="#090B0F" />

            {/* Locked badge widened & positioned cleanly below circle */}
            <g transform="translate(0, 196)" opacity={lockSpring}>
              <rect
                x={-220}
                y={-28}
                width={440}
                height={54}
                rx={8}
                fill="#260A0A"
                stroke="#D92B2B"
                strokeWidth={2.5}
              />
              <text
                x={0}
                y={6}
                textAnchor="middle"
                fill="#F87171"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={19}
                fontWeight={800}
                letterSpacing="2.5"
              >
                PORTÃO TRANCADO POR FORA
              </text>
            </g>
          </g>
        </svg>
      ) : null}
    </CinematicFrame>
  );
};
