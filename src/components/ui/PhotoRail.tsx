"use client";

import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { motion, useReducedMotion, type MotionStyle } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ImageAsset } from "@/content/wedding";
import { ImageSlot } from "./ImageSlot";

type Props = {
  /** The photographs, in the order a guest swipes through them */
  images: ImageAsset[];
  /** What the rail is, for a screen reader: "The Proposal" */
  label: string;
  /** next/image `sizes` — must match the frame the rail is drawn in */
  sizes?: string;
  tone?: "light" | "dark";
  /** Fetch the first photograph eagerly */
  priority?: boolean;
  /** The shape of the window. Defaults to the site's 4:5 portrait. */
  aspectClassName?: string;
  /** Dropped under the frame. Off on the dark band, which has no shadows. */
  shadow?: boolean;
  /** Applied to each photograph itself — the interlude's scroll-linked zoom */
  innerStyle?: MotionStyle;
  className?: string;
};

/**
 * One frame, several photographs, swiped sideways.
 *
 * Every gallery on this site is this component: the proposal, the rings and
 * the interlude. It is deliberately the *same* frame a single photograph used
 * to sit in — same width, same 4:5 window, same corner — so a chapter with two
 * photographs is not a different kind of thing from a chapter with one, and a
 * rail of one photograph is exactly the old slot. That is what the client
 * means by keeping the galleries consistent across the site.
 *
 * The scrolling is the browser's own: a snapping, inertial, touch-first rail
 * (see `.rail-track` in globals.css), not a carousel driven by a timer or by
 * JavaScript setting positions. Nothing moves on its own, nothing is on a
 * clock, and a thumb is the natural way to use it. What this file adds is only
 * the reading of it — which photograph is in front, so the one in front can
 * stand at its full size while its neighbours step back and dim, and so the
 * dots underneath know which one to mark.
 */
export function PhotoRail({
  images,
  label,
  sizes = "100vw",
  tone = "light",
  priority,
  aspectClassName = "aspect-[4/5]",
  shadow = true,
  innerStyle,
  className = "",
}: Props) {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const slidesRef = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const count = images.length;
  const dark = tone === "dark";

  /*
   * Where the rail is, in slides: 0 is the first photograph centred, 1.5 is
   * halfway between the second and the third. Every slide is exactly the width
   * of the track and there is no gap between them, so the track's own
   * scrollLeft is the whole measurement — no element needs to be read, which
   * is what keeps this off the layout path while a finger is still moving.
   */
  const measure = useCallback(() => {
    const track = trackRef.current;
    const width = track?.clientWidth ?? 0;
    if (!track || !width) return;

    const at = track.scrollLeft / width;
    const nearest = Math.min(count - 1, Math.max(0, Math.round(at)));
    setActive((current) => (current === nearest ? current : nearest));

    if (reduce) return;
    slidesRef.current.forEach((slide, i) => {
      slide?.style.setProperty("--rail-t", Math.min(1, Math.abs(i - at)).toFixed(3));
    });
  }, [count, reduce]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    // One read per frame at most. A swipe fires scroll events far faster than
    // the screen refreshes, and each one of these writes a custom property to
    // every slide.
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };

    measure();
    track.addEventListener("scroll", onScroll, { passive: true });

    // The frame is a share of the viewport, so its width changes when the
    // phone turns — and `at` above is in units of that width.
    const observer = new ResizeObserver(onScroll);
    observer.observe(track);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [measure]);

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.min(count - 1, Math.max(0, i));
    // `scroll-behavior: smooth` lives in the stylesheet, where the
    // reduced-motion rule can turn it off; passing no behaviour here honours
    // whichever of the two applies.
    track.scrollTo({ left: next * track.clientWidth });
  }, [count]);

  const many = count > 1;

  return (
    <div className={`relative ${className}`}>
      <div
        ref={trackRef}
        className={`rail-track no-scrollbar rounded-2xl ${
          shadow ? "shadow-[0_24px_50px_-30px_rgba(18,20,19,0.38)]" : ""
        } ${many ? "outline-offset-4 focus-visible:outline-2 focus-visible:outline-sage" : ""}`}
        /* A scrollable region has to be reachable without a mouse or a thumb,
           so the track takes focus and answers the arrow keys the browser
           already sends it. With one photograph there is nothing to scroll and
           it stays out of the tab order. */
        tabIndex={many ? 0 : undefined}
        role={many ? "group" : undefined}
        aria-label={many ? `${label} — ${count} photographs, scroll sideways` : undefined}
      >
        {images.map((image, i) => (
          <div
            key={image.src || i}
            ref={(el) => {
              slidesRef.current[i] = el;
            }}
            className="rail-slide"
          >
            <div className={`rail-photo relative overflow-hidden rounded-2xl ${aspectClassName}`}>
              <motion.div className="absolute inset-0" style={innerStyle}>
                <ImageSlot image={image} sizes={sizes} tone={tone} priority={priority && i === 0} />
              </motion.div>
            </div>
          </div>
        ))}
      </div>

      {many && (
        <>
          {/* Sideways on a desktop is not a gesture anyone has, so the arrows
              appear where there is a pointer and stay out of the way of the
              thumb that does the job on a phone. */}
          <Arrow side="left" dark={dark} disabled={active === 0} onClick={() => goTo(active - 1)} label={label} />
          <Arrow
            side="right"
            dark={dark}
            disabled={active === count - 1}
            onClick={() => goTo(active + 1)}
            label={label}
          />

          <div className="mt-4 flex items-center justify-center gap-2">
            {images.map((image, i) => (
              <button
                key={image.src || i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Photograph ${i + 1} of ${count}`}
                aria-current={i === active}
                className="group flex h-7 w-5 items-center justify-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    i === active
                      ? `w-5 ${dark ? "bg-gold-soft" : "bg-sage"}`
                      : `w-1.5 ${dark ? "bg-ivory/35 group-hover:bg-ivory/60" : "bg-ink/20 group-hover:bg-ink/40"}`
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Arrow({
  side,
  dark,
  disabled,
  onClick,
  label,
}: {
  side: "left" | "right";
  dark: boolean;
  disabled: boolean;
  onClick: () => void;
  label: string;
}) {
  const Icon = side === "left" ? CaretLeft : CaretRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${side === "left" ? "Previous" : "Next"} photograph of ${label}`}
      className={`absolute top-[calc(50%-1.375rem)] z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-sm transition disabled:pointer-events-none disabled:opacity-0 sm:flex ${
        side === "left" ? "-left-5" : "-right-5"
      } ${
        dark
          ? "bg-ink/70 text-ivory ring-1 ring-ivory/25 hover:bg-ink"
          : "bg-ivory/85 text-ink ring-1 ring-ink/10 hover:bg-ivory"
      }`}
    >
      <Icon size={15} weight="bold" aria-hidden="true" />
    </button>
  );
}
