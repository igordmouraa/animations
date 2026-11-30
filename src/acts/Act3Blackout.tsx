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

const act3Data = narrationScripts[2];
const BREATH_FRAMES = 15;

// Exact knock offsets inside door_knocks_3_2.mp3 (seconds)
const KNOCK_OFFSETS_SEC = [0.1, 0.55, 1.0, 2.1, 2.55];

const formatMinutesAsClock = (totalMinutes: number): string => {
  const clamped = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(clamped / 60) % 24;
  const mins = clamped % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
};

export const Act3Blackout: React.FC<ActProps> = ({ actDurationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: compositionDuration } = useVideoConfig();
  const totalFrames = actDurationInFrames ?? compositionDuration;
  const audioFrames = Math.max(1, totalFrames - BREATH_FRAMES);
  const progress = Math.max(0, Math.min(1, frame / audioFrames));

  const subtitleText = getActiveSubtitle(act3Data.subtitles, progress);

  // Word-synced timeline for Act 3 (78.02s narration):
  // 0.000 - 0.188: Gauges green nominal, clock 00:15 -> 02:41 (transformer hum playing)
  // 0.188 - 0.436: SUDDEN BLACKOUT ("Às duas e quarenta e um, os ponteiros despencam para zero")
  // 0.436 - 0.782: Floor plan footsteps (0.440..0.548) + 3+2 knocks (0.558..0.625) + muffled voice (0.706..0.778)
  // 0.782 - 1.000: Operator reaching handle (0.785..0.865) -> Rule 1 pocket zoom (0.870..0.945) -> retreat (0.945..1.00)

  const blackoutFrame = Math.round(audioFrames * 0.19);
  const isBlackout = frame >= blackoutFrame;
  const backgroundColor = isBlackout ? "#2A0808" : "#0D0F12";

  const clockMinutes = interpolate(progress, [0, 0.185], [15, 161], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const hudClock = isBlackout
    ? progress > 0.78
      ? "02:42"
      : "02:41"
    : formatMinutesAsClock(clockMinutes);

  const gaugesOpacity = interpolate(
    progress,
    [0, 0.015, 0.425, 0.442],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const blueprintOpacity = interpolate(
    progress,
    [0.432, 0.448, 0.775, 0.79],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const doorSceneOpacity = interpolate(progress, [0.78, 0.796, 1], [0, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Analog needle drop (<1s = 22 frames) synced to blackoutFrame
  const dropProgress = interpolate(
    frame,
    [blackoutFrame, blackoutFrame + 22],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.exp),
    },
  );
  const emergencyPulse = 0.55 + Math.sin(frame * 0.16) * 0.35;

  // Footsteps SFX + 9 dots synced 1:1 (every 0.88s starting at footstepsStartFrame)
  const footstepsStartFrame = Math.round(audioFrames * 0.44);
  const footstepCount = 9;
  const elapsedFootstepSec = (frame - footstepsStartFrame) / fps;

  // 3+2 Knocks SFX + visual rings synced to exact audio hit times
  const knocksStartFrame = Math.round(audioFrames * 0.558);
  const elapsedKnockSec = (frame - knocksStartFrame) / fps;

  const voiceBubbleOpacity = interpolate(
    progress,
    [0.706, 0.72, 0.774, 0.786],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Stage 4: Operator reaching -> Rule 1 pocket card -> silent retreat
  const operatorX = interpolate(
    progress,
    [0.784, 0.852, 0.935, 0.992],
    [795, 945, 945, 600],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    },
  );
  const operatorOpacity = interpolate(progress, [0.935, 0.995], [1, 0.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pocketCardOpacity = interpolate(
    progress,
    [0.87, 0.888, 0.948, 0.968],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const pocketCardScale = interpolate(progress, [0.87, 0.9], [0.75, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });

  const gauges = [
    { label: "TENSÃO KV", nominalAngle: 28, phase: 0.35, unit: "13.8 kV" },
    { label: "FREQUÊNCIA", nominalAngle: 14, phase: 0.42, unit: "60.0 Hz" },
    { label: "TEMP. ÓLEO", nominalAngle: 34, phase: 0.28, unit: "64 °C" },
  ];

  return (
    <CinematicFrame
      clockText={hudClock}
      subtitleText={subtitleText}
      backgroundColor={backgroundColor}
      accentColor={isBlackout ? "#EF4444" : "#2EA043"}
      actLabel="ATO 03"
    >
      {/* Main Narration */}
      <Audio src={staticFile(act3Data.audioFile)} volume={1} />

      {/* SFX: 60Hz Transformer hum dies instantly at blackoutFrame */}
      <Sequence durationInFrames={Math.max(1, blackoutFrame)}>
        <Audio
          src={staticFile("audio/sfx/ambient_hum.mp3")}
          volume={0.18}
          loop
        />
      </Sequence>

      {/* SFX: Sudden breaker trip & power-down whine at 02:41 */}
      <Sequence from={blackoutFrame} durationInFrames={90}>
        <Audio src={staticFile("audio/sfx/power_blackout.mp3")} volume={0.72} />
      </Sequence>

      {/* SFX: Eerie low suspense drone after blackout */}
      <Sequence from={blackoutFrame + 45}>
        <Audio
          src={staticFile("audio/sfx/suspense_drone.mp3")}
          volume={0.16}
          loop
        />
      </Sequence>

      {/* SFX: Heavy slow footsteps down metallic corridor (9 steps synced to blueprint dots) */}
      <Sequence from={footstepsStartFrame} durationInFrames={265}>
        <Audio
          src={staticFile("audio/sfx/metal_footsteps.mp3")}
          volume={0.68}
        />
      </Sequence>

      {/* SFX: 3 firm knocks + pause + 2 firm knocks on steel door */}
      <Sequence from={knocksStartFrame} durationInFrames={135}>
        <Audio
          src={staticFile("audio/sfx/door_knocks_3_2.mp3")}
          volume={0.78}
        />
      </Sequence>

      {/* STAGE 1 & 2: 3 Analog Gauges Panel -> Sudden Blackout to #2A0808 (0% - 43.6%) */}
      {gaugesOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: gaugesOpacity }}
        >
          <defs>
            <radialGradient id="emergencyBeacon" cx="50%" cy="10%" r="75%">
              <stop
                offset="0%"
                stopColor="#EF4444"
                stopOpacity={emergencyPulse * 0.45}
              />
              <stop offset="100%" stopColor="#2A0808" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect
            width={1920}
            height={1080}
            fill={isBlackout ? "#2A0808" : "#0D0F12"}
          />
          {isBlackout ? (
            <rect width={1920} height={1080} fill="url(#emergencyBeacon)" />
          ) : null}

          {/* Overhead ceiling fluorescent / emergency lamp bar (positioned cleanly below HUD) */}
          <g transform="translate(660, 148)">
            <rect
              x={0}
              y={0}
              width={600}
              height={16}
              rx={8}
              fill={isBlackout ? "#3B0E0E" : "#E2E8F0"}
            />
            {isBlackout ? (
              <circle
                cx={300}
                cy={8}
                r={13}
                fill="#FF2E2E"
                opacity={emergencyPulse}
              />
            ) : null}
          </g>

          {/* Main Control Console Chassis */}
          <g transform="translate(210, 215)">
            <rect
              x={0}
              y={0}
              width={1500}
              height={590}
              rx={18}
              fill={isBlackout ? "#1A0708" : "#151B23"}
              stroke={isBlackout ? "#7F1D1D" : "#2D394B"}
              strokeWidth={4}
            />

            <rect
              x={30}
              y={26}
              width={1440}
              height={62}
              rx={8}
              fill={isBlackout ? "#2C0A0C" : "#0E131A"}
              stroke={isBlackout ? "#DC2626" : "#243041"}
              strokeWidth={2}
            />
            <text
              x={64}
              y={65}
              fill={isBlackout ? "#FCA5A5" : "#CBD5E1"}
              fontFamily="'JetBrains Mono', monospace"
              fontSize={22}
              fontWeight={800}
              letterSpacing="2.5"
            >
              {isBlackout
                ? "ALERTA CRÍTICO // GERADOR PRINCIPAL: 0.0 V — LUZ DE EMERGÊNCIA"
                : "PAINEL DE TENSÃO — TRANSFORMADORES 01–03 // OPERAÇÃO NOMINAL"}
            </text>
            <circle
              cx={1432}
              cy={57}
              r={11}
              fill={isBlackout ? "#EF4444" : "#2EA043"}
              opacity={isBlackout ? emergencyPulse : 1}
            />

            {gauges.map((gauge, index) => {
              const cx = 270 + index * 480;
              const cy = 340;
              const jitter = isBlackout
                ? 0
                : Math.sin(frame * gauge.phase + index * 2.1) * 5.5;
              const needleAngle = interpolate(
                dropProgress,
                [0, 1],
                [gauge.nominalAngle + jitter, -118],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
              );

              return (
                <g key={gauge.label} transform={`translate(${cx}, ${cy})`}>
                  <circle
                    cx={0}
                    cy={0}
                    r={178}
                    fill={isBlackout ? "#120506" : "#0B0F15"}
                    stroke={isBlackout ? "#991B1B" : "#334155"}
                    strokeWidth={8}
                  />
                  <path
                    d="M -25 -140 A 142 142 0 0 1 118 -80"
                    fill="none"
                    stroke={isBlackout ? "#451A1A" : "#2EA043"}
                    strokeWidth={16}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 124 -70 A 142 142 0 0 1 138 30"
                    fill="none"
                    stroke="#D92B2B"
                    strokeWidth={16}
                    strokeLinecap="round"
                    opacity={isBlackout ? 0.9 : 0.45}
                  />

                  {Array.from({ length: 13 }).map((_, t) => {
                    const deg = -120 + t * 20;
                    const rad = ((deg - 90) * Math.PI) / 180;
                    const x1 = Math.cos(rad) * 124;
                    const y1 = Math.sin(rad) * 124;
                    const x2 = Math.cos(rad) * 144;
                    const y2 = Math.sin(rad) * 144;
                    return (
                      <line
                        key={t}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={isBlackout ? "#7F1D1D" : "#64748B"}
                        strokeWidth={t % 3 === 0 ? 4 : 2}
                      />
                    );
                  })}

                  <text
                    x={0}
                    y={-56}
                    textAnchor="middle"
                    fill={isBlackout ? "#FCA5A5" : "#94A3B8"}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={18}
                    fontWeight={700}
                    letterSpacing="2"
                  >
                    {gauge.label}
                  </text>

                  <rect
                    x={-68}
                    y={66}
                    width={136}
                    height={38}
                    rx={6}
                    fill="#05070A"
                    stroke={isBlackout ? "#DC2626" : "#2EA043"}
                    strokeWidth={2}
                  />
                  <text
                    x={0}
                    y={92}
                    textAnchor="middle"
                    fill={isBlackout ? "#EF4444" : "#4ADE80"}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize={22}
                    fontWeight={800}
                  >
                    {isBlackout ? "0.0" : gauge.unit}
                  </text>

                  <g transform={`rotate(${needleAngle})`}>
                    <polygon points="-5,14 5,14 2,-124 -2,-124" fill="#EF4444" />
                    <circle
                      cx={0}
                      cy={0}
                      r={14}
                      fill="#CBD5E1"
                      stroke="#111111"
                      strokeWidth={4}
                    />
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      ) : null}

      {/* STAGE 3: Substation Blueprint with Footsteps & 3+2 Knock Soundwaves (43.6% - 78.2%) */}
      {blueprintOpacity > 0.01 ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: blueprintOpacity }}
        >
          <rect width={1920} height={1080} fill="#1E0607" />

          <defs>
            <pattern
              id="redBlueprintGrid"
              width="44"
              height="44"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 44 0 L 0 0 0 44"
                fill="none"
                stroke="#5A1517"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect
            width={1920}
            height={1080}
            fill="url(#redBlueprintGrid)"
            opacity={0.55}
          />

          <text
            x={210}
            y={186}
            fill="#FCA5A5"
            fontFamily="'JetBrains Mono', monospace"
            fontSize={20}
            fontWeight={800}
            letterSpacing="4"
          >
            PLANTA BAIXA // SENSOR DE MOVIMENTO — CORREDOR METÁLICO
          </text>

          <g
            transform="translate(210, 220)"
            stroke="#DC2626"
            strokeWidth={5}
            fill="none"
          >
            <rect
              x={0}
              y={200}
              width={860}
              height={220}
              fill="#2A090B"
              fillOpacity={0.7}
            />
            <text
              x={380}
              y={246}
              textAnchor="middle"
              fill="#F87171"
              stroke="none"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={20}
              fontWeight={700}
              letterSpacing="3"
            >
              CORREDOR METÁLICO
            </text>

            <rect
              x={860}
              y={40}
              width={640}
              height={540}
              fill="#140405"
              fillOpacity={0.85}
            />
            <text
              x={1180}
              y={96}
              textAnchor="middle"
              fill="#FCA5A5"
              stroke="none"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={24}
              fontWeight={800}
              letterSpacing="3"
            >
              SALA DE CONTROLE
            </text>

            <rect
              x={1120}
              y={210}
              width={260}
              height={190}
              rx={8}
              fill="#2B0B0D"
              stroke="#7F1D1D"
              strokeWidth={3}
            />
            <circle
              cx={1045}
              cy={310}
              r={14}
              fill="#38BDF8"
              stroke="#FFFFFF"
              strokeWidth={3}
            />
            <text
              x={1045}
              y={352}
              textAnchor="middle"
              fill="#BAE6FD"
              stroke="none"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={16}
              fontWeight={700}
            >
              OP-07 (VOCÊ)
            </text>

            {/* Heavy Steel Door SETOR C */}
            <line
              x1={860}
              y1={245}
              x2={860}
              y2={375}
              stroke="#FF4545"
              strokeWidth={12}
            />
            <rect
              x={760}
              y={144}
              width={200}
              height={42}
              rx={6}
              fill="#450A0A"
              stroke="#EF4444"
              strokeWidth={2}
            />
            <text
              x={860}
              y={171}
              textAnchor="middle"
              fill="#FFFFFF"
              stroke="none"
              fontFamily="'JetBrains Mono', monospace"
              fontSize={18}
              fontWeight={800}
            >
              PORTA SETOR C
            </text>

            {/* 9 Advancing Footstep Dots synced 1:1 to metal_footsteps.mp3 (0.20s + idx * 0.88s) */}
            {Array.from({ length: footstepCount }).map((_, idx) => {
              const stepTimeSec = 0.2 + idx * 0.88;
              const stepAgeSec = elapsedFootstepSec - stepTimeSec;
              if (stepAgeSec < 0) {
                return null;
              }
              const stepOpacity = interpolate(
                stepAgeSec,
                [0, 0.12, 3.8],
                [0, 1, 0.34],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
              );
              const fx = 90 + idx * 86;
              const fy = 310 + (idx % 2 === 0 ? -18 : 18);
              return (
                <g key={idx} opacity={stepOpacity}>
                  <ellipse
                    cx={fx}
                    cy={fy}
                    rx={14}
                    ry={9}
                    fill="#FF4D4D"
                    stroke="none"
                  />
                  {idx === footstepCount - 1 ? (
                    <circle
                      cx={fx}
                      cy={fy}
                      r={24 + Math.sin(frame * 0.25) * 4}
                      stroke="#FF4D4D"
                      strokeWidth={2.5}
                      fill="none"
                    />
                  ) : null}
                </g>
              );
            })}

            {/* Visual Sound Waves synced 1:1 to door_knocks_3_2.mp3 */}
            {KNOCK_OFFSETS_SEC.map((ktSec, idx) => {
              const dtSec = elapsedKnockSec - ktSec;
              if (dtSec < 0 || dtSec > 0.72) {
                return null;
              }
              const waveP = dtSec / 0.72;
              const radius = 22 + waveP * 220;
              const op = (1 - waveP) * 0.95;
              return (
                <g
                  key={`knock-${idx}`}
                  transform="translate(860, 310)"
                  opacity={op}
                >
                  <circle
                    cx={0}
                    cy={0}
                    r={radius}
                    stroke="#FF5A5A"
                    strokeWidth={5}
                    fill="none"
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={radius * 0.65}
                    stroke="#FCA5A5"
                    strokeWidth={3}
                    fill="none"
                  />
                </g>
              );
            })}

            {/* Knock pattern indicator HUD (updates progressively as each knock hits!) */}
            {elapsedKnockSec >= 0.08 && voiceBubbleOpacity < 0.1 ? (
              <g transform="translate(860, 470)">
                <rect
                  x={-180}
                  y={-28}
                  width={360}
                  height={56}
                  rx={8}
                  fill="#3B080A"
                  stroke="#EF4444"
                  strokeWidth={2}
                />
                <text
                  x={0}
                  y={7}
                  textAnchor="middle"
                  fill="#FECACA"
                  stroke="none"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={20}
                  fontWeight={800}
                  letterSpacing="2"
                >
                  {elapsedKnockSec < 0.55
                    ? "BATIDAS: •"
                    : elapsedKnockSec < 1.0
                      ? "BATIDAS: • •"
                      : elapsedKnockSec < 2.1
                        ? "BATIDAS: • • •"
                        : elapsedKnockSec < 2.55
                          ? "BATIDAS: • • •  —  •"
                          : "BATIDAS: • • •  —  • •"}
                </text>
              </g>
            ) : null}

            {/* Muffled Voice Callout Bubble (widened to 720px so text fits with padding) */}
            {voiceBubbleOpacity > 0.01 ? (
              <g transform="translate(520, 488)" opacity={voiceBubbleOpacity}>
                <rect
                  x={-360}
                  y={-36}
                  width={720}
                  height={72}
                  rx={12}
                  fill="#0D0405"
                  stroke="#EF4444"
                  strokeWidth={3}
                />
                <text
                  x={0}
                  y={8}
                  textAnchor="middle"
                  fill="#FECACA"
                  stroke="none"
                  fontFamily="'Inter', sans-serif"
                  fontSize={22}
                  fontWeight={700}
                  fontStyle="italic"
                >
                  “Abre aqui, esqueci minha prancheta na sala.”
                </text>
              </g>
            ) : null}
          </g>
        </svg>
      ) : null}

      {/* STAGE 4: Operator Reaching for Setor C Handle -> Rule 1 Pocket Card -> Retreat (78.2% - 100%) */}
      {doorSceneOpacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: doorSceneOpacity,
          }}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <defs>
              <radialGradient id="redDoorLight" cx="76%" cy="22%" r="70%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#120304" stopOpacity="1" />
              </radialGradient>
              <linearGradient
                id="leftShadowFade"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#050102" stopOpacity="0.92" />
                <stop offset="55%" stopColor="#080203" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#080203" stopOpacity="0" />
              </linearGradient>
            </defs>

            <rect width={1920} height={1080} fill="url(#redDoorLight)" />
            <rect x={0} y={810} width={1920} height={270} fill="#140405" />
            <line
              x1={0}
              y1={810}
              x2={1920}
              y2={810}
              stroke="#5C1315"
              strokeWidth={4}
            />

            {/* Heavy Steel Door SETOR C */}
            <g transform="translate(1265, 195)">
              <rect
                x={-24}
                y={-20}
                width={388}
                height={635}
                fill="#1C0607"
                stroke="#4C1113"
                strokeWidth={5}
              />
              <rect
                x={0}
                y={0}
                width={340}
                height={615}
                fill="#290B0D"
                stroke="#111111"
                strokeWidth={6}
              />
              <rect
                x={44}
                y={60}
                width={252}
                height={68}
                rx={4}
                fill="#160405"
                stroke="#DC2626"
                strokeWidth={3}
              />
              <text
                x={170}
                y={106}
                textAnchor="middle"
                fill="#FECACA"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={34}
                fontWeight={900}
                letterSpacing="4"
              >
                SETOR C
              </text>
              <rect
                x={26}
                y={332}
                width={20}
                height={74}
                rx={4}
                fill="#64748B"
                stroke="#111111"
                strokeWidth={3}
              />
              <rect
                x={-16}
                y={356}
                width={58}
                height={18}
                rx={6}
                fill="#CBD5E1"
                stroke="#111111"
                strokeWidth={4}
              />
            </g>

            {/* Smooth shadow gradient on left for retreat */}
            <rect
              x={0}
              y={0}
              width={860}
              height={1080}
              fill="url(#leftShadowFade)"
            />
          </svg>

          <div
            style={{
              position: "absolute",
              left: operatorX,
              top: 390,
              opacity: operatorOpacity,
            }}
          >
            <OperatorCharacter
              pose={progress < 0.935 ? "reaching" : "idle"}
              facing="right"
              lighting="emergency"
              scale={1.26}
            />
          </div>

          {/* Zoom Callout Inset: Laminated Rule 1 Card in Pocket */}
          {pocketCardOpacity > 0.01 ? (
            <svg
              width={1920}
              height={1080}
              viewBox="0 0 1920 1080"
              style={{
                position: "absolute",
                inset: 0,
                opacity: pocketCardOpacity,
                pointerEvents: "none",
              }}
            >
              <g transform={`translate(450, 390) scale(${pocketCardScale})`}>
                <rect
                  x={-230}
                  y={-130}
                  width={460}
                  height={260}
                  rx={14}
                  fill="#0B0405"
                  stroke="#EF4444"
                  strokeWidth={4}
                />
                <rect
                  x={-212}
                  y={-112}
                  width={424}
                  height={224}
                  rx={8}
                  fill="#E5E9F0"
                />
                <text
                  x={0}
                  y={-64}
                  textAnchor="middle"
                  fill="#D92B2B"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={21}
                  fontWeight={900}
                  letterSpacing="2"
                >
                  REGRA 01 — FOLHA NO BOLSO
                </text>
                <line
                  x1={-175}
                  y1={-42}
                  x2={175}
                  y2={-42}
                  stroke="#111111"
                  strokeWidth={2.5}
                />
                <text
                  x={0}
                  y={8}
                  textAnchor="middle"
                  fill="#111111"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={25}
                  fontWeight={900}
                >
                  NUNCA ABRA A PORTA
                </text>
                <text
                  x={0}
                  y={48}
                  textAnchor="middle"
                  fill="#111111"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={25}
                  fontWeight={900}
                >
                  DO SETOR C
                </text>
                <text
                  x={0}
                  y={90}
                  textAnchor="middle"
                  fill="#B91C1C"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={16}
                  fontWeight={700}
                >
                  SUPERVISOR SAIU HÁ 3 HORAS
                </text>
              </g>
            </svg>
          ) : null}
        </div>
      ) : null}
    </CinematicFrame>
  );
};
