import React from "react";
import {
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CinematicFrame } from "../components/CinematicFrame";
import { OperatorCharacter } from "../components/OperatorCharacter";
import { getActiveSubtitle, narrationScripts } from "../data/narrationScripts";
import type { ActProps } from "./Act1Contract";

const act4Data = narrationScripts[3];
const BREATH_FRAMES = 15;

export const Act4Monitors: React.FC<ActProps> = ({ actDurationInFrames }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compositionDuration } = useVideoConfig();
  const totalFrames = actDurationInFrames ?? compositionDuration;
  const audioFrames = Math.max(1, totalFrames - BREATH_FRAMES);
  const progress = Math.max(0, Math.min(1, frame / audioFrames));

  const subtitleText = getActiveSubtitle(act4Data.subtitles, progress);

  // Word-synced timeline for Act 4 (78.00s narration):
  // 0.000 - 0.252: 03:32, backup blue monitors glowing
  // 0.253 - 0.376: 03:33 -> hand presses switch & 3 monitors CRT collapse (at 0.285 = ~22.2s)
  // 0.376 - 0.736: Operator sitting in dark; 03:34 ("Um minuto" at 0.486), 03:35 ("Dois minutos" at 0.506),
  //                tall faceless silhouette emerges in dark glass reflection (0.56 - 0.70)
  // 0.736 - 0.884: Radio red static burst (0.738) + "Ei... você ainda está aí?" (0.798 - 0.865), clock 03:36
  // 0.885 - 1.000: Clock 03:37 ("O relógio muda para três e trinta e sete. Você liga os monitores.") -> empty room

  const hudClock =
    progress < 0.253
      ? "03:32"
      : progress < 0.486
        ? "03:33"
        : progress < 0.512
          ? "03:34"
          : progress < 0.736
            ? "03:35"
            : progress < 0.885
              ? "03:36"
              : "03:37";

  const monitorsTurnedBackOn = progress >= 0.885;
  const isDarkRoom = progress >= 0.31 && !monitorsTurnedBackOn;

  const switchStageOpacity = interpolate(
    progress,
    [0, 0.015, 0.365, 0.382],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const reflectionStageOpacity = interpolate(
    progress,
    [0.372, 0.388, 0.728, 0.744],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const radioFinaleOpacity = interpolate(
    progress,
    [0.734, 0.748, 1],
    [0, 1, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Switch press + CRT horizontal collapse synced to "Você aperta o botão principal e desliga todas as telas" (~0.285)
  const switchFrame = Math.round(audioFrames * 0.282);
  const switchPressed = frame >= switchFrame;
  const handY = interpolate(progress, [0.256, 0.282, 0.318], [140, 0, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const crtVerticalScale = interpolate(progress, [0.284, 0.308], [1, 0.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const crtHorizontalScale = interpolate(progress, [0.304, 0.326], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Tall faceless silhouette emerging in dark monitor glass reflection ("No vidro preto... Há uma silhueta alta")
  const silhouetteOpacity = interpolate(progress, [0.555, 0.675], [0, 0.9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  // Radio static + eerie voice bubble ("No mesmo instante, o rádio... Ei... você ainda está aí?")
  const radioStaticFrame = Math.round(audioFrames * 0.738);
  const monitorsOnFrame = Math.round(audioFrames * 0.885);

  const radioAlertOpacity = interpolate(
    progress,
    [0.736, 0.75, 0.878, 0.892],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const voiceBubblePop = interpolate(progress, [0.796, 0.812], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lightsRestoreGlow = interpolate(progress, [0.885, 0.915], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const backgroundColor = monitorsTurnedBackOn
    ? "#0E1824"
    : isDarkRoom
      ? "#050608"
      : "#0B1522";

  return (
    <CinematicFrame
      clockText={hudClock}
      subtitleText={subtitleText}
      backgroundColor={backgroundColor}
      accentColor={monitorsTurnedBackOn ? "#38BDF8" : "#D92B2B"}
      actLabel="ATO 04"
    >
      {/* Main Narration */}
      <Audio src={staticFile(act4Data.audioFile)} volume={1} />

      {/* SFX: Continuous deep suspense drone until 03:37 */}
      <Sequence durationInFrames={Math.max(1, monitorsOnFrame)}>
        <Audio
          src={staticFile("audio/sfx/suspense_drone.mp3")}
          volume={0.16}
          loop
        />
      </Sequence>

      {/* SFX: Main power switch click + CRT horizontal collapse zap at 03:33 */}
      <Sequence from={switchFrame} durationInFrames={48}>
        <Audio src={staticFile("audio/sfx/switch_crt_off.mp3")} volume={0.72} />
      </Sequence>

      {/* SFX: Eerie VHF radio static burst when radio crackles */}
      <Sequence from={radioStaticFrame} durationInFrames={145}>
        <Audio
          src={staticFile("audio/sfx/radio_static_burst.mp3")}
          volume={0.46}
        />
      </Sequence>

      {/* SFX: Monitors powering back on at 03:37 */}
      <Sequence from={monitorsOnFrame} durationInFrames={55}>
        <Audio src={staticFile("audio/sfx/monitors_on.mp3")} volume={0.68} />
      </Sequence>

      {/* STAGE 1: 03:32 -> 03:33 + Switch Press + 3 Monitors CRT Collapse (0% - 37.6%) */}
      {switchStageOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: switchStageOpacity }}
        >
          <defs>
            <radialGradient id="blueBackupGlow" cx="50%" cy="46%" r="55%">
              <stop
                offset="0%"
                stopColor="#38BDF8"
                stopOpacity={0.28 * crtHorizontalScale}
              />
              <stop offset="100%" stopColor="#05070B" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width={1920} height={1080} fill="#06090E" />
          <rect width={1920} height={1080} fill="url(#blueBackupGlow)" />

          {/* Wall Digital Clock 03:32 -> 03:33 */}
          <g transform="translate(765, 130)">
            <rect
              x={0}
              y={0}
              width={390}
              height={116}
              rx={12}
              fill="#0A0B0F"
              stroke="#451215"
              strokeWidth={3}
            />
            <text
              x={195}
              y={84}
              textAnchor="middle"
              fill="#EF4444"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={74}
              fontWeight={900}
              letterSpacing="8"
            >
              {hudClock}
            </text>
          </g>

          {/* 3 Auxiliary Monitors -> Classic CRT Collapse */}
          <g transform="translate(220, 305)">
            {[0, 1, 2].map((idx) => {
              const mx = idx * 515;
              const screenW = 410 * crtHorizontalScale;
              const screenH = 248 * crtVerticalScale;
              const sx = 20 + (410 - screenW) / 2;
              const sy = 20 + (248 - screenH) / 2;
              return (
                <g key={idx} transform={`translate(${mx}, 0)`}>
                  <rect
                    x={0}
                    y={0}
                    width={450}
                    height={288}
                    rx={14}
                    fill="#0D1219"
                    stroke="#2A3748"
                    strokeWidth={6}
                  />
                  <rect
                    x={20}
                    y={20}
                    width={410}
                    height={248}
                    rx={4}
                    fill="#04070B"
                  />
                  {crtHorizontalScale > 0.005 ? (
                    <rect
                      x={sx}
                      y={sy}
                      width={Math.max(4, screenW)}
                      height={Math.max(4, screenH)}
                      rx={2}
                      fill={crtVerticalScale < 0.08 ? "#E0F2FE" : "#0EA5E9"}
                      fillOpacity={crtVerticalScale < 0.08 ? 0.95 : 0.72}
                    />
                  ) : null}
                  {crtVerticalScale > 0.4 ? (
                    <g opacity={0.65}>
                      <rect
                        x={44}
                        y={54}
                        width={160}
                        height={14}
                        rx={2}
                        fill="#BAE6FD"
                      />
                      <rect
                        x={44}
                        y={84}
                        width={290}
                        height={8}
                        rx={2}
                        fill="#7DD3FC"
                      />
                      <rect
                        x={44}
                        y={108}
                        width={220}
                        height={8}
                        rx={2}
                        fill="#7DD3FC"
                      />
                      <path
                        d="M 44 210 L 110 185 L 170 218 L 240 164 L 310 198 L 385 178"
                        fill="none"
                        stroke="#E0F2FE"
                        strokeWidth={3}
                      />
                    </g>
                  ) : null}
                  <rect x={196} y={288} width={58} height={36} fill="#1E293B" />
                  <rect
                    x={144}
                    y={322}
                    width={162}
                    height={14}
                    rx={4}
                    fill="#293548"
                  />
                </g>
              );
            })}
          </g>

          {/* Main Power Switch Box & Hand Pressing Button */}
          <g transform="translate(860, 695)">
            <rect
              x={0}
              y={0}
              width={200}
              height={130}
              rx={12}
              fill="#11161F"
              stroke="#334155"
              strokeWidth={4}
            />
            <text
              x={100}
              y={32}
              textAnchor="middle"
              fill="#94A3B8"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={14}
              fontWeight={700}
              letterSpacing="2"
            >
              MONITORES: {switchPressed ? "OFF" : "BAT"}
            </text>
            <circle
              cx={100}
              cy={78}
              r={28}
              fill={switchPressed ? "#450A0A" : "#D92B2B"}
              stroke="#111111"
              strokeWidth={5}
            />
            <circle
              cx={100}
              cy={78}
              r={switchPressed ? 18 : 22}
              fill={switchPressed ? "#7F1D1D" : "#EF4444"}
            />

            {progress >= 0.252 && progress <= 0.325 ? (
              <g transform={`translate(100, ${84 + handY})`}>
                <rect
                  x={-16}
                  y={0}
                  width={32}
                  height={110}
                  rx={14}
                  fill="#1E2631"
                  stroke="#111111"
                  strokeWidth={4}
                />
                <circle
                  cx={0}
                  cy={0}
                  r={18}
                  fill="#E2E8F0"
                  stroke="#111111"
                  strokeWidth={4}
                />
              </g>
            ) : null}
          </g>
        </svg>
      ) : null}

      {/* STAGE 2: Operator Sitting in Dark + Faceless Silhouette in Monitor Reflection (37.6% - 73.6%) */}
      {reflectionStageOpacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: reflectionStageOpacity,
          }}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <defs>
              <radialGradient id="redClockCast" cx="76%" cy="32%" r="52%">
                <stop offset="0%" stopColor="#D92B2B" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#040507" stopOpacity="0" />
              </radialGradient>
              <linearGradient
                id="glassReflect"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.09" />
                <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.02" />
                <stop offset="100%" stopColor="#EF4444" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            <rect width={1920} height={1080} fill="#040508" />
            <rect width={1920} height={1080} fill="url(#redClockCast)" />

            {/* Control Chair Silhouette */}
            <g transform="translate(215, 595)">
              <rect
                x={80}
                y={10}
                width={26}
                height={160}
                rx={8}
                fill="#141820"
                stroke="#0B0E14"
                strokeWidth={4}
              />
              <rect
                x={86}
                y={155}
                width={145}
                height={24}
                rx={8}
                fill="#141820"
                stroke="#0B0E14"
                strokeWidth={4}
              />
              <rect x={148} y={179} width={16} height={85} fill="#0F131A" />
              <rect x={100} y={260} width={116} height={14} rx={5} fill="#141820" />
            </g>

            {/* Powered-Off Black Central Monitor Glass Showing Reflection */}
            <g transform="translate(770, 185)">
              <rect
                x={0}
                y={0}
                width={920}
                height={575}
                rx={20}
                fill="#0D1117"
                stroke="#222B38"
                strokeWidth={8}
              />
              <rect
                x={28}
                y={28}
                width={864}
                height={519}
                rx={8}
                fill="#06080C"
              />
              <rect
                x={320}
                y={64}
                width={280}
                height={445}
                fill="#4C0D0F"
                fillOpacity={0.28}
              />
              <rect
                x={365}
                y={330}
                width={190}
                height={217}
                rx={16}
                fill="#0C0F14"
                stroke="#1E2530"
                strokeWidth={3}
              />

              {/* Tall Faceless Dark Silhouette standing behind chair */}
              <g transform="translate(460, 290)" opacity={silhouetteOpacity}>
                <ellipse
                  cx={0}
                  cy={-40}
                  rx={115}
                  ry={215}
                  fill="#DC2626"
                  fillOpacity={0.14}
                />
                <path
                  d="M -78 230 L -70 -50 C -68 -95, 68 -95, 70 -50 L 78 230 Z"
                  fill="#020305"
                  stroke="#3A1113"
                  strokeWidth={2}
                />
                <ellipse
                  cx={0}
                  cy={-136}
                  rx={38}
                  ry={52}
                  fill="#020305"
                  stroke="#4B1618"
                  strokeWidth={2}
                />
              </g>

              <rect
                x={28}
                y={28}
                width={864}
                height={519}
                rx={8}
                fill="url(#glassReflect)"
              />

              <text
                x={56}
                y={72}
                fill="#64748B"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={16}
                letterSpacing="3"
              >
                REFLEXO NO VIDRO DESLIGADO — MONITOR CENTRAL
              </text>

              <text
                x={856}
                y={522}
                textAnchor="end"
                fill="#EF4444"
                fillOpacity={0.85}
                fontFamily="'JetBrains Mono', monospace"
                fontSize={44}
                fontWeight={900}
                letterSpacing="5"
              >
                {hudClock}
              </text>
            </g>
          </svg>

          <div
            style={{
              position: "absolute",
              left: 255,
              top: 430,
            }}
          >
            <OperatorCharacter
              pose="sitting"
              facing="right"
              lighting="dark"
              scale={1.25}
            />
          </div>
        </div>
      ) : null}

      {/* STAGE 3: Radio Red Static Waves -> 03:37 Lights Return & Empty Room (73.6% - 100%) */}
      {radioFinaleOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: radioFinaleOpacity }}
        >
          <rect
            width={1920}
            height={1080}
            fill={monitorsTurnedBackOn ? "#0E1824" : "#050608"}
          />

          {/* Radio crackling with red static waves & eerie voice bubble */}
          {radioAlertOpacity > 0.01 ? (
            <g opacity={radioAlertOpacity}>
              <rect x={0} y={715} width={1920} height={365} fill="#090C12" />
              <line
                x1={0}
                y1={715}
                x2={1920}
                y2={715}
                stroke="#261316"
                strokeWidth={3}
              />

              {/* Jagged Red Static Waveform */}
              <path
                d={`M 180 510 ${Array.from({ length: 78 })
                  .map((_, i) => {
                    const x = 180 + i * 20;
                    const spike =
                      Math.sin(i * 1.9 + frame * 0.85) * 42 +
                      Math.cos(i * 3.7 - frame * 1.1) * 24;
                    return `L ${x} ${(510 + spike).toFixed(1)}`;
                  })
                  .join(" ")}`}
                fill="none"
                stroke="#D92B2B"
                strokeWidth={4}
                strokeOpacity={0.85}
              />

              {/* Desk Radio Transceiver (widened screen so RX // ESTÁTICA fits cleanly inside) */}
              <g transform="translate(825, 360)">
                <rect
                  x={178}
                  y={-110}
                  width={16}
                  height={124}
                  rx={5}
                  fill="#334155"
                  stroke="#111111"
                  strokeWidth={4}
                />
                <rect
                  x={10}
                  y={10}
                  width={250}
                  height={350}
                  rx={22}
                  fill="#141A23"
                  stroke="#381417"
                  strokeWidth={6}
                />
                <rect
                  x={32}
                  y={42}
                  width={206}
                  height={74}
                  rx={8}
                  fill="#2A080A"
                  stroke="#EF4444"
                  strokeWidth={3}
                />
                <text
                  x={135}
                  y={87}
                  textAnchor="middle"
                  fill="#FF4A4A"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={20}
                  fontWeight={900}
                  letterSpacing="1"
                >
                  RX // ESTÁTICA
                </text>
                {[150, 174, 198, 222, 246].map((gy) => (
                  <line
                    key={gy}
                    x1={52}
                    y1={gy}
                    x2={218}
                    y2={gy}
                    stroke="#0A0D12"
                    strokeWidth={9}
                    strokeLinecap="round"
                  />
                ))}
                <circle
                  cx={66}
                  cy={306}
                  r={11}
                  fill="#EF4444"
                  opacity={Math.sin(frame * 0.4) > 0 ? 1 : 0.3}
                />
              </g>

              {/* Eerie Speech Bubble appearing right on "Ei... você ainda está aí?" */}
              {voiceBubblePop > 0.01 ? (
                <g transform="translate(960, 215)" opacity={voiceBubblePop}>
                  <rect
                    x={-360}
                    y={-52}
                    width={720}
                    height={104}
                    rx={16}
                    fill="#1C0608"
                    stroke="#EF4444"
                    strokeWidth={4}
                  />
                  <text
                    x={0}
                    y={12}
                    textAnchor="middle"
                    fill="#FECACA"
                    fontFamily="'Inter', sans-serif"
                    fontSize={36}
                    fontWeight={800}
                    fontStyle="italic"
                  >
                    “Ei... você ainda está aí?”
                  </text>
                </g>
              ) : null}
            </g>
          ) : null}

          {/* At 03:37: Monitors Back On + Reflection Showing Empty Room */}
          {monitorsTurnedBackOn ? (
            <g opacity={lightsRestoreGlow}>
              <defs>
                <radialGradient id="restoreBlue" cx="50%" cy="46%" r="60%">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0E1824" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width={1920} height={1080} fill="url(#restoreBlue)" />

              <g transform="translate(765, 132)">
                <rect
                  x={0}
                  y={0}
                  width={390}
                  height={104}
                  rx={12}
                  fill="#09131F"
                  stroke="#38BDF8"
                  strokeWidth={3}
                />
                <text
                  x={195}
                  y={74}
                  textAnchor="middle"
                  fill="#7DD3FC"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={68}
                  fontWeight={900}
                  letterSpacing="8"
                >
                  03:37
                </text>
              </g>

              <g transform="translate(460, 275)">
                <rect
                  x={0}
                  y={0}
                  width={1000}
                  height={540}
                  rx={18}
                  fill="#111C2A"
                  stroke="#38BDF8"
                  strokeWidth={5}
                />
                <rect
                  x={26}
                  y={26}
                  width={948}
                  height={488}
                  rx={6}
                  fill="#0D1926"
                />

                <rect x={360} y={54} width={280} height={430} fill="#142538" />
                <line
                  x1={360}
                  y1={484}
                  x2={640}
                  y2={484}
                  stroke="#334155"
                  strokeWidth={4}
                />
                <rect
                  x={420}
                  y={320}
                  width={160}
                  height={164}
                  rx={14}
                  fill="#1C2E42"
                  stroke="#38BDF8"
                  strokeOpacity={0.35}
                  strokeWidth={3}
                />

                <text
                  x={500}
                  y={210}
                  textAnchor="middle"
                  fill="#BAE6FD"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={28}
                  fontWeight={800}
                  letterSpacing="5"
                >
                  SALA VAZIA
                </text>
                <text
                  x={500}
                  y={254}
                  textAnchor="middle"
                  fill="#64748B"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={18}
                  letterSpacing="3"
                >
                  NENHUMA PRESENÇA DETECTADA
                </text>
              </g>
            </g>
          ) : null}
        </svg>
      ) : null}
    </CinematicFrame>
  );
};
