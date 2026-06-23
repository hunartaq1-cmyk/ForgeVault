import { ImageResponse } from "next/og";

export const alt = "Sentforge · Build it. Automate it. Secure it.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          background:
            "radial-gradient(900px 500px at 20% -10%, #102236 0%, #06080d 55%)",
          color: "#e7edf5",
          fontFamily: "sans-serif",
        }}
      >
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="56" height="56" viewBox="0 0 40 40" fill="none">
            <path
              d="M20 5 L32.5 12 V26 L20 33 L7.5 26 V12 Z"
              stroke="#2A3344"
              strokeWidth="1.6"
            />
            <path
              d="M22.8 10.5 L13.5 21 H18.6 L16.4 30 L26.5 18.2 H21.2 Z"
              fill="#4FD6FF"
            />
          </svg>
          <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>
            Sentforge
          </span>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <span style={{ fontSize: 70, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            We build it. We automate it.
            <br />
            <span style={{ color: "#4FD6FF" }}>We break it before they do.</span>
          </span>
          <span style={{ fontSize: 30, color: "#97a3b6", maxWidth: 900 }}>
            Web development · Business automation · Penetration testing
          </span>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 26,
            color: "#6b7689",
          }}
        >
          <span>sentforge.com</span>
          <span style={{ color: "#9183ff" }}>One team. Build · Automate · Secure.</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
