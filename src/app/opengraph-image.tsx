import { ImageResponse } from "next/og";

import { site } from "@/content/site";

// Generated at build time from site.ts, so it updates with your content.
export const alt = `${site.name}, ${site.role}`;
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
          padding: "72px 80px",
          background: "#0a0b0d",
          color: "#ecebe6",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#7f838c" }}>
          <span style={{ color: "#f0b35a", marginRight: 16 }}>●</span>
          {site.role.toUpperCase()}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 120, fontWeight: 700, letterSpacing: -4 }}>
            {site.name}
            <span style={{ color: "#f0b35a" }}>.</span>
          </div>
          <div style={{ fontSize: 36, color: "#a3a6ad", marginTop: 16 }}>{site.headline}</div>
        </div>
      </div>
    ),
    size,
  );
}
