"use client";

import { useState } from "react";

// Steam sometimes has no capsule_616x353.jpg for a game (404). Try the
// header image next, then fall back to a branded placeholder with the
// game's initial, so a card never shows a broken image.
export default function GameImage({
  src,
  alt,
  width = 616,
  height = 353,
  loading = "lazy",
}: {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
}) {
  const [step, setStep] = useState(0);
  const headerSrc = src.replace("capsule_616x353.jpg", "header.jpg");
  const currentSrc = step === 0 ? src : headerSrc;

  if (step >= 2) {
    return (
      <div
        className="game-image-fallback"
        style={{ aspectRatio: `${width} / ${height}`, fontSize: width >= 300 ? "4rem" : "1.4rem" }}
        aria-label={alt}
      >
        <span>{alt.charAt(0).toUpperCase()}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      onError={() => setStep((s) => s + 1)}
    />
  );
}
