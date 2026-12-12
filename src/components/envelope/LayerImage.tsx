"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Props = {
  src: string;
  alt?: string;
  sizes: string;
  fallback: React.ReactNode;
  fit?: "contain" | "cover" | "fill";
  /**
   * Put a <link rel="preload"> for this layer in the <head>. Reserve it for the
   * one layer that is the largest thing a guest sees (the envelope's body):
   * next/image throws if two layers claim it badly, and on a slow connection
   * every preload competes with the CSS and JS the page needs first.
   */
  preload?: boolean;
  /** Extra classes for the <img> (e.g. a drop-shadow that follows the PNG's alpha) */
  imgClassName?: string;
  /** Called once the PNG has either loaded or failed (and the fallback shows) */
  onSettled?: () => void;
};

/** One envelope layer: the transparent PNG if present, otherwise the SVG fallback. */
export function LayerImage({
  src,
  alt = "",
  sizes,
  fallback,
  fit = "contain",
  preload = false,
  imgClassName = "",
  onSettled,
}: Props) {
  /**
   * An empty `src` means there is no artwork for this layer yet, so the drawn
   * fallback is the real thing rather than a stand-in. Starting at "error"
   * skips the <Image> altogether: pointing at a file that is not there costs
   * every guest a failed round-trip through the image optimiser, and because
   * the intro will not accept a tap until all three layers have settled, those
   * 404s sat on the critical path of the very first screen.
   */
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(src ? "loading" : "error");

  useEffect(() => {
    if (status !== "loading") onSettled?.();
  }, [status, onSettled]);

  return (
    <div className="absolute inset-0">
      {status === "error" && fallback}
      {status !== "error" && (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          // Next 16 deprecated `priority`. Every layer is above the fold and
          // the intro will not accept a tap until they have all settled, so
          // they all fetch eagerly; only the one marked preload gets a <head>
          // hint, which is where LCP is actually won.
          preload={preload}
          loading="eager"
          draggable={false}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          className={`select-none ${fit === "cover" ? "object-cover" : fit === "fill" ? "object-fill" : "object-contain"} ${imgClassName}`}
        />
      )}
    </div>
  );
}
