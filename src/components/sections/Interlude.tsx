"use client";

import { useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { wedding } from "@/content/wedding";
import { PhotoRail } from "../ui/PhotoRail";
import { Reveal } from "../ui/Reveal";

/**
 * The pause between the story and the practical half of the invitation.
 *
 * Everything above this is romance and everything below it is dates, venues and
 * dress codes, so the page goes dark for one screen and holds the couple's own
 * photographs — one frame, swiped through, the same rail the story chapters
 * use. It is the only band besides the opening cover on ink, which is what
 * makes a guest slow down here: the grain of the story section stops, the
 * white of the countdown has not started yet.
 *
 * Three things do the work, and none of them appear anywhere else on the site:
 * a hairline frame that sits a little up and to the right of the photograph
 * rather than around it; a warm halo behind the frame, picking up the candles
 * in the shot so the band looks lit by the photo rather than decorated with it;
 * and a line of script with no heading above it.
 */
export function Interlude() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { interlude, event } = wedding;

  // The same scroll-linked settle the opening cover uses: the photograph comes
  // in slightly too large and arrives at exactly 1 as the band leaves.
  //
  // Scale only, and it lands on 1 rather than above it, because this photograph
  // has almost no headroom — the groom's head is a hair under the top edge of
  // the file. Anything that holds the image permanently oversized, or drifts it
  // vertically, crops the top of the frame and takes his head with it. The
  // movement all happens in the margin a zoom gives back.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imageScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.12, 1]);

  return (
    <section
      ref={ref}
      id="interlude"
      className="relative overflow-hidden bg-ink px-5 py-20 text-ivory min-[400px]:px-6 sm:py-32"
    >
      {/* Candlelight. Warm rather than sage on purpose — it is the one place on
          the site reading as light instead of as an accent colour, and it sits
          under the photograph's own candles. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(58% 48% at 70% 46%, rgba(228,186,142,0.20), transparent 72%), radial-gradient(42% 38% at 26% 62%, rgba(156,175,136,0.10), transparent 70%)",
        }}
      />

      {/* 4xl, not the 5xl every other section uses: at the full width the quote
          and the photograph sat at opposite ends of the screen with a stretch
          of empty ink between them, and read as two things rather than one. */}
      <div className="relative mx-auto grid w-full max-w-4xl items-center gap-12 md:grid-cols-[1fr_minmax(0,21rem)] md:gap-14">
        {/* On a phone the photograph comes first and the words settle under it;
            on a wide screen they sit beside each other, words left. */}
        <Reveal
          kind="drift"
          from="left"
          delay={0.1}
          className="order-2 text-center md:order-1 md:text-left"
        >
          <p className="font-display text-[2rem] font-light italic leading-[1.2] text-ivory sm:text-[2.6rem] lg:text-[3rem]">
            &ldquo;{interlude.quote}&rdquo;
          </p>

          {/* A short sage rule instead of a heading: this band has no title, and
              the line is what tells the eye the caption belongs to the quote. */}
          <span aria-hidden="true" className="mt-7 block h-px w-16 bg-gold-soft/60 mx-auto md:mx-0" />

          <p className="mt-6 text-[0.68rem] uppercase tracking-[0.3em] text-ivory/75">{interlude.caption}</p>
          <p className="mt-2 text-[0.68rem] uppercase tracking-[0.3em] text-gold-soft">{event.shortDate}</p>
        </Reveal>

        <Reveal kind="zoom" amount={0.2} className="order-1 md:order-2">
          {/* 78% of a phone screen, the same width the family portrait takes —
              the client asked for smaller pictures on a phone, and a full-width
              photograph here would undo the pause the band exists for. */}
          <div className="relative mx-auto w-[78%] max-w-[21rem] md:w-full">
            {/* The hairline takes its height from the same aspect ratios the
                photograph does, rather than from the wrapper: the rail puts a
                row of dots under the frame, and a plain h-full would stretch
                this line down past the picture to enclose them too. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-3 -top-3 aspect-[4/5] w-full rounded-2xl border border-gold-soft/45 sm:-right-4 sm:-top-4 md:aspect-[3/4]"
            />
            {/* The files are cut 4:5, so a phone frames them exactly as
                delivered; the wider 3:4 window on a desktop takes its three
                percent off the sides, which is backdrop, not faces.

                No shadow: this is the one band on ink, and nothing here has
                ever cast one. The scroll-linked settle is handed to the rail
                as the photographs' own transform, so it still plays on
                whichever picture a guest is looking at, exactly as it did when
                there was only the one. */}
            <PhotoRail
              images={interlude.images}
              label={interlude.quote}
              tone="dark"
              shadow={false}
              aspectClassName="aspect-[4/5] md:aspect-[3/4]"
              innerStyle={{ scale: imageScale }}
              sizes="(min-width: 768px) 21rem, 78vw"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
