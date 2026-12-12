"use client";

import { CaretDown } from "@phosphor-icons/react";
import { wedding } from "@/content/wedding";
import { Reveal } from "../ui/Reveal";
import { Section } from "../ui/Section";
import { SectionHeading } from "../ui/SectionHeading";

/**
 * The questions, as native <details> rather than buttons wired to state.
 *
 * On a phone on a slow connection the answers open before (or entirely
 * without) our JavaScript arriving, a screen reader announces each row as a
 * disclosure with no ARIA of ours, and the browser's own find-in-page can
 * reach a closed answer. `name` keeps the group exclusive — the behaviour the
 * old single-open state gave us — and browsers that don't know the attribute
 * simply let several stand open. The whole row is the <summary>, so the tap
 * target is the full width of the card.
 */
export function Faq() {
  const { faq } = wedding;

  return (
    <Section id="faq" className="paper">
      <SectionHeading title={faq.heading} />

      <Reveal className="mx-auto mt-14 max-w-2xl border-t border-sand">
        {faq.items.map((item, i) => (
          <details key={item.q} name="faq" open={i === 0} className="group border-b border-sand">
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold [&::-webkit-details-marker]:hidden">
              <span className="w-3 shrink-0 font-display text-sm font-semibold text-gold" aria-hidden="true">
                Q
              </span>
              <span className="flex-1 text-[0.95rem] font-normal text-ink">{item.q}</span>
              <CaretDown
                size={16}
                weight="light"
                aria-hidden="true"
                className="shrink-0 text-taupe transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <div className="flex gap-4 pb-6 pr-8">
              <span className="w-3 shrink-0 font-display text-sm font-semibold text-taupe" aria-hidden="true">
                A
              </span>
              <p className="text-[0.95rem] leading-relaxed text-ink/70">{item.a}</p>
            </div>
          </details>
        ))}
      </Reveal>
    </Section>
  );
}
