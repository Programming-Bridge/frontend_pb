import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "Programming Bridge | Web, Mobile & AI Software Studio";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const INK = "#10201A";
const PAPER = "#F3F1EA";
const GREEN = "#7FD9A8";
const AMBER = "#E9B04F";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: INK,
          padding: "80px",
          color: PAPER,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "52px",
              height: "52px",
              borderRadius: "12px",
              backgroundColor: "#0B7A47",
              color: "#FFFFFF",
              fontSize: "22px",
              fontWeight: 800,
            }}
          >
            PB
          </div>
          <span style={{ fontSize: "26px", fontWeight: 700 }}>Programming Bridge</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: "76px", fontWeight: 800, lineHeight: 1.02, letterSpacing: "-2px" }}>
            <span>We design and build software</span>
            <span style={{ color: GREEN }}>people enjoy using.</span>
          </div>
          <div style={{ display: "flex", width: "220px", height: "4px", borderRadius: "4px", backgroundColor: AMBER }} />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "28px",
            fontSize: "22px",
            color: "rgba(243,241,234,0.7)",
          }}
        >
          <span>Web apps · Mobile apps · AI & automation · Product design</span>
          <span style={{ color: PAPER, fontWeight: 600 }}>programmingbridge.org</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
