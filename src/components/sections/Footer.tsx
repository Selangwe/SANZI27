"use client";

import Link from "next/link";
import { wedding } from "@/content/wedding";
import { Reveal } from "../ui/Reveal";

export function Footer() {
  const { couple, event, footer } = wedding;
  return (
    // max() with env() gives 4rem on every phone, because the inset is smaller
    // than that: added to the 4rem instead, so a notched phone's home bar does
    // not sit on top of the last line.
    <footer className="paper border-t border-sand px-6 pb-[calc(4rem_+_env(safe-area-inset-bottom))] pt-20 text-center">
      <Reveal className="flex flex-col items-center">
        <p className="font-display text-lg italic text-stone">{footer.closing}</p>
        <p className="names mt-2 flex flex-col items-center text-[3rem] leading-tight text-ink sm:flex-row sm:gap-4 sm:text-6xl">
          <span>{couple.partnerOne.firstName}</span>
          <span className="font-display text-3xl italic text-gold">&amp;</span>
          <span>{couple.partnerTwo.firstName}</span>
        </p>
        <p className="mt-6 font-display text-lg italic text-stone">{couple.tagline}</p>
        <p className="mt-6 font-display text-lg text-stone">{event.shortDate}</p>
        <p className="mt-1 text-sm text-gold">{couple.hashtag}</p>
        <Link
          href="/stay"
          // The last link on the page, and the one a thumb reaches for after a
          // long scroll: given a 44px box rather than the height of its capitals.
          className="mt-6 inline-flex min-h-11 items-center px-3 text-[0.66rem] font-medium uppercase tracking-[0.24em] text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
        >
          {wedding.lodging.linkLabel}
        </Link>
      </Reveal>
    </footer>
  );
}
