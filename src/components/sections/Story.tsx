"use client";

import { CaretDown } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { wedding } from "@/content/wedding";
import { ImageSlot } from "../ui/ImageSlot";
import { Reveal } from "../ui/Reveal";
import { Section } from "../ui/Section";
import { SectionHeading } from "../ui/SectionHeading";

const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

/**
 * The couple's story in chapters. Each chapter shows its opening paragraph;
 * the rest unfolds on "Read the chapter", so the page stays easy to scroll on
 * a phone while every word of the story is there.
 */
export function Story() {
  const { story } = wedding;

  return (
    <Section id="story" className="paper">
      <SectionHeading title={story.heading} subtitle={story.subtitle} />

      <div className="mt-14 space-y-20 sm:space-y-28">
        {story.chapters.map((chapter, i) => (
          <Chapter key={chapter.title} index={i} {...chapter} />
        ))}
      </div>
    </Section>
  );
}

function Chapter({
  index,
  title,
  image,
  paragraphs,
}: (typeof wedding.story.chapters)[number] & { index: number }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [first, ...rest] = paragraphs;
  const flip = index % 2 === 1;
  const bodyId = `chapter-${index}-rest`;

  return (
    <article className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
      <Reveal className={`relative mx-auto w-full max-w-sm ${flip ? "md:order-2" : ""}`}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-[0_24px_50px_-30px_rgba(18,20,19,0.38)]">
          {/* The frame is min(24rem, 100vw less the Section gutters) on a phone
              and 24rem in the md column, so it never needs more than 384px of
              picture — the old 90vw asked a tablet for nearly twice that */}
          <ImageSlot image={image} sizes="(max-width: 432px) calc(100vw - 44px), 384px" />
        </div>
      </Reveal>

      <div className={flip ? "md:order-1" : ""}>
        <Reveal>
          <p className="eyebrow">Chapter {NUMERALS[index] ?? index + 1}</p>
          {/* "How He Changed My Engagement Ring" ran to four lines at 2rem */}
          <h3 className="mt-3 font-display text-[1.6rem] font-semibold leading-tight text-ink sm:text-4xl">{title}</h3>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-6 text-[1.02rem] leading-[1.9] text-ink/80 first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-5xl first-letter:leading-[0.8] first-letter:text-gold sm:first-letter:text-6xl">
            {first}
          </p>
        </Reveal>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={bodyId}
              key="rest"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              // Height is not a transform, so MotionConfig's reducedMotion leaves
              // it alone; it is dropped here instead. It is also the one animation
              // on the page that reflows a column of text every frame, so it is
              // kept short for the sake of slower phones.
              transition={{ duration: reduce ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="space-y-5 pt-5">
                {rest.map((p) => (
                  <p key={p} className="text-[1.02rem] leading-[1.9] text-ink/80">
                    {p}
                  </p>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {rest.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={bodyId}
            // Spaced capitals this small are a 16px-tall target on their own; the
            // padding brings the thumb area to 44px without moving the underline
            className="mt-4 inline-flex min-h-11 items-center gap-2 py-2 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
          >
            {open ? "Close the chapter" : "Read the chapter"}
            <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3 }} className="inline-flex">
              <CaretDown size={14} weight="bold" />
            </motion.span>
          </button>
        )}
      </div>
    </article>
  );
}
