import { ImageResponse } from "next/og";
export const alt = "Juan Felix — software developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#141412", color: "#f5f5f4" }}><div style={{ fontSize: 28, color: "#5eead4" }}>SOFTWARE DEVELOPER · INDONESIA</div><div style={{ fontSize: 88, fontWeight: 700, marginTop: 24 }}>Juan Felix.</div><div style={{ fontSize: 32, marginTop: 24 }}>Projects, ideas, and experiments.</div></div>, size);
}
