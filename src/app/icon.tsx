import { ImageResponse } from "next/og";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: 44,
        }}
      >
        <div
          style={{
            width: 136,
            height: 136,
            borderRadius: 34,
            background: "#6C63FF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              width: 74,
              height: 15,
              borderRadius: 99,
              background: "#E0E5EC",
              position: "absolute",
            }}
          />
          <div
            style={{
              width: 15,
              height: 74,
              borderRadius: 99,
              background: "#E0E5EC",
              position: "absolute",
            }}
          />
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 99,
              background: "#38B2AC",
              position: "absolute",
              top: 18,
              right: 18,
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
