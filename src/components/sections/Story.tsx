"use client";

import { CaretDown } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { wedding } from "@/content/wedding";
import { PhotoRail } from "../ui/PhotoRail";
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
  images,
  paragraphs,
}: (typeof wedding.story.chapters)[number] & { index: number }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [first, ...rest] = paragraphs;
  const flip = index % 2 === 1;
  const bodyId = `chapter-${index}-rest`;

  return (
    /*
     * Three children, placed rather than ordered: the heading, the photograph
     * and the prose. On a phone the grid is one column, so they fall in that
     * order — a guest is told which chapter they are looking at before the
     * picture of it, which is how the section used to read and how the client
     * wants it again. From md up the explicit row and column starts rebuild
     * exactly the two-column spread that was here before, the photograph
     * spanning both rows beside the text and still changing sides on alternate
     * chapters. Placing the three is what lets the heading sit above the
     * picture on a phone and beside it on a desktop from one copy of the
     * markup; the md:order utilities this replaces could only reshuffle two
     * children, which is why the photograph came first in the DOM at all.
     */
    <article className="grid items-start gap-y-7 md:grid-cols-2 md:gap-x-16 md:gap-y-6">
      <Reveal className={flip ? "md:col-start-2 md:row-start-1" : "md:col-start-1 md:row-start-1"}>
        <p className="eyebrow">Chapter {NUMERALS[index] ?? index + 1}</p>
        {/* "How He Changed My Engagement Ring" ran to four lines at 2rem */}
        <h3 className="mt-3 font-display text-[1.6rem] font-semibold leading-tight text-ink sm:text-4xl">{title}</h3>
      </Reveal>

      {/* Each photograph enters from the side it lives on, so the chapters
          alternate their approach down the section as they alternate their
          columns — `flip` already knows which side that is. drift's hidden
          state is x: ±(y × 1.6), so "left" starts it left of its resting place
          and it travels right into position. A transform cannot disturb grid
          placement, so the row and column starts below are untouched, and the
          45px of travel cannot raise a sideways scrollbar because html is
          already overflow-x: clip. */}
      <Reveal
        delay={0.08}
        kind="drift"
        from={flip ? "left" : "right"}
        // For drift, `y` is the travel. The default 28 slides the photograph
        // 45px, a fifth of the frame's own width on a 320px phone — and on a
        // phone there are no columns for the direction to mean anything. 18
        // gives 29px: a drift rather than a carousel.
        y={18}
        className={`photo-frame relative max-w-sm md:row-span-2 md:row-start-1 md:self-start ${
          flip ? "md:col-start-1" : "md:col-start-2"
        }`}
      >
        {/* One photograph or several, the frame does not change: the rail
            is the old 4:5 slot with the pictures laid side by side inside it,
            so the two chapters the client gave a second photograph to sit
            exactly where the other two sit. A guest swipes, or taps a dot.

            The frame is 24rem in the md column and, below 640px, 78% of the
            column it sits in (.photo-frame) — the client asked for smaller
            pictures on a phone, so a chapter is a heading, a photograph and
            the opening of the prose in one view rather than a screen of
            picture. The column is 100vw less the Section gutters, which are
            1.25rem a side below 400px and 1.5rem above, so the frame is
            78vw − 31px, then 78vw − 37px, until 78% of it reaches the 384px
            cap at about 540px. Asking for more than that is a phone
            downloading for a frame it will not draw. */}
        <PhotoRail
          images={images}
          label={title}
          sizes="(max-width: 399px) calc(78vw - 31px), (max-width: 540px) calc(78vw - 37px), 384px"
        />
      </Reveal>

      <div className={flip ? "md:col-start-2 md:row-start-2" : "md:col-start-1 md:row-start-2"}>
        <Reveal delay={0.1}>
          {/* No top margin: the grid's row gap is the space above this now. */}
          <p className="text-[1.02rem] leading-[1.9] text-ink/80 first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-5xl first-letter:leading-[0.8] first-letter:text-gold sm:first-letter:text-6xl">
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
            /*
             * A sage button now, where this was an underlined gold line of
             * capitals: .btn carries the 3rem height the thumb area used to be
             * padded out to by hand, so the old min-h-11/py-2 pair is gone with
             * the underline.
             *
             * It breathes only while the chapter is shut. The pulse is there to
             * answer "what do I do next", and on a phone three or four chapters
             * are within a screen of each other — every one of them nodding at
             * once, including the ones a guest has already opened and read, is
             * a restless page rather than an invitation. Closing is also not
             * something anyone needs to be drawn to.
             */
            className={`btn btn-sage mt-6 ${open ? "" : "zoom-pulse"}`}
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
