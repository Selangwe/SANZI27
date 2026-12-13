"use client";

import { motion, useAnimate, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import { wedding } from "@/content/wedding";
import { InvitationCardFace } from "../envelope/InvitationCardFace";
import { ImageSlot } from "../ui/ImageSlot";
import { ScrollCue } from "../ui/ScrollCue";

/**
 * The full-screen invitation card the envelope reveals, pinned in place while
 * section 1 (the cinematic cover) slides up over it.
 */
export function OpeningCover({ revealed }: { revealed: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const reduce = useReducedMotion();
  const cardScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 0.9]);
  const cardShade = useTransform(scrollYProgress, [0, 1], [0, 0.55]);
  const acrylic = wedding.card.style === "acrylic";
  const [cardScope, animate] = useAnimate();
  const cardInView = useInView(cardScope, { amount: 0.3 });

  /*
   * Every few seconds, light catches the acrylic card — but only while the
   * card is actually on screen. The glare is a mix-blend-mode: screen band,
   * which makes the compositor read the pixels behind it on every frame, and
   * this loop never ends; left running it kept doing that for the whole visit,
   * behind thirteen sections, draining a phone for nothing.
   */
  useEffect(() => {
    if (!acrylic || !revealed || reduce || !cardInView) return;
    const controls = animate(
      "[data-glare]",
      { x: ["-70%", "70%"] },
      { duration: 1.8, ease: [0.45, 0, 0.25, 1], delay: 0.8, repeat: Infinity, repeatDelay: 6 },
    );
    return () => controls.stop();
  }, [acrylic, animate, cardInView, reduce, revealed]);

  return (
    /*
     * svh, not dvh: svh is the viewport with the browser's toolbar showing, so
     * the card is sized once and never clipped when iOS Safari's toolbar comes
     * back. dvh changed with the toolbar, and because the card is a size
     * container every one of its gold-foil lines was re-measured on the scroll
     * frames where that happened. The backdrop carries the card's own colour,
     * so the band svh leaves below it cannot be seen.
     */
    <div ref={ref} className={`relative ${acrylic ? "bg-noir" : "paper"}`}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div ref={cardScope} className="absolute" style={{ inset: "var(--card-margin)", scale: cardScale }}>
          <InvitationCardFace />
        </motion.div>
        <motion.div className="absolute inset-0 bg-ink" style={{ opacity: cardShade }} />
        <ScrollCue visible={revealed} />
      </div>
      <Cover revealed={revealed} />
    </div>
  );
}

function Cover({ revealed }: { revealed: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const reduce = useReducedMotion();
  const imageScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.15, 1]);
  const { partnerOne, partnerTwo } = wedding.couple;

  return (
    <section
      ref={ref}
      id="cover"
      className="relative z-10 flex min-h-[100dvh] items-end justify-center overflow-hidden bg-ink text-ivory"
    >
      <motion.div className="absolute inset-0" style={{ scale: imageScale }}>
        <ImageSlot image={wedding.cover.image} tone="dark" labelAt="top" priority={revealed} />
        {/*
         * The fade rides inside the scaling wrapper, not outside it, so it is
         * fixed to the photograph and not to the frame: the hero zooms from
         * 1.15 to 1 across the whole scroll, and a fade pinned to the section
         * would have crept up the couple while the picture slid out from under
         * it. The whole lower half of this frame is white — drapes, his suit,
         * her dress — so the names had nothing to sit on and were thinning
         * out against it.
         *
         * The weight is placed where the type actually is, which is higher up
         * than the picture suggests: the names block is pinned 22dvh from the
         * bottom, so it runs from about 46% to 78% of the height. An earlier
         * fade peaked at 85%, below the text, which is why it read as barely
         * any change at all. This one is already at 0.26 by 60% and 0.44 by
         * 75%, so the shade sits behind the letters rather than under them,
         * and tops out at 0.52 just below the last line.
         *
         * It still starts from nothing at 30% and eases off before the bottom
         * edge, so there is no edge anywhere in it — the couple stay fully
         * lit, and the dark is only ever read as the foot of the picture.
         */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(18,20,19,0) 0%, rgba(18,20,19,0) 30%, rgba(18,20,19,0.06) 42%, rgba(18,20,19,0.16) 52%, rgba(18,20,19,0.26) 60%, rgba(18,20,19,0.36) 68%, rgba(18,20,19,0.44) 75%, rgba(18,20,19,0.50) 82%, rgba(18,20,19,0.52) 88%, rgba(18,20,19,0.48) 94%, rgba(18,20,19,0.45) 100%)",
          }}
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-ink/10 to-ink/70" />

      <motion.div
        className="relative mb-[22dvh] flex flex-col items-center px-6 text-center"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.5 }}
        variants={{ show: { transition: { staggerChildren: 0.25 } } }}
      >
        {[
          <p key="d" className="on-photo font-display text-xl italic text-ivory/85">
            {wedding.event.shortDate}
          </p>,
          // A first name is one word and cannot wrap, so the size is capped
          // against the viewport as well: at 4.2rem a longer name than these
          // two would run off a 320 px screen. Above about 336 px nothing
          // changes, so the design holds on every phone in normal use.
          <h1 key="n" className="on-photo mt-6 names text-[min(4.2rem,20vw)] leading-[0.95] sm:text-8xl">
            {partnerOne.firstName}
            <span className="mx-3 block font-display text-3xl italic text-gold-soft sm:inline sm:text-5xl">&amp;</span>
            {partnerTwo.firstName}
          </h1>,
          <p key="t" className="on-photo mt-6 font-display text-2xl font-light italic tracking-wide text-ivory/90 sm:text-3xl">
            {wedding.cover.tagline}
          </p>,
        ].map((child) => (
          <motion.div
            key={child.key}
            // Opacity and travel only. This used to resolve a 6 px blur as
            // well, three times over, on type up to 96 px — and a blur is the
            // one filter no browser hands to the compositor, so each of those
            // 1.2 s was the display face being re-rasterised every frame, on
            // the first screen after the envelope. The arrival reads the same.
            variants={{
              hidden: { opacity: 0, y: reduce ? 0 : 24 },
              show: { opacity: 1, y: 0, transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            {child}
          </motion.div>
        ))}
      </motion.div>

    </section>
  );
}
