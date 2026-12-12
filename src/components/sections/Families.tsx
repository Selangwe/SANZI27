"use client";

import { wedding } from "@/content/wedding";
import { ImageSlot } from "../ui/ImageSlot";
import { Reveal } from "../ui/Reveal";
import { Section } from "../ui/Section";

/**
 * Tall terracotta title over an arched couple photo, script names, date and
 * venue, then (once added in wedding.ts) both full names and their parents.
 */
export function Families() {
  const { partnerOne, partnerTwo } = wedding.couple;
  const { families, event, venue } = wedding;
  // Only repeat the names in full once surnames have been added
  const showFullNames = partnerOne.fullName !== partnerOne.firstName || partnerTwo.fullName !== partnerTwo.firstName;

  return (
    <Section id="families" className="paper">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <Reveal className="relative z-10 w-full">
          {/* Near-black like every other section title: sage is an accent here,
              not a headline colour */}
          {/* 3.4rem filled a 320px screen almost edge to edge, so the big step
              is left to sm: upwards where there is room for it */}
          <h2 className="font-tall text-[2.7rem] uppercase leading-[0.9] tracking-[-0.01em] text-ink sm:text-7xl">
            {families.title}
          </h2>
        </Reveal>

        {/* The line that introduces the two families, lifted from the foot of the
            section to directly under the title: it is this section's subtitle,
            and a guest was meeting the photograph sixteen rem before the
            sentence that frames it. It is set as the standard .section-subtitle
            rather than the display italic it used to be — under type that large
            and that widely spaced, a second italic competed with the title,
            where the quiet sans line reads as its caption. */}
        <Reveal delay={0.05}>
          <p className="section-subtitle mt-5">{families.intro}</p>
        </Reveal>

        {/* 78% of the column on a phone in place of the flat 84%, because the
            client asked for smaller pictures there, and the 84% it always had
            from 640px up.

            Both widths are stated here as utilities rather than borrowed from
            .photo-frame, which the site's other framed photos wear: that class
            is written for a frame that fills its column on a desktop, and this
            arch is 84% of one. Two utilities at one breakpoint is also the
            honest way round — .photo-frame sets width in the components layer,
            so a w-[84%] utility beside it would quietly outrank it at every
            width, phone included, and the shrink would never happen.

            The overlap that tucks the arch under the title tightens with it: at
            -mt-3 the dome met the title's baseline when the arch was wider and
            its curve started further out, and now that a subtitle sits between
            them there is nothing to tuck into — so the pull is dropped on a
            phone and kept, smaller, from sm up where the title is 7xl and the
            dome still rises into it. */}
        {/* The arch comes to rest from slightly too large rather than sliding
            up into place. zoom is the one arrival whose hidden state carries
            neither a y nor a rotate, which is what this photograph needs: the
            sm:-mt-2 below tucks the dome up under the title, and both tilt
            (3.5°) and the default rise would visibly break that alignment on
            the way in. */}
        <Reveal delay={0.1} kind="zoom" className="mx-auto mt-2 w-[78%] sm:-mt-2 sm:w-[84%]">
          <div className="relative aspect-[3/4] overflow-hidden rounded-t-full shadow-[0_24px_50px_-28px_rgba(18,20,19,0.38)]">
            {/* A column of min(28rem, 100vw less the Section gutters, which
                are 1.25rem a side below 400px and 1.5rem above), of which the
                arch is 78vw − 31px, then 78vw − 37px, until 78% of 28rem tops
                out at 350px around 496px; then 84% of 28rem — 376px — from
                640px up, exactly as before. */}
            <ImageSlot
              image={families.image}
              sizes="(max-width: 399px) calc(78vw - 31px), (max-width: 495px) calc(78vw - 37px), (max-width: 639px) 350px, 376px"
            />
          </div>
        </Reveal>

        <Reveal delay={0.15} className="mt-8">
          <p className="names text-[2.6rem] leading-tight text-ink sm:text-[3.2rem]">
            {partnerOne.firstName} <span className="text-[0.85em]">&amp;</span> {partnerTwo.firstName}
          </p>
          {/* Both lines are long and widely tracked: at text-lg "16 to 21 February
              2027" and "Bafoussam & Limbe" each wrapped on a 320px screen */}
          <p className="mt-2 font-display text-[0.95rem] uppercase tracking-[0.1em] text-ink/85 sm:text-lg sm:tracking-[0.14em]">
            {event.displayDate}
          </p>
          <p className="mt-1 font-display text-base tracking-[0.06em] text-stone sm:text-lg sm:tracking-[0.08em]">
            {venue.name}
          </p>
        </Reveal>

        {/* Both names in full, which is a statement of its own and keeps the
            whole mt-16 of air the introduction used to share with it. It is
            dropped entirely until surnames are in the content file, so the
            section does not end on a repeat of the script names above. */}
        {showFullNames && (
          <Reveal delay={0.2} className="mt-16 w-full">
            <p className="font-display text-2xl font-semibold text-ink">
              {partnerOne.fullName} <span className="font-normal italic text-gold">&amp;</span> {partnerTwo.fullName}
            </p>
          </Reveal>
        )}

        {(partnerOne.parents || partnerTwo.parents) && (
          <div className="mt-10 grid w-full grid-cols-1 gap-8 border-t border-sand pt-10 sm:grid-cols-2">
            {partnerOne.parents && <Parents relation={partnerOne.relation} parents={partnerOne.parents} />}
            {partnerTwo.parents && <Parents relation={partnerTwo.relation} parents={partnerTwo.parents} />}
          </div>
        )}
      </div>
    </Section>
  );
}

function Parents({ relation, parents }: { relation: string; parents: string }) {
  return (
    <Reveal className="flex flex-col items-center">
      <p className="text-[0.62rem] uppercase tracking-[0.26em] text-taupe">{relation}</p>
      <p className="mt-1 font-display text-lg italic text-stone">{parents}</p>
    </Reveal>
  );
}
