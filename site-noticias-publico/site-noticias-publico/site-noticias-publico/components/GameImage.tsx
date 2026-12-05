"use client";

import { useState } from "react";

// Steam sometimes has no unhashed capsule/header image for a game (404).
// Fallback chain, in order:
//   1. capsule_616x353.jpg (primary)
//   2. headerUrl — the HASHED header_image from appdetails (the only image
//      that exists for games like ROB RUN, Phantom Blade Zero, 007 First
//      Light, Resident Evil Requiem, PRAGMATA, Dirt Town, AION 2)
//   3. unhashed header.jpg
//   4. branded placeholder with the game's initial — a card never shows a
//      broken image.
export default function GameImage({
  src,
  alt,
  width = 616,
  height = 353,
  loading = "lazy",
  headerUrl,
}: {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
  headerUrl?: string | null;
}) {
  const [step, setStep] = useState(0);
  const candidates = [
    src,
    ...(headerUrl ? [headerUrl] : []),
    src.replace("capsule_616x353.jpg", "header.jpg"),
  ].filter((u, i, arr) => u && arr.indexOf(u) === i);
  const currentSrc = candidates[step];

  if (!currentSrc) {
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
