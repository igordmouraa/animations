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
import { getActiveSubtitle, narrationScripts } from "../data/narrationScripts";
import type { ActProps } from "./Act1Contract";

const act2Data = narrationScripts[1];
const BREATH_FRAMES = 15;

export const Act2Rules: React.FC<ActProps> = ({ actDurationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: compositionDuration } = useVideoConfig();
  const totalFrames = actDurationInFrames ?? compositionDuration;
  const audioFrames = Math.max(1, totalFrames - BREATH_FRAMES);
  const progress = Math.max(0, Math.min(1, frame / audioFrames));

  const subtitleText = getActiveSubtitle(act2Data.subtitles, progress);

  // Word-synced timeline for Act 2 (46.82s narration):
  // 0.000 - 0.210: Rule 1 ("Regra número um... porta de aço do Setor C")
  // 0.210 - 0.484: Rule 2 ("Regra número dois... código de turno: Operador Sete")
  // 0.484 - 0.752: Rule 3 ("Regra número três... 03:33... desligue todos os monitores")
  // 0.752 - 1.000: Supervisor pickup taillights disappearing -> 60Hz electric hum

  const activeRule = progress < 0.21 ? 1 : progress < 0.484 ? 2 : 3;

  const rulesOpacity = interpolate(
    progress,
    [0, 0.02, 0.742, 0.76],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const roadOpacity = interpolate(progress, [0.748, 0.768, 1], [0, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rule 1 animations
  const rule1Pulse = 1 + Math.sin(frame * 0.24) * 0.1;

  // Rule 2 radio wave + OP-07 badge popping right on "Operador Sete" (~0.425)
  const wavePhase = (frame % 45) / 45;
  const badgePopFrame = Math.round(audioFrames * 0.42);
  const badgeSpring = spring({
    frame: Math.max(0, frame - badgePopFrame),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  // Rule 3 monitor shutdown synced to "desligue todos os monitores" (0.57 - 0.65)
  const rule3MonitorCollapse = interpolate(progress, [0.57, 0.65], [1, 0.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Taillights receding along dark dirt road (0.754 - 0.94)
  const driveAway = interpolate(progress, [0.754, 0.925], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const truckScale = interpolate(driveAway, [0, 1], [1.2, 0.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const truckY = interpolate(driveAway, [0, 1], [690, 498], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taillightOpacity = interpolate(
    progress,
    [0.752, 0.78, 0.9, 0.94],
    [0, 1, 0.85, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // Electric hum sine wave emerging on "Agora, só existe você e o zumbido elétrico" (0.917)
  const humWaveOpacity = interpolate(progress, [0.915, 0.95], [0, 0.78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const accentColor =
    progress >= 0.752
      ? "#D92B2B"
      : activeRule === 2
        ? "#2EA043"
        : activeRule === 3
          ? "#38BDF8"
          : "#D92B2B";

  const hudClock = progress < 0.752 ? "00:05" : "00:12";

  const rule1TickFrame = Math.round(audioFrames * 0.002);
  const rule2TickFrame = Math.round(audioFrames * 0.21);
  const radioBeepFrame = Math.round(audioFrames * 0.425);
  const rule3TickFrame = Math.round(audioFrames * 0.484);
  const truckStartFrame = Math.round(audioFrames * 0.754);
  const humSwellStartFrame = Math.round(audioFrames * 0.915);

  const rulesMeta = [
    {
      num: 1,
      code: "REGRA 01",
      headline: "SETOR C — PORTA DE AÇO",
      desc: "Se o gerador parar, nunca abra a porta do Setor C.",
    },
    {
      num: 2,
      code: "REGRA 02",
      headline: "RÁDIO TRANSMISSOR",
      desc: "Não responda ao seu nome. Apenas: Operador Sete.",
    },
    {
      num: 3,
      code: "REGRA 03",
      headline: "03:33 — APAGÃO DE TELAS",
      desc: "Desligue os monitores por 4 min. Não olhe o corredor.",
    },
  ];

  return (
    <CinematicFrame
      clockText={hudClock}
      subtitleText={subtitleText}
      backgroundColor="#0C0F14"
      accentColor={accentColor}
      actLabel="ATO 02"
    >
      {/* Main Narration */}
      <Audio src={staticFile(act2Data.audioFile)} volume={1} />

      {/* SFX: Quiet substation hum throughout */}
      <Audio
        src={staticFile("audio/sfx/ambient_hum.mp3")}
        volume={0.12}
        loop
      />

      {/* SFX: Tactical rule transition clicks */}
      <Sequence from={rule1TickFrame} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx/rule_tick.mp3")} volume={0.45} />
      </Sequence>
      <Sequence from={rule2TickFrame} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx/rule_tick.mp3")} volume={0.45} />
      </Sequence>
      <Sequence from={radioBeepFrame} durationInFrames={25}>
        <Audio src={staticFile("audio/sfx/radio_beep.mp3")} volume={0.48} />
      </Sequence>
      <Sequence from={rule3TickFrame} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx/rule_tick.mp3")} volume={0.45} />
      </Sequence>

      {/* SFX: Supervisor pickup departing down dirt road */}
      <Sequence from={truckStartFrame} durationInFrames={260}>
        <Audio src={staticFile("audio/sfx/truck_depart.mp3")} volume={0.45} />
      </Sequence>

      {/* SFX: Electric hum rising at the end ("zumbido elétrico") */}
      <Sequence from={humSwellStartFrame}>
        <Audio src={staticFile("audio/sfx/ambient_hum.mp3")} volume={0.28} />
      </Sequence>

      {/* STAGE 1: Infographic Split-Screen (0% - 75.2%) */}
      {rulesOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: rulesOpacity }}
        >
          <rect width={1920} height={1080} fill="#0B0E13" />

          <line
            x1={920}
            y1={165}
            x2={920}
            y2={850}
            stroke="#1E293B"
            strokeWidth={2}
            strokeDasharray="6 8"
          />

          {/* LEFT PANEL: Laminated Sheet Highlighting Active Rule */}
          <g transform="translate(150, 175)">
            <rect
              x={-12}
              y={-12}
              width={684}
              height={674}
              rx={18}
              fill="#94A3B8"
              fillOpacity={0.12}
              stroke="#475569"
              strokeWidth={2}
            />
            <rect
              x={0}
              y={0}
              width={660}
              height={650}
              rx={10}
              fill="#E8EDF2"
              stroke="#111111"
              strokeWidth={4}
            />
            <rect x={0} y={0} width={660} height={74} rx={10} fill="#111827" />
            <text
              x={34}
              y={46}
              fill="#F8FAFC"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={22}
              fontWeight={800}
              letterSpacing="2.5"
            >
              FOLHA PLASTIFICADA // TURNO ZERO
            </text>

            {rulesMeta.map((rule, index) => {
              const isActive = activeRule === rule.num;
              const isDone = activeRule > rule.num;
              const highlightColor =
                rule.num === 1
                  ? "#D92B2B"
                  : rule.num === 2
                    ? "#2EA043"
                    : "#0284C7";
              return (
                <g
                  key={rule.num}
                  transform={`translate(28, ${108 + index * 172})`}
                  opacity={isActive ? 1 : isDone ? 0.55 : 0.3}
                >
                  <rect
                    x={0}
                    y={0}
                    width={604}
                    height={146}
                    rx={10}
                    fill={isActive ? "#FFFFFF" : "#DCE3EC"}
                    stroke={isActive ? highlightColor : "#94A3B8"}
                    strokeWidth={isActive ? 4 : 2}
                  />
                  <rect
                    x={0}
                    y={0}
                    width={10}
                    height={146}
                    rx={4}
                    fill={isActive ? highlightColor : "#64748B"}
                  />
                  <text
                    x={30}
                    y={38}
                    fill={isActive ? highlightColor : "#334155"}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={16}
                    fontWeight={800}
                    letterSpacing="2"
                  >
                    {rule.code}
                  </text>
                  <text
                    x={30}
                    y={74}
                    fill="#0F172A"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={23}
                    fontWeight={900}
                  >
                    {rule.headline}
                  </text>
                  <text
                    x={30}
                    y={112}
                    fill="#334155"
                    fontFamily="'Inter', sans-serif"
                    fontSize={17}
                    fontWeight={600}
                  >
                    {rule.desc}
                  </text>
                </g>
              );
            })}
          </g>

          {/* RIGHT PANEL: Animated Iconographic Stage for Each Rule */}
          <g transform="translate(990, 175)">
            <rect
              x={0}
              y={0}
              width={780}
              height={650}
              rx={16}
              fill="#11161F"
              stroke="#263244"
              strokeWidth={3}
            />

            {/* RULE 1 VISUAL: Steel Door SETOR C + Pulsing Red X */}
            {activeRule === 1 ? (
              <g>
                <text
                  x={390}
                  y={64}
                  textAnchor="middle"
                  fill="#F87171"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={22}
                  fontWeight={800}
                  letterSpacing="3"
                >
                  REGRA 01 // PROTOCOLO DE CONTENÇÃO
                </text>

                <g transform="translate(230, 110)">
                  <rect
                    x={0}
                    y={0}
                    width={320}
                    height={455}
                    rx={8}
                    fill="#1E2733"
                    stroke="#475569"
                    strokeWidth={6}
                  />
                  <rect
                    x={22}
                    y={26}
                    width={276}
                    height={58}
                    rx={4}
                    fill="#111827"
                    stroke="#D92B2B"
                    strokeWidth={2.5}
                  />
                  <text
                    x={160}
                    y={64}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={30}
                    fontWeight={900}
                    letterSpacing="4"
                  >
                    SETOR C
                  </text>
                  {[40, 280].map((rx) =>
                    [120, 230, 340, 420].map((ry) => (
                      <circle
                        key={`${rx}-${ry}`}
                        cx={rx}
                        cy={ry}
                        r={5}
                        fill="#64748B"
                      />
                    )),
                  )}
                  <rect
                    x={246}
                    y={248}
                    width={44}
                    height={14}
                    rx={4}
                    fill="#94A3B8"
                    stroke="#111111"
                    strokeWidth={3}
                  />

                  <g transform={`translate(160, 258) scale(${rule1Pulse})`}>
                    <circle
                      cx={0}
                      cy={0}
                      r={86}
                      fill="#2B0808"
                      fillOpacity={0.9}
                      stroke="#D92B2B"
                      strokeWidth={6}
                    />
                    <line
                      x1={-40}
                      y1={-40}
                      x2={40}
                      y2={40}
                      stroke="#D92B2B"
                      strokeWidth={14}
                      strokeLinecap="round"
                    />
                    <line
                      x1={40}
                      y1={-40}
                      x2={-40}
                      y2={40}
                      stroke="#D92B2B"
                      strokeWidth={14}
                      strokeLinecap="round"
                    />
                  </g>
                </g>

                <text
                  x={390}
                  y={612}
                  textAnchor="middle"
                  fill="#FCA5A5"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={20}
                  fontWeight={700}
                  letterSpacing="2"
                >
                  NUNCA ABRA — NÃO IMPORTA QUEM BATA
                </text>
              </g>
            ) : null}

            {/* RULE 2 VISUAL: Radio Transceiver + Green Wave + Checkmark + Badge CÓDIGO: OP-07 */}
            {activeRule === 2 ? (
              <g>
                <text
                  x={390}
                  y={60}
                  textAnchor="middle"
                  fill="#4ADE80"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={22}
                  fontWeight={800}
                  letterSpacing="3"
                >
                  REGRA 02 // VERIFICAÇÃO DE RÁDIO
                </text>

                {/* Shifted down so radio waves never touch the top header */}
                <g transform="translate(265, 200)">
                  <rect
                    x={160}
                    y={-64}
                    width={14}
                    height={74}
                    rx={5}
                    fill="#475569"
                    stroke="#111111"
                    strokeWidth={4}
                  />
                  <rect
                    x={30}
                    y={8}
                    width={190}
                    height={275}
                    rx={20}
                    fill="#1E293B"
                    stroke="#0F172A"
                    strokeWidth={6}
                  />
                  <rect
                    x={54}
                    y={36}
                    width={142}
                    height={70}
                    rx={8}
                    fill="#082012"
                    stroke="#2EA043"
                    strokeWidth={2.5}
                  />
                  <text
                    x={125}
                    y={81}
                    textAnchor="middle"
                    fill="#2EA043"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={26}
                    fontWeight={800}
                  >
                    CH-07
                  </text>
                  {[132, 152, 172, 192, 212].map((gy) => (
                    <line
                      key={gy}
                      x1={66}
                      y1={gy}
                      x2={184}
                      y2={gy}
                      stroke="#0F172A"
                      strokeWidth={8}
                      strokeLinecap="round"
                    />
                  ))}
                  <circle cx={72} cy={248} r={9} fill="#2EA043" />

                  {/* Expanding Green Radio Waves clipped neatly below header */}
                  {[0, 1, 2].map((w) => {
                    const p = (wavePhase + w * 0.33) % 1;
                    const r = 28 + p * 76;
                    const op = (1 - p) * 0.85;
                    return (
                      <path
                        key={w}
                        d={`M ${167 + r * 0.6} ${-44 - r * 0.62} A ${r} ${r} 0 0 1 ${167 + r * 0.6} ${-44 + r * 0.62}`}
                        fill="none"
                        stroke="#2EA043"
                        strokeWidth={5}
                        strokeLinecap="round"
                        opacity={op}
                      />
                    );
                  })}

                  {/* Green Checkmark Circle */}
                  <g transform="translate(284, 96)">
                    <circle
                      cx={0}
                      cy={0}
                      r={44}
                      fill="#0B2A15"
                      stroke="#2EA043"
                      strokeWidth={5}
                    />
                    <path
                      d="M -18 2 L -5 16 L 22 -14"
                      fill="none"
                      stroke="#4ADE80"
                      strokeWidth={9}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </g>

                {/* Badge CÓDIGO: OP-07 */}
                <g
                  transform={`translate(390, 560) scale(${0.88 + badgeSpring * 0.12})`}
                >
                  <rect
                    x={-225}
                    y={-36}
                    width={450}
                    height={72}
                    rx={12}
                    fill="#0B2214"
                    stroke="#2EA043"
                    strokeWidth={3.5}
                  />
                  <text
                    x={0}
                    y={11}
                    textAnchor="middle"
                    fill="#7EE787"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={32}
                    fontWeight={900}
                    letterSpacing="4"
                  >
                    CÓDIGO: OP-07
                  </text>
                </g>
              </g>
            ) : null}

            {/* RULE 3 VISUAL: Digital Clock 03:33 + Monitors Shutting Down for 04:00 MIN */}
            {activeRule === 3 ? (
              <g>
                <text
                  x={390}
                  y={64}
                  textAnchor="middle"
                  fill="#38BDF8"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={22}
                  fontWeight={800}
                  letterSpacing="3"
                >
                  REGRA 03 // SILÊNCIO VISUAL
                </text>

                <g transform="translate(170, 110)">
                  <rect
                    x={0}
                    y={0}
                    width={440}
                    height={145}
                    rx={14}
                    fill="#090B10"
                    stroke="#D92B2B"
                    strokeWidth={3.5}
                  />
                  <text
                    x={220}
                    y={104}
                    textAnchor="middle"
                    fill="#EF4444"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={92}
                    fontWeight={900}
                    letterSpacing="8"
                  >
                    03:33
                  </text>
                </g>

                <g transform="translate(110, 305)">
                  {[0, 1, 2].map((m) => (
                    <g key={m} transform={`translate(${m * 195}, 0)`}>
                      <rect
                        x={0}
                        y={0}
                        width={170}
                        height={120}
                        rx={8}
                        fill="#0A0E14"
                        stroke="#475569"
                        strokeWidth={4}
                      />
                      <rect
                        x={12}
                        y={12 + (96 * (1 - rule3MonitorCollapse)) / 2}
                        width={146}
                        height={Math.max(3, 96 * rule3MonitorCollapse)}
                        rx={2}
                        fill="#38BDF8"
                        opacity={0.85}
                      />
                      <rect x={68} y={120} width={34} height={18} fill="#334155" />
                      <rect
                        x={46}
                        y={136}
                        width={78}
                        height={8}
                        rx={3}
                        fill="#475569"
                      />
                    </g>
                  ))}
                </g>

                {/* Widened 04:00 MIN badge (540px wide) so text fits cleanly with padding */}
                <g transform="translate(390, 540)">
                  <rect
                    x={-270}
                    y={-34}
                    width={540}
                    height={68}
                    rx={10}
                    fill="#0C1B2A"
                    stroke="#38BDF8"
                    strokeWidth={3}
                  />
                  <text
                    x={0}
                    y={9}
                    textAnchor="middle"
                    fill="#7DD3FC"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={26}
                    fontWeight={800}
                    letterSpacing="2.5"
                  >
                    DESLIGAR POR 04:00 MIN
                  </text>
                </g>
              </g>
            ) : null}
          </g>
        </svg>
      ) : null}

      {/* STAGE 2: Supervisor's Red Taillights Fading Down Dark Dirt Road (75.2% - 100%) */}
      {roadOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: roadOpacity }}
        >
          <defs>
            <radialGradient id="tailGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#D92B2B" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#D92B2B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="roadSurface" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#07090D" />
              <stop offset="100%" stopColor="#161C26" />
            </linearGradient>
          </defs>

          <rect width={1920} height={1080} fill="#05070A" />

          <polygon
            points="0,490 120,380 260,460 410,350 560,450 740,470 960,485 1180,470 1360,445 1510,340 1680,450 1820,375 1920,485 1920,1080 0,1080"
            fill="#080B10"
          />

          <polygon
            points="942,492 978,492 1460,1080 460,1080"
            fill="url(#roadSurface)"
          />
          <line
            x1={952}
            y1={492}
            x2={560}
            y2={1080}
            stroke="#1F2937"
            strokeWidth={2}
          />
          <line
            x1={968}
            y1={492}
            x2={1360}
            y2={1080}
            stroke="#1F2937"
            strokeWidth={2}
          />

          <g
            transform={`translate(960, ${truckY}) scale(${truckScale})`}
            opacity={taillightOpacity}
          >
            <ellipse
              cx={0}
              cy={42}
              rx={170}
              ry={45}
              fill="url(#tailGlow)"
              opacity={0.45}
            />
            <rect
              x={-96}
              y={-52}
              width={192}
              height={74}
              rx={10}
              fill="#0C1016"
              stroke="#1E293B"
              strokeWidth={3}
            />
            <rect
              x={-72}
              y={-92}
              width={144}
              height={44}
              rx={8}
              fill="#0C1016"
              stroke="#1E293B"
              strokeWidth={3}
            />
            <rect x={-86} y={14} width={30} height={24} rx={4} fill="#050709" />
            <rect x={56} y={14} width={30} height={24} rx={4} fill="#050709" />
            <circle cx={-74} cy={-16} r={34} fill="url(#tailGlow)" />
            <circle cx={74} cy={-16} r={34} fill="url(#tailGlow)" />
            <rect x={-88} y={-28} width={28} height={22} rx={4} fill="#FF3B3B" />
            <rect x={60} y={-28} width={28} height={22} rx={4} fill="#FF3B3B" />
          </g>

          {humWaveOpacity > 0.01 ? (
            <g opacity={humWaveOpacity}>
              <path
                d={`M 360 560 ${Array.from({ length: 60 })
                  .map((_, i) => {
                    const x = 360 + i * 20;
                    const y = 560 + Math.sin(i * 0.65 + frame * 0.35) * 14;
                    return `L ${x} ${y.toFixed(1)}`;
                  })
                  .join(" ")}`}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={2.5}
                strokeOpacity={0.55}
              />
              <text
                x={960}
                y={620}
                textAnchor="middle"
                fill="#64748B"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={18}
                letterSpacing="5"
              >
                ZUMBIDO ELÉTRICO — 60 HZ
              </text>
            </g>
          ) : null}
        </svg>
      ) : null}
    </CinematicFrame>
  );
};
