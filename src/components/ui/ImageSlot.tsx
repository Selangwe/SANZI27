"use client";

import { ImageSquare } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import type { ImageAsset } from "@/content/wedding";

type Props = {
  image: ImageAsset;
  /** next/image `sizes` hint — keeps phones from downloading desktop-sized photos */
  sizes?: string;
  /**
   * This photo is wanted now, not when it scrolls near. Next 16 deprecated the
   * `priority` prop; the name is kept here because every section passes it,
   * but it is sent on as `loading`/`fetchPriority` rather than a <head>
   * preload — these slots are all inside client sections, so a preload link
   * would only compete with the page's own CSS and JS on a slow connection.
   */
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /** Use a dark placeholder (for photos that sit under light text) */
  tone?: "light" | "dark";
  /** Where the placeholder label sits — use "top" when text overlays the photo */
  labelAt?: "center" | "top";
};

/**
 * A photo slot that fills its (relatively positioned) parent.
 * If the file at `image.src` does not exist yet, it renders a clearly labeled
 * placeholder telling you which file to drop into /public.
 */
export function ImageSlot({
  image,
  sizes = "100vw",
  priority,
  className = "",
  imgClassName = "",
  tone = "light",
  labelAt = "center",
}: Props) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {status !== "loaded" && <Placeholder image={image} tone={tone} labelAt={labelAt} pending={status === "loading"} />}
      {status !== "error" && (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          /*
           * A photograph eases up to size as it fades in, so one arriving late
           * on a slow connection settles instead of snapping into the frame.
           * The scale rides the cross-fade that was already here — one
           * transition, 700ms, and `scale` rather than `transform` so it stays
           * clear of anything a parent is animating.
           *
           * The 3% overshoot is clipped, not spilled: the wrapper above is
           * overflow-hidden. And where this sits inside a parent that is itself
           * scaling (the cover hero, which scroll-links 1.15 → 1), the two
           * simply multiply for the moment the photo is loading, then settle to
           * the parent's own value.
           *
           * motion-reduce because this is a CSS transition, which MotionConfig
           * does not reach. It narrows the list back to opacity rather than
           * switching transitions off: the cross-fade is what this slot has
           * always done, and a guest who asked for less motion should lose only
           * what is new — the scale — not have a photograph snap in where it
           * used to fade. The resting scale is pinned in the same breath, so
           * there is nothing to animate away from on the first frame.
           */
          className={`object-cover transition-[opacity,scale] duration-700 motion-reduce:scale-100 motion-reduce:transition-opacity ${
            status === "loaded" ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"
          } ${imgClassName}`}
        />
      )}
    </div>
  );
}

function Placeholder({
  image,
  tone,
  labelAt,
  pending,
}: {
  image: ImageAsset;
  tone: "light" | "dark";
  labelAt: "center" | "top";
  pending: boolean;
}) {
  const dark = tone === "dark";
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center gap-3 p-4 text-center ${
        labelAt === "top" ? "justify-start pt-[max(4rem,12dvh)]" : "justify-center"
      } ${
        dark ? "bg-[#191b19] text-[#e9ece5]" : "bg-linen text-stone"
      }`}
      style={{
        backgroundImage: dark
          ? "repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 12px, transparent 12px 24px)"
          : "repeating-linear-gradient(135deg, rgba(18,20,19,0.05) 0 12px, transparent 12px 24px)",
      }}
    >
      {!pending && (
        <>
          <ImageSquare size={28} weight="light" className="opacity-60" aria-hidden="true" />
          <span className="text-[0.62rem] uppercase tracking-[0.22em]">{image.label}</span>
          <code className="max-w-full break-all rounded bg-black/5 px-2 py-0.5 text-[0.6rem] opacity-70">
            public{image.src}
          </code>
        </>
      )}
    </div>
  );
}
