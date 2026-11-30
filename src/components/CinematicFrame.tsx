import React, { useContext } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FormatContext } from "../context/FormatContext";

export type SubtitleBarProps = {
  readonly text: string;
  readonly accentColor?: string;
};

export const SubtitleBar: React.FC<SubtitleBarProps> = ({
  text,
  accentColor = "#D92B2B",
}) => {
  const { isShort } = useContext(FormatContext);

  if (!text.trim()) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        bottom: isShort ? 72 : 84,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        paddingLeft: isShort ? 56 : 140,
        paddingRight: isShort ? 56 : 140,
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      <div
        style={{
          backgroundColor: isShort
            ? "rgba(8, 10, 14, 0.94)"
            : "rgba(8, 10, 14, 0.88)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          borderLeft: `${isShort ? 8 : 4}px solid ${accentColor}`,
          borderRadius: isShort ? 14 : 8,
          padding: isShort ? "20px 36px" : "14px 28px",
          maxWidth: isShort ? 1808 : 1380,
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.65)",
        }}
      >
        <p
          style={{
            margin: 0,
            color: "#F3F5F8",
            fontFamily:
              "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
            fontSize: isShort ? 56 : 30,
            fontWeight: isShort ? 700 : 500,
            lineHeight: isShort ? 1.2 : 1.35,
            letterSpacing: "0.01em",
            textAlign: "center",
            textShadow: "0 2px 6px rgba(0, 0, 0, 0.85)",
          }}
        >
          {text}
        </p>
      </div>
    </div>
  );
};

export type CinematicFrameProps = {
  readonly children: React.ReactNode;
  readonly clockText: string;
  readonly subtitleText: string;
  readonly backgroundColor?: string;
  readonly accentColor?: string;
  readonly actLabel?: string;
  readonly hideHud?: boolean;
};

export const CinematicFrame: React.FC<CinematicFrameProps> = ({
  children,
  clockText,
  subtitleText,
  backgroundColor = "#0D0F12",
  accentColor = "#D92B2B",
  actLabel,
  hideHud = false,
}) => {
  const frame = useCurrentFrame();
  const recBlink = Math.floor(frame / 18) % 2 === 0 ? 1 : 0.25;

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        overflow: "hidden",
        fontFamily:
          "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Main 16:9 stage content */}
      <AbsoluteFill>{children}</AbsoluteFill>

      {/* Subtle atmospheric vignette and scanline texture */}
      {!hideHud ? (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 15,
          }}
        >
          <defs>
            <radialGradient id="cinematicVignette" cx="50%" cy="50%" r="65%">
              <stop offset="55%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.62" />
            </radialGradient>
            <pattern
              id="subtleScanlines"
              width="4"
              height="4"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="0"
                x2="4"
                y2="0"
                stroke="#FFFFFF"
                strokeOpacity="0.025"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect
            x={0}
            y={0}
            width={1920}
            height={1080}
            fill="url(#subtleScanlines)"
          />
          <rect
            x={0}
            y={0}
            width={1920}
            height={1080}
            fill="url(#cinematicVignette)"
          />
        </svg>
      ) : null}

      {/* Top 60px cinematic letterbox bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 60,
          backgroundColor: "#000000",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          zIndex: 40,
        }}
      />

      {/* Bottom 60px cinematic letterbox bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 60,
          backgroundColor: "#000000",
          borderTop: "1px solid rgba(255, 255, 255, 0.08)",
          zIndex: 40,
        }}
      />

      {/* Minimalist Top-Left HUD */}
      {!hideHud ? (
        <div
          style={{
            position: "absolute",
            top: 80,
            left: 48,
            display: "flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: "rgba(9, 11, 15, 0.72)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            borderRadius: 6,
            padding: "9px 18px",
            zIndex: 30,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: accentColor,
              opacity: recBlink,
              boxShadow: `0 0 10px ${accentColor}`,
            }}
          />
          <span
            style={{
              color: "#E2E8F0",
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            PROTOCOLO TURNO ZERO // EP. 01 — SUBESTAÇÃO 09
          </span>
          {actLabel ? (
            <span
              style={{
                color: accentColor,
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.12em",
                paddingLeft: 10,
                borderLeft: "1px solid rgba(255, 255, 255, 0.18)",
              }}
            >
              {actLabel}
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Dynamic Top-Right Clock */}
      {!hideHud ? (
        <div
          style={{
            position: "absolute",
            top: 78,
            right: 48,
            display: "flex",
            alignItems: "center",
            gap: 12,
            backgroundColor: "rgba(9, 11, 15, 0.82)",
            border: `1px solid ${accentColor}66`,
            borderRadius: 6,
            padding: "8px 20px",
            boxShadow: `0 0 18px ${accentColor}22`,
            zIndex: 30,
          }}
        >
          <span
            style={{
              color: "#94A3B8",
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: "0.12em",
            }}
          >
            TURNO
          </span>
          <span
            style={{
              color: "#F8FAFC",
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textShadow: `0 0 12px ${accentColor}88`,
            }}
          >
            {clockText}
          </span>
        </div>
      ) : null}

      {/* Centered Subtitles above bottom letterbox */}
      {!hideHud ? (
        <SubtitleBar text={subtitleText} accentColor={accentColor} />
      ) : null}
    </AbsoluteFill>
  );
};
