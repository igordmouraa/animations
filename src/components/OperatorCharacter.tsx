import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export type OperatorPose = "idle" | "walking" | "reaching" | "sitting";
export type OperatorFacing = "left" | "right";
export type OperatorLighting = "normal" | "emergency" | "dark";

export type OperatorCharacterProps = {
  readonly pose: OperatorPose;
  readonly facing?: OperatorFacing;
  readonly lighting: OperatorLighting;
  readonly scale?: number;
  readonly style?: React.CSSProperties;
  readonly showHeadlampBeam?: boolean;
};

type LightingPalette = {
  readonly headFill: string;
  readonly headShade: string;
  readonly helmetFill: string;
  readonly helmetShade: string;
  readonly uniformFill: string;
  readonly uniformAccent: string;
  readonly limbStroke: string;
  readonly rimStroke: string;
  readonly headlampGlow: string;
};

const lightingPalettes: Record<OperatorLighting, LightingPalette> = {
  normal: {
    headFill: "#F5F7FA",
    headShade: "#D9E1EC",
    helmetFill: "#F2C12E",
    helmetShade: "#C89612",
    uniformFill: "#1E2631",
    uniformAccent: "#38475B",
    limbStroke: "#141921",
    rimStroke: "rgba(255, 255, 255, 0.22)",
    headlampGlow: "#FFF4C2",
  },
  emergency: {
    headFill: "#E8B7B7",
    headShade: "#A45252",
    helmetFill: "#D98A2B",
    helmetShade: "#8F4712",
    uniformFill: "#241114",
    uniformAccent: "#541A1D",
    limbStroke: "#17090B",
    rimStroke: "rgba(255, 72, 72, 0.55)",
    headlampGlow: "#FFD2B8",
  },
  dark: {
    headFill: "#9DA7B8",
    headShade: "#465063",
    helmetFill: "#8F7420",
    helmetShade: "#4D3D0F",
    uniformFill: "#0E1218",
    uniformAccent: "#1B2430",
    limbStroke: "#090B0F",
    rimStroke: "rgba(217, 43, 43, 0.45)",
    headlampGlow: "#E2ECFF",
  },
};

export const OperatorCharacter: React.FC<OperatorCharacterProps> = ({
  pose,
  facing = "right",
  lighting,
  scale = 1,
  style,
  showHeadlampBeam = false,
}) => {
  const frame = useCurrentFrame();
  const palette = lightingPalettes[lighting];

  // Procedural blink every ~105 frames
  const blinkCycle = frame % 105;
  const eyeScaleY =
    blinkCycle >= 96 && blinkCycle <= 100
      ? interpolate(blinkCycle, [96, 98, 100], [1, 0.08, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  // Subtle breathing motion
  const breathY = Math.sin(frame * 0.08) * 2.2;
  const walkPhase = pose === "walking" ? Math.sin(frame * 0.24) : 0;
  const walkBob = pose === "walking" ? Math.abs(Math.cos(frame * 0.24)) * -6 : 0;

  const torsoLean =
    pose === "reaching" ? 8 : pose === "sitting" ? 6 : pose === "walking" ? 4 : 0;
  const headY = (pose === "sitting" ? 114 : 92) + breathY + walkBob;
  const shoulderY = (pose === "sitting" ? 164 : 144) + breathY + walkBob;
  const hipY = (pose === "sitting" ? 248 : 238) + walkBob;

  // Arm endpoints
  const frontHandX =
    pose === "reaching"
      ? 238
      : pose === "sitting"
        ? 188
        : pose === "walking"
          ? 150 + walkPhase * 34
          : 158;
  const frontHandY =
    pose === "reaching"
      ? 148 + breathY
      : pose === "sitting"
        ? 226 + breathY
        : pose === "walking"
          ? 216 - Math.abs(walkPhase) * 8
          : 224 + breathY;

  const frontElbowX =
    pose === "reaching" ? 186 : pose === "sitting" ? 160 : 148 + walkPhase * 16;
  const frontElbowY =
    pose === "reaching" ? 156 : pose === "sitting" ? 214 : 186;

  const backHandX =
    pose === "reaching"
      ? 92
      : pose === "sitting"
        ? 166
        : pose === "walking"
          ? 114 - walkPhase * 34
          : 102;
  const backHandY =
    pose === "reaching"
      ? 214 + breathY
      : pose === "sitting"
        ? 230 + breathY
        : pose === "walking"
          ? 216 - Math.abs(walkPhase) * 8
          : 224 + breathY;

  const backElbowX = pose === "sitting" ? 142 : 108 - walkPhase * 16;
  const backElbowY = pose === "sitting" ? 212 : 186;

  // Leg coordinates
  const frontKneeX =
    pose === "sitting" ? 196 : 146 + walkPhase * 22 + (pose === "reaching" ? 14 : 0);
  const frontKneeY = pose === "sitting" ? 250 : 292;
  const frontFootX =
    pose === "sitting" ? 196 : 152 + walkPhase * 38 + (pose === "reaching" ? 24 : 0);
  const frontFootY = pose === "sitting" ? 334 : 344;

  const backKneeX =
    pose === "sitting" ? 176 : 114 - walkPhase * 22 - (pose === "reaching" ? 10 : 0);
  const backKneeY = pose === "sitting" ? 254 : 292;
  const backFootX =
    pose === "sitting" ? 176 : 108 - walkPhase * 38 - (pose === "reaching" ? 16 : 0);
  const backFootY = pose === "sitting" ? 334 : 344;

  const flipTransform = facing === "left" ? "translate(260 0) scale(-1 1)" : undefined;
  const eyeRadiusY = lighting === "dark" ? 5.6 : 4.8;
  const browTilt = lighting === "emergency" || lighting === "dark" ? 3.5 : 0;

  return (
    <svg
      width={260 * scale}
      height={360 * scale}
      viewBox="0 0 260 360"
      fill="none"
      style={{
        overflow: "visible",
        ...style,
      }}
    >
      <defs>
        <linearGradient id={`beam-${lighting}`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor={palette.headlampGlow} stopOpacity="0.42" />
          <stop offset="100%" stopColor={palette.headlampGlow} stopOpacity="0" />
        </linearGradient>
      </defs>

      <g transform={flipTransform}>
        {/* Ground shadow */}
        <ellipse
          cx={pose === "sitting" ? 156 : 132}
          cy={348}
          rx={pose === "sitting" ? 64 : 52}
          ry={10}
          fill="#000000"
          fillOpacity={lighting === "dark" ? 0.65 : 0.45}
        />

        {/* Back Arm */}
        <path
          d={`M ${124 + torsoLean * 0.5} ${shoulderY + 8} Q ${backElbowX} ${backElbowY} ${backHandX} ${backHandY}`}
          stroke="#111111"
          strokeWidth={17}
          strokeLinecap="round"
        />
        <path
          d={`M ${124 + torsoLean * 0.5} ${shoulderY + 8} Q ${backElbowX} ${backElbowY} ${backHandX} ${backHandY}`}
          stroke={palette.uniformFill}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <circle
          cx={backHandX}
          cy={backHandY}
          r={7.5}
          fill={palette.headFill}
          stroke="#111111"
          strokeWidth={3.5}
        />

        {/* Back Leg */}
        <path
          d={`M 122 ${hipY} L ${backKneeX} ${backKneeY} L ${backFootX} ${backFootY}`}
          stroke="#111111"
          strokeWidth={19}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M 122 ${hipY} L ${backKneeX} ${backKneeY} L ${backFootX} ${backFootY}`}
          stroke={palette.limbStroke}
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${backFootX - 6} ${backFootY} L ${backFootX + 18} ${backFootY}`}
          stroke="#111111"
          strokeWidth={11}
          strokeLinecap="round"
        />

        {/* Front Leg */}
        <path
          d={`M 138 ${hipY} L ${frontKneeX} ${frontKneeY} L ${frontFootX} ${frontFootY}`}
          stroke="#111111"
          strokeWidth={19}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M 138 ${hipY} L ${frontKneeX} ${frontKneeY} L ${frontFootX} ${frontFootY}`}
          stroke={palette.uniformFill}
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${frontFootX - 6} ${frontFootY} L ${frontFootX + 20} ${frontFootY}`}
          stroke="#111111"
          strokeWidth={11}
          strokeLinecap="round"
        />

        {/* Uniform Torso */}
        <g transform={`rotate(${torsoLean} 130 ${hipY})`}>
          <path
            d={`M 104 ${shoulderY + 4} C 104 ${shoulderY - 8}, 156 ${shoulderY - 8}, 156 ${shoulderY + 4} L 152 ${hipY + 4} C 152 ${hipY + 12}, 108 ${hipY + 12}, 108 ${hipY + 4} Z`}
            fill={palette.uniformFill}
            stroke="#111111"
            strokeWidth={5}
            strokeLinejoin="round"
          />
          {/* High-visibility reflective chest stripe */}
          <rect
            x={108}
            y={shoulderY + 48}
            width={44}
            height={10}
            rx={2}
            fill={palette.uniformAccent}
            stroke="#111111"
            strokeWidth={2}
          />
          {/* Collar / Zipper line */}
          <line
            x1={132}
            y1={shoulderY}
            x2={132}
            y2={hipY + 4}
            stroke="#111111"
            strokeWidth={3}
          />
          {/* Pocket ID badge */}
          <rect
            x={137}
            y={shoulderY + 20}
            width={13}
            height={16}
            rx={2}
            fill="#CBD5E1"
            stroke="#111111"
            strokeWidth={2}
          />
          {/* Utility belt */}
          <rect
            x={106}
            y={hipY - 12}
            width={48}
            height={12}
            rx={3}
            fill="#111111"
          />
          <rect
            x={126}
            y={hipY - 10}
            width={10}
            height={8}
            rx={1.5}
            fill="#64748B"
          />
          {/* Subtle rim highlight */}
          <path
            d={`M 154 ${shoulderY + 8} L 150 ${hipY}`}
            stroke={palette.rimStroke}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </g>

        {/* Neck */}
        <rect
          x={124 + torsoLean * 0.7}
          y={headY + 26}
          width={14}
          height={18}
          rx={5}
          fill={palette.headShade}
          stroke="#111111"
          strokeWidth={4}
        />

        {/* Head (Evolved white stickman head with crisp #111 outline) */}
        <g transform={`translate(${torsoLean * 0.9}, ${headY})`}>
          {/* Volumetric headlamp beam if enabled */}
          {showHeadlampBeam ? (
            <polygon
              points="168,-14 390,-74 390,52 168,-4"
              fill={`url(#beam-${lighting})`}
            />
          ) : null}

          <circle
            cx={131}
            cy={0}
            r={34}
            fill={palette.headFill}
            stroke="#111111"
            strokeWidth={5}
          />
          {/* Side shadow crescent for subtle 2D depth */}
          <path
            d="M 103 -18 A 32 32 0 0 0 116 30 A 28 32 0 0 1 103 -18 Z"
            fill={palette.headShade}
            opacity={0.75}
          />

          {/* Expressive Eyes with procedural blink */}
          <g transform={`translate(0, 2)`}>
            <ellipse
              cx={135}
              cy={0}
              rx={3.6}
              ry={eyeRadiusY * eyeScaleY}
              fill="#111111"
            />
            <ellipse
              cx={152}
              cy={0}
              rx={3.6}
              ry={eyeRadiusY * eyeScaleY}
              fill="#111111"
            />
            {/* Tiny glint inside eyes */}
            {eyeScaleY > 0.5 ? (
              <>
                <circle cx={136} cy={-1.6} r={1.1} fill="#FFFFFF" />
                <circle cx={153} cy={-1.6} r={1.1} fill="#FFFFFF" />
              </>
            ) : null}
            {/* Expressive eyebrows */}
            <line
              x1={129}
              y1={-10 + browTilt}
              x2={140}
              y2={-11}
              stroke="#111111"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <line
              x1={147}
              y1={-11}
              x2={158}
              y2={-10 + browTilt}
              stroke="#111111"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>

          {/* Yellow Technician Hard Hat */}
          <path
            d="M 94 -8 C 96 -42, 166 -42, 168 -8 Z"
            fill={palette.helmetFill}
            stroke="#111111"
            strokeWidth={5}
            strokeLinejoin="round"
          />
          {/* Hard hat center ridge */}
          <path
            d="M 122 -34 C 128 -38, 140 -38, 146 -32 L 148 -10 L 120 -10 Z"
            fill={palette.helmetShade}
            opacity={0.5}
          />
          {/* Hard hat brim */}
          <path
            d="M 88 -8 L 178 -8 C 181 -8, 181 -1, 174 -1 L 92 -1 C 86 -1, 86 -8, 88 -8 Z"
            fill={palette.helmetShade}
            stroke="#111111"
            strokeWidth={4.5}
            strokeLinejoin="round"
          />

          {/* Headlamp Strap & Front Lamp Unit */}
          <rect
            x={96}
            y={-15}
            width={70}
            height={5}
            fill="#1F2937"
            stroke="#111111"
            strokeWidth={2}
          />
          <rect
            x={156}
            y={-21}
            width={15}
            height={14}
            rx={3}
            fill="#2B3442"
            stroke="#111111"
            strokeWidth={3}
          />
          <rect
            x={167}
            y={-19}
            width={5}
            height={10}
            rx={1.5}
            fill={palette.headlampGlow}
          />
        </g>

        {/* Front Arm */}
        <path
          d={`M ${138 + torsoLean * 0.5} ${shoulderY + 8} Q ${frontElbowX} ${frontElbowY} ${frontHandX} ${frontHandY}`}
          stroke="#111111"
          strokeWidth={18}
          strokeLinecap="round"
        />
        <path
          d={`M ${138 + torsoLean * 0.5} ${shoulderY + 8} Q ${frontElbowX} ${frontElbowY} ${frontHandX} ${frontHandY}`}
          stroke={palette.uniformFill}
          strokeWidth={11.5}
          strokeLinecap="round"
        />
        <circle
          cx={frontHandX}
          cy={frontHandY}
          r={8}
          fill={palette.headFill}
          stroke="#111111"
          strokeWidth={3.5}
        />
      </g>
    </svg>
  );
};
