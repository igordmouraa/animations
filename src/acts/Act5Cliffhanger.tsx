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

const act5Data = narrationScripts[4];
const END_CARD_FRAMES = 45;

export const Act5Cliffhanger: React.FC<ActProps> = ({ actDurationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: compositionDuration } = useVideoConfig();
  const totalFrames = actDurationInFrames ?? compositionDuration;

  const isEndCard = frame >= totalFrames - END_CARD_FRAMES;
  const storyFrames = Math.max(1, totalFrames - END_CARD_FRAMES);
  const progress = Math.max(0, Math.min(1, frame / storyFrames));

  const subtitleText = isEndCard
    ? ""
    : getActiveSubtitle(act5Data.subtitles, progress);

  // Word-synced timeline for Act 5 (42.55s narration + 1.5s / 45f black end card):
  // 0.000 - 0.278: White lights restore (05:55 -> 06:00 at 0.170 "Às seis em ponto, o portão externo destranca")
  // 0.278 - 0.706: Top-down metallic drawer opens (0.295), folder slides fully away (0.47-0.57),
  //                second laminated sheet signed yesterday fully uncovered (0.58-0.70)
  // 0.706 - 1.000: 3D scaleX flip ("E no verso, escrita às pressas com caneta vermelha" at 0.710)
  //                -> red handwritten Rule 4 + creeping zoom
  // Last 45 frames: Hard cut to black & silence (PROTOCOLO TURNO ZERO — FIM DO EPISÓDIO 01)

  const powerOnOpacity = interpolate(
    progress,
    [0, 0.02, 0.268, 0.285],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const drawerOpacity = interpolate(
    progress,
    [0.276, 0.294, 0.698, 0.714],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const flipOpacity = interpolate(progress, [0.704, 0.72, 1], [0, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Stage 1: White lights & 05:55 -> 06:00 & green unlocked padlock at 0.170
  const clockStep = Math.floor(
    interpolate(progress, [0.02, 0.17], [55, 60], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const hudClock =
    clockStep >= 60 ? "06:00" : `05:${String(clockStep).padStart(2, "0")}`;
  const gateUnlocked = progress >= 0.17;
  const unlockFrame = Math.round(storyFrames * 0.17);
  const unlockSpring = spring({
    frame: Math.max(0, frame - unlockFrame),
    fps,
    config: { damping: 14, stiffness: 180 },
  });
  const shackleLift = interpolate(unlockSpring, [0, 1], [0, -28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shackleRotate = interpolate(unlockSpring, [0, 1], [0, -24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Stage 2: Metallic drawer opening & folder moving completely clear of the 2nd sheet
  const drawerStartFrame = Math.round(storyFrames * 0.295);
  const drawerOpenY = interpolate(progress, [0.295, 0.4], [-260, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const folderMoveX = interpolate(progress, [0.47, 0.58], [0, 490], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const folderOpacity = interpolate(progress, [0.52, 0.59], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const foundSheetLift = interpolate(progress, [0.55, 0.66], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Stage 3: 3D scaleX Flip revealing red handwritten RULE 4 + slow zoom
  const flipStartFrame = Math.round(storyFrames * 0.712);
  const flipPhase = interpolate(progress, [0.712, 0.785], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const showBackFace = flipPhase >= 0.5;
  const cardScaleX = showBackFace
    ? interpolate(flipPhase, [0.5, 1], [0.02, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(flipPhase, [0, 0.5], [1, 0.02], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const slowZoom = interpolate(progress, [0.785, 1], [1, 1.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const rule4Reveal = interpolate(progress, [0.785, 0.875], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // SFX trigger frames (cut cleanly to silence right at storyFrames!)
  const powerRestoreSfxFrame = Math.max(0, unlockFrame - Math.round(1.25 * fps));

  return (
    <CinematicFrame
      clockText={hudClock}
      subtitleText={subtitleText}
      backgroundColor={
        isEndCard ? "#000000" : progress < 0.285 ? "#141A22" : "#0D1015"
      }
      accentColor={progress < 0.285 ? "#2EA043" : "#D92B2B"}
      actLabel="ATO 05"
      hideHud={isEndCard}
    >
      {/* Main Narration */}
      <Audio src={staticFile(act5Data.audioFile)} volume={1} />

      {/* SFX: Normal hum returns until hard cut to black */}
      <Sequence from={15} durationInFrames={Math.max(1, flipStartFrame - 15)}>
        <Audio
          src={staticFile("audio/sfx/ambient_hum.mp3")}
          volume={0.14}
          loop
        />
      </Sequence>

      {/* SFX: Fluorescent lights buzz-on + metallic padlock unlock synced to 06:00 */}
      <Sequence from={powerRestoreSfxFrame} durationInFrames={78}>
        <Audio
          src={staticFile("audio/sfx/power_restore_unlock.mp3")}
          volume={0.68}
        />
      </Sequence>

      {/* SFX: Metallic desk drawer sliding open on rails */}
      <Sequence from={drawerStartFrame} durationInFrames={60}>
        <Audio src={staticFile("audio/sfx/drawer_open.mp3")} volume={0.62} />
      </Sequence>

      {/* SFX: Laminated sheet flip whoosh + chilling horror bass sting — cuts dead at end card! */}
      <Sequence
        from={flipStartFrame}
        durationInFrames={Math.max(1, storyFrames - flipStartFrame)}
      >
        <Audio
          src={staticFile("audio/sfx/paper_flip_sting.mp3")}
          volume={0.72}
        />
      </Sequence>

      {/* HARD CUT TO BLACK END CARD (Last 45 frames) */}
      {isEndCard ? (
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <rect width={1920} height={1080} fill="#000000" />
          <line
            x1={720}
            y1={528}
            x2={1200}
            y2={528}
            stroke="#D92B2B"
            strokeWidth={3}
          />
          <text
            x={960}
            y={496}
            textAnchor="middle"
            fill="#F8FAFC"
            fontFamily="'JetBrains Mono', monospace"
            fontSize={44}
            fontWeight={900}
            letterSpacing="10"
          >
            PROTOCOLO TURNO ZERO
          </text>
          <text
            x={960}
            y={584}
            textAnchor="middle"
            fill="#EF4444"
            fontFamily="'JetBrains Mono', monospace"
            fontSize={28}
            fontWeight={700}
            letterSpacing="7"
          >
            FIM DO EPISÓDIO 01
          </text>
        </svg>
      ) : null}

      {/* STAGE 1: White Lights Restore + Clock 06:00 + External Padlock Opens Green (0% - 28%) */}
      {!isEndCard && powerOnOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: powerOnOpacity }}
        >
          <defs>
            <radialGradient id="daylightFluorescent" cx="50%" cy="18%" r="72%">
              <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#10161E" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width={1920} height={1080} fill="#121821" />
          <rect width={1920} height={1080} fill="url(#daylightFluorescent)" />

          {/* Overhead white ceiling lights glowing clean */}
          <rect x={460} y={148} width={1000} height={20} rx={10} fill="#F8FAFC" />

          {/* Digital Clock 05:55 -> 06:00 */}
          <g transform="translate(360, 325)">
            <rect
              x={0}
              y={0}
              width={520}
              height={290}
              rx={18}
              fill="#0B1017"
              stroke={gateUnlocked ? "#2EA043" : "#475569"}
              strokeWidth={4}
            />
            <text
              x={260}
              y={66}
              textAnchor="middle"
              fill="#94A3B8"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={20}
              fontWeight={700}
              letterSpacing="3"
            >
              ENERGIA PRINCIPAL: ONLINE
            </text>
            <text
              x={260}
              y={188}
              textAnchor="middle"
              fill={gateUnlocked ? "#4ADE80" : "#F8FAFC"}
              fontFamily="'JetBrains Mono', monospace"
              fontSize={114}
              fontWeight={900}
              letterSpacing="8"
            >
              {hudClock}
            </text>
            <text
              x={260}
              y={248}
              textAnchor="middle"
              fill={gateUnlocked ? "#86EFAC" : "#94A3B8"}
              fontFamily="'JetBrains Mono', monospace"
              fontSize={18}
              fontWeight={700}
              letterSpacing="3"
            >
              {gateUnlocked ? "FIM DO TURNO NOTURNO" : "RESTAURANDO SISTEMA..."}
            </text>
          </g>

          {/* External Gate Padlock Opening & Turning Green */}
          <g transform="translate(1280, 445)">
            <circle
              cx={0}
              cy={0}
              r={154}
              fill={gateUnlocked ? "#0A2113" : "#151C26"}
              stroke={gateUnlocked ? "#2EA043" : "#475569"}
              strokeWidth={5}
            />
            <g
              transform={`translate(38, -24) rotate(${shackleRotate}) translate(-38, ${24 + shackleLift})`}
            >
              <path
                d="M -38 -24 L -38 -72 A 38 38 0 0 1 38 -72 L 38 -24"
                fill="none"
                stroke={gateUnlocked ? "#86EFAC" : "#CBD5E1"}
                strokeWidth={16}
                strokeLinecap="round"
              />
            </g>
            <rect
              x={-68}
              y={-24}
              width={136}
              height={108}
              rx={14}
              fill={gateUnlocked ? "#2EA043" : "#334155"}
              stroke="#111111"
              strokeWidth={5}
            />
            <circle cx={0} cy={22} r={12} fill="#09130D" />
            <polygon points="-7,26 7,26 10,58 -10,58" fill="#09130D" />

            {/* Status pill placed cleanly BELOW circle so text never crosses the ring */}
            <g transform="translate(0, 206)">
              <rect
                x={-185}
                y={-28}
                width={370}
                height={54}
                rx={10}
                fill={gateUnlocked ? "#0A2414" : "#141A24"}
                stroke={gateUnlocked ? "#2EA043" : "#475569"}
                strokeWidth={2.5}
              />
              <text
                x={0}
                y={7}
                textAnchor="middle"
                fill={gateUnlocked ? "#4ADE80" : "#94A3B8"}
                fontFamily="'JetBrains Mono', monospace"
                fontSize={21}
                fontWeight={800}
                letterSpacing="2.5"
              >
                {gateUnlocked ? "PORTÃO DESTRANCADO" : "TRANCADO"}
              </text>
            </g>
          </g>
        </svg>
      ) : null}

      {/* STAGE 2: Top-Down Metallic Desk Drawer Opening -> Second Laminated Sheet (28% - 70.6%) */}
      {!isEndCard && drawerOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: drawerOpacity }}
        >
          <rect width={1920} height={1080} fill="#10151C" />
          <rect
            x={0}
            y={0}
            width={1920}
            height={240}
            fill="#1B232E"
            stroke="#2D3A4B"
            strokeWidth={4}
          />

          <g transform={`translate(430, ${220 + drawerOpenY})`}>
            <rect x={-18} y={0} width={18} height={580} fill="#334155" />
            <rect x={1060} y={0} width={18} height={580} fill="#334155" />
            <rect
              x={0}
              y={0}
              width={1060}
              height={600}
              rx={8}
              fill="#0B0F14"
              stroke="#3B495C"
              strokeWidth={8}
            />
            <rect
              x={-8}
              y={580}
              width={1076}
              height={36}
              rx={6}
              fill="#253040"
              stroke="#111111"
              strokeWidth={4}
            />
            <rect
              x={440}
              y={606}
              width={180}
              height={18}
              rx={9}
              fill="#94A3B8"
              stroke="#111111"
              strokeWidth={3}
            />

            {/* Shift Reports Stack on Left */}
            <g transform="translate(68, 70) rotate(-3)">
              <rect
                x={0}
                y={0}
                width={310}
                height={410}
                rx={6}
                fill="#CBD5E1"
                stroke="#111111"
                strokeWidth={3}
              />
              <text
                x={28}
                y={54}
                fill="#1E293B"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={19}
                fontWeight={800}
              >
                RELATÓRIOS DE TURNO
              </text>
              {[95, 130, 165, 200, 235, 270].map((ly) => (
                <line
                  key={ly}
                  x1={28}
                  y1={ly}
                  x2={278}
                  y2={ly}
                  stroke="#64748B"
                  strokeWidth={3}
                />
              ))}
            </g>

            {/* SECOND IDENTICAL LAMINATED SHEET fully uncovered when folder moves aside */}
            <g
              transform={`translate(455, ${88 - foundSheetLift * 32}) scale(${1 + foundSheetLift * 0.1}) rotate(${-2 + foundSheetLift * 3})`}
            >
              <rect
                x={-10}
                y={-10}
                width={390}
                height={460}
                rx={12}
                fill="#94A3B8"
                fillOpacity={0.28}
                stroke="#CBD5E1"
                strokeWidth={2}
              />
              <rect
                x={0}
                y={0}
                width={370}
                height={440}
                rx={6}
                fill="#E8EDF2"
                stroke="#111111"
                strokeWidth={4}
              />
              <text
                x={185}
                y={52}
                textAnchor="middle"
                fill="#111111"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={19}
                fontWeight={900}
              >
                PROTOCOLO NOTURNO
              </text>
              <line
                x1={32}
                y1={72}
                x2={338}
                y2={72}
                stroke="#111111"
                strokeWidth={2.5}
              />
              {[114, 170, 226].map((ry, i) => (
                <g key={ry}>
                  <rect
                    x={34}
                    y={ry}
                    width={302}
                    height={14}
                    rx={3}
                    fill="#334155"
                  />
                  <rect
                    x={34}
                    y={ry + 22}
                    width={210 + i * 20}
                    height={8}
                    rx={2}
                    fill="#64748B"
                  />
                </g>
              ))}

              {/* Signature & Yesterday's Date Stamp cleanly fitted inside red box */}
              <rect
                x={28}
                y={308}
                width={314}
                height={100}
                rx={6}
                fill="#FEF2F2"
                stroke="#D92B2B"
                strokeWidth={2.5}
              />
              <text
                x={185}
                y={344}
                textAnchor="middle"
                fill="#1E293B"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={16}
                fontWeight={800}
              >
                ASSINADO: OPERADOR 06
              </text>
              <text
                x={185}
                y={382}
                textAnchor="middle"
                fill="#D92B2B"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={18}
                fontWeight={900}
              >
                DATA: ONTEM // TURNO 00H
              </text>
            </g>

            {/* Old Manila Folder pushed completely aside & fading out */}
            {folderOpacity > 0.01 ? (
              <g
                transform={`translate(${440 + folderMoveX}, 80) rotate(3)`}
                opacity={folderOpacity}
              >
                <path
                  d="M 0 24 L 140 24 L 166 0 L 390 0 L 390 450 L 0 450 Z"
                  fill="#7C6A4E"
                  stroke="#111111"
                  strokeWidth={4}
                />
                <text
                  x={42}
                  y={96}
                  fill="#292014"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={22}
                  fontWeight={800}
                  letterSpacing="2"
                >
                  ARQUIVO ANTIGO
                </text>
              </g>
            ) : null}
          </g>
        </svg>
      ) : null}

      {/* STAGE 3: Laminated Sheet 3D scaleX Flip -> Red Handwritten RULE 4 + Slow Zoom (70.6% - 100%) */}
      {!isEndCard && flipOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: flipOpacity }}
        >
          <defs>
            <radialGradient id="cliffRedHalo" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#7F1D1D" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#07080B" stopOpacity="1" />
            </radialGradient>
          </defs>

          <rect width={1920} height={1080} fill="url(#cliffRedHalo)" />

          <g transform={`translate(960, 515) scale(${slowZoom})`}>
            <g transform={`scale(${cardScaleX}, 1)`}>
              <rect
                x={-416}
                y={-286}
                width={832}
                height={572}
                rx={20}
                fill="#CBD5E1"
                fillOpacity={0.2}
                stroke="#94A3B8"
                strokeOpacity={0.45}
                strokeWidth={3}
              />

              <rect
                x={-396}
                y={-266}
                width={792}
                height={532}
                rx={10}
                fill={showBackFace ? "#EFECE6" : "#E8EDF2"}
                stroke="#111111"
                strokeWidth={5}
              />

              {!showBackFace ? (
                <g>
                  <text
                    x={0}
                    y={-188}
                    textAnchor="middle"
                    fill="#111111"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={30}
                    fontWeight={900}
                    letterSpacing="3"
                  >
                    PROTOCOLO NOTURNO — OP-06
                  </text>
                  <line
                    x1={-320}
                    y1={-162}
                    x2={320}
                    y2={-162}
                    stroke="#111111"
                    strokeWidth={3}
                  />
                  {[-96, -12, 72].map((ry, i) => (
                    <g key={ry}>
                      <rect
                        x={-300}
                        y={ry}
                        width={600}
                        height={18}
                        rx={4}
                        fill="#334155"
                      />
                      <rect
                        x={-300}
                        y={ry + 30}
                        width={440 + i * 35}
                        height={12}
                        rx={3}
                        fill="#64748B"
                      />
                    </g>
                  ))}
                  <text
                    x={0}
                    y={202}
                    textAnchor="middle"
                    fill="#D92B2B"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={22}
                    fontWeight={800}
                  >
                    VIRAR VERSO ↻
                  </text>
                </g>
              ) : (
                <g>
                  <rect
                    x={-310}
                    y={-180}
                    width={620}
                    height={10}
                    fill="#111111"
                    opacity={0.05}
                  />
                  <rect
                    x={-310}
                    y={-110}
                    width={540}
                    height={10}
                    fill="#111111"
                    opacity={0.05}
                  />

                  <g opacity={rule4Reveal}>
                    <text
                      x={0}
                      y={-136}
                      textAnchor="middle"
                      fill="#B91C1C"
                      fontFamily="'Comic Sans MS', 'Segoe Print', 'Brush Script MT', cursive"
                      fontSize={44}
                      fontWeight={900}
                      letterSpacing="2"
                      transform="rotate(-2)"
                    >
                      REGRA 4:
                    </text>
                    <path
                      d="M -165 -114 Q 0 -126 168 -110"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={5}
                      strokeLinecap="round"
                    />

                    <text
                      x={0}
                      y={-28}
                      textAnchor="middle"
                      fill="#991B1B"
                      fontFamily="'Comic Sans MS', 'Segoe Print', 'Brush Script MT', cursive"
                      fontSize={40}
                      fontWeight={800}
                      transform="rotate(-1.2)"
                    >
                      SE VOCÊ SOBREVIVEU
                    </text>
                    <text
                      x={0}
                      y={36}
                      textAnchor="middle"
                      fill="#991B1B"
                      fontFamily="'Comic Sans MS', 'Segoe Print', 'Brush Script MT', cursive"
                      fontSize={40}
                      fontWeight={800}
                      transform="rotate(-1.5)"
                    >
                      À PRIMEIRA NOITE...
                    </text>

                    <text
                      x={0}
                      y={140}
                      textAnchor="middle"
                      fill="#D92B2B"
                      fontFamily="'Comic Sans MS', 'Segoe Print', 'Brush Script MT', cursive"
                      fontSize={48}
                      fontWeight={900}
                      transform="rotate(-2.2)"
                    >
                      NÃO VOLTE NA SEGUNDA.
                    </text>
                    <path
                      d="M -302 166 Q -40 154 308 162"
                      fill="none"
                      stroke="#D92B2B"
                      strokeWidth={6}
                      strokeLinecap="round"
                    />
                    <path
                      d="M -286 180 Q 10 170 292 178"
                      fill="none"
                      stroke="#D92B2B"
                      strokeWidth={3.5}
                      strokeLinecap="round"
                    />
                  </g>
                </g>
              )}
            </g>
          </g>
        </svg>
      ) : null}
    </CinematicFrame>
  );
};
