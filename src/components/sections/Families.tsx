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

        <Reveal delay={0.1} className="-mt-3 w-[84%] sm:-mt-4">
          <div className="relative aspect-[3/4] overflow-hidden rounded-t-full shadow-[0_24px_50px_-28px_rgba(18,20,19,0.38)]">
            {/* The arch is 84% of a column that is itself min(28rem, 100vw less
                the Section gutters), so below 496px it is 84vw minus the gutters
                rather than 84vw — within a percent of the real box either side
                of the 400px point where the gutter widens */}
            <ImageSlot image={families.image} sizes="(max-width: 496px) calc(84vw - 36px), 380px" />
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

        <Reveal delay={0.2} className="mt-16 w-full">
          <p className="font-display text-lg italic text-stone">{families.intro}</p>
          {showFullNames && (
            <p className="mt-2 font-display text-2xl font-semibold text-ink">
              {partnerOne.fullName} <span className="font-normal italic text-gold">&amp;</span> {partnerTwo.fullName}
            </p>
          )}
        </Reveal>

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
