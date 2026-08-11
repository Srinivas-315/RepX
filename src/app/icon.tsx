import { ImageResponse } from "next/og";

// Route segment config
export const runtime = "edge";

// Image metadata
export const size = {
  width: 512,
  height: 512,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      // Tinted / mono tile
      <div
        style={{
          background: "#7C3AFF", // var(--purple)
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "50px", // squircle look
        }}
      >
        <svg
          viewBox="0 0 200 200"
          width="56%"
          height="56%"
          style={{ color: "#0A0A0C" }}
        >
          <path fill="currentColor" d="M48,20 L130,20 L140,30 L140,52 L72,52 L72,104 L40,104 L40,28 Z"/>
          <path fill="currentColor" d="M39,179 L153,65 L131,43 L17,157 Z"/>
          <path fill="currentColor" d="M91,79 L176,164 L154,186 L69,101 Z"/>
          <path fill="currentColor" d="M88,96 L100,108 L88,120 L76,108 Z"/>
        </svg>
      </div>
    ),
    { ...size }
  );
}
