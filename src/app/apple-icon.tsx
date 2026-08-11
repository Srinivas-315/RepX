import { ImageResponse } from "next/og";

// Route segment config
export const runtime = "edge";

// Image metadata
export const size = {
  width: 512,
  height: 512,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(160deg, #1b1820 0%, #0A0A0C 70%)",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 20px 40px -14px rgba(0,0,0,0.55)",
        }}
      >
        <svg
          viewBox="0 0 200 200"
          width="58%"
          height="58%"
        >
          <path fill="#F4F3F7" d="M48,20 L130,20 L140,30 L140,52 L72,52 L72,104 L40,104 L40,28 Z"/>
          <path fill="#7C3AFF" d="M39,179 L153,65 L131,43 L17,157 Z"/>
          <path fill="#F4F3F7" d="M91,79 L176,164 L154,186 L69,101 Z"/>
          <path fill="#7C3AFF" d="M88,96 L100,108 L88,120 L76,108 Z"/>
        </svg>
      </div>
    ),
    { ...size }
  );
}
