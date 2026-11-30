import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FormatContext } from "../context/FormatContext";

export type ShortWrapperProps = {
  readonly topTitle: string;
  readonly children: React.ReactNode;
};

const PeekingOperatorSvg: React.FC = () => {
  const frame = useCurrentFrame();
  const blinkPhase = frame % 90;
  const eyeScaleY = interpolate(blinkPhase, [83, 86, 89], [1, 0.08, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headBob = Math.sin(frame * 0.08) * 2.5;

  return (
    <svg
      width={290}
      height={165}
      viewBox="0 0 290 165"
      fill="none"
      style={{ display: "block", overflow: "visible" }}
    >
      {/* Subtle dark shoulders peeking up from behind the divider */}
      <g transform={`translate(0, ${headBob * 0.4})`}>
        <path
          d="M 76 165 C 82 128, 208 128, 214 165 Z"
          fill="#1E2631"
          stroke="#111111"
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {/* Reflective vest collar line */}
        <path
          d="M 118 140 L 145 160 L 172 140"
          stroke="#38475B"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Head + Yellow Technician Hard Hat */}
      <g transform={`translate(145, ${96 + headBob})`}>
        {/* White round head with crisp #111 outline */}
        <circle
          cx={0}
          cy={0}
          r={48}
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth={6}
        />
        {/* Subtle left shading */}
        <path
          d="M -36 -26 A 45 45 0 0 0 -18 42 A 40 44 0 0 1 -36 -26 Z"
          fill="#E2E8F0"
        />

        {/* Expressive Eyes with procedural blink every 90 frames */}
        <ellipse cx={-16} cy={4} rx={5.5} ry={7.5 * eyeScaleY} fill="#111111" />
        <ellipse cx={16} cy={4} rx={5.5} ry={7.5 * eyeScaleY} fill="#111111" />
        {eyeScaleY > 0.45 ? (
          <>
            <circle cx={-14} cy={1.5} r={1.8} fill="#FFFFFF" />
            <circle cx={18} cy={1.5} r={1.8} fill="#FFFFFF" />
          </>
        ) : null}

        {/* Slightly tense eyebrows */}
        <line
          x1={-26}
          y1={-11}
          x2={-8}
          y2={-8}
          stroke="#111111"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <line
          x1={8}
          y1={-8}
          x2={26}
          y2={-11}
          stroke="#111111"
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Yellow Technician Hard Hat */}
        <path
          d="M -54 -14 C -50 -64, 50 -64, 54 -14 Z"
          fill="#F2C12E"
          stroke="#111111"
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {/* Hard hat ridge */}
        <path
          d="M -14 -52 C -6 -57, 6 -57, 14 -52 L 17 -16 L -17 -16 Z"
          fill="#D4A017"
          stroke="#111111"
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {/* Hard hat brim */}
        <path
          d="M -66 -14 L 66 -14 C 71 -14, 71 -3, 62 -3 L -62 -3 C -71 -3, -71 -14, -66 -14 Z"
          fill="#D4A017"
          stroke="#111111"
          strokeWidth={5.5}
          strokeLinejoin="round"
        />

        {/* Headlamp strap + front lamp unit */}
        <rect
          x={-52}
          y={-26}
          width={104}
          height={8}
          fill="#1F2937"
          stroke="#111111"
          strokeWidth={3}
        />
        <rect
          x={-16}
          y={-34}
          width={32}
          height={22}
          rx={5}
          fill="#2B3442"
          stroke="#111111"
          strokeWidth={4}
        />
        <circle cx={0} cy={-23} r={6} fill="#FFF4C2" stroke="#111111" strokeWidth={2.5} />
      </g>

      {/* Two hands resting right on the 6px black dividing line */}
      <ellipse
        cx={68}
        cy={160}
        rx={22}
        ry={13}
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth={6}
      />
      <ellipse
        cx={222}
        cy={160}
        rx={22}
        ry={13}
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth={6}
      />
    </svg>
  );
};

export const ShortWrapper: React.FC<ShortWrapperProps> = ({
  topTitle,
  children,
}) => {
  return (
    <AbsoluteFill
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* TOP BAND: 656px height, comic-style title + peeking operator on dividing line */}
      <div
        style={{
          position: "relative",
          width: 1080,
          height: 656,
          backgroundColor: "#FFFFFF",
          borderBottom: "6px solid #111111",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          paddingTop: 120,
          paddingLeft: 56,
          paddingRight: 56,
          flexShrink: 0,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: "'Impact', 'Arial Black', sans-serif",
            fontSize: 76,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            textAlign: "center",
            color: "#FFFFFF",
            WebkitTextStroke: "4px #111111",
            paintOrder: "stroke fill",
            textShadow: "6px 6px 0px #111111",
            maxWidth: 968,
            zIndex: 2,
          }}
        >
          {topTitle}
        </h1>

        {/* Operator peeking right over the bottom 6px dividing line */}
        <div
          style={{
            position: "absolute",
            bottom: -4,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 3,
          }}
        >
          <PeekingOperatorSvg />
        </div>
      </div>

      {/* CENTER BAND: 1080x608px viewport scaling the 1920x1080 scene by 0.5625 */}
      <div
        style={{
          position: "relative",
          width: 1080,
          height: 608,
          overflow: "hidden",
          backgroundColor: "#0D0F12",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 1920,
            height: 1080,
            transform: "scale(0.5625)",
            transformOrigin: "top left",
          }}
        >
          <FormatContext.Provider value={{ isShort: true }}>
            {children}
          </FormatContext.Provider>
        </div>
      </div>

      {/* BOTTOM BAND: 656px height, red comic CTA button + episode subtitle */}
      <div
        style={{
          position: "relative",
          width: 1080,
          height: 656,
          backgroundColor: "#FFFFFF",
          borderTop: "6px solid #111111",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          paddingTop: 118,
          paddingLeft: 56,
          paddingRight: 56,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            backgroundColor: "#D92B2B",
            border: "5px solid #111111",
            borderRadius: 18,
            boxShadow: "8px 8px 0px #111111",
            padding: "28px 52px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
          }}
        >
          <svg width={32} height={34} viewBox="0 0 32 34" fill="none">
            <polygon
              points="4,3 30,17 4,31"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth={3.5}
              strokeLinejoin="round"
            />
          </svg>
          <span
            style={{
              fontFamily: "'Impact', 'Arial Black', sans-serif",
              fontSize: 46,
              fontWeight: 900,
              letterSpacing: "0.03em",
              color: "#FFFFFF",
              textTransform: "uppercase",
              WebkitTextStroke: "1.5px #111111",
              paintOrder: "stroke fill",
              textShadow: "3px 3px 0px #111111",
            }}
          >
            EPISÓDIO COMPLETO NO CANAL
          </span>
        </div>

        <p
          style={{
            margin: 0,
            marginTop: 34,
            fontFamily:
              "'JetBrains Mono', 'Inter', 'Segoe UI', system-ui, sans-serif",
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: "0.12em",
            color: "#111111",
            textTransform: "uppercase",
            textAlign: "center",
          }}
        >
          PROTOCOLO TURNO ZERO • EP. 01
        </p>
      </div>
    </AbsoluteFill>
  );
};
