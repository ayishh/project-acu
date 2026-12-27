import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#E0E5EC",
          borderRadius: 40,
        }}
      >
        <div
          style={{
            width: 126,
            height: 126,
            borderRadius: 32,
            background: "#6C63FF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              width: 68,
              height: 14,
              borderRadius: 99,
              background: "#E0E5EC",
              position: "absolute",
            }}
          />
          <div
            style={{
              width: 14,
              height: 68,
              borderRadius: 99,
              background: "#E0E5EC",
              position: "absolute",
            }}
          />
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: 99,
              background: "#38B2AC",
              position: "absolute",
              top: 16,
              right: 16,
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
