"use client";

import { Bed, Clock, MapPin } from "@phosphor-icons/react";
import Link from "next/link";
import { wedding, type DressSwatch } from "@/content/wedding";
import { mapsUrl } from "@/lib/calendar";
import { Reveal } from "../ui/Reveal";
import { Section } from "../ui/Section";
import { SectionHeading } from "../ui/SectionHeading";

type CelebrationEvent = (typeof wedding.celebrations.cities)[number]["days"][number]["events"][number];
/** The shape is the instruction: see DressSwatch in the content file. */
type Swatch = DressSwatch;

/**
 * Every celebration, grouped by city and day: venue, time, colours (as
 * swatches) and dress code, with a Maps link for each venue.
 */
export function Celebrations() {
  const { celebrations } = wedding;

  return (
    <Section id="celebrations" className="bg-ivory">
      <SectionHeading title={celebrations.heading} subtitle={celebrations.subtitle} />

      <div className="mt-14 space-y-20">
        {celebrations.cities.map(({ city, days }) => (
          <div key={city}>
            <Reveal className="text-center">
              {/* "Bafoussam" is one unbreakable word: at text-6xl it was as wide
                  as the whole column on a 320px screen, with nowhere to wrap */}
              <p className="names text-[2.75rem] leading-none text-ink sm:text-6xl">{city}</p>
              <p className="mt-2 text-[0.62rem] uppercase tracking-[0.3em] text-taupe">Cameroon</p>
            </Reveal>

            <div className="mt-10 space-y-12">
              {days.map((day) => (
                <div key={day.date}>
                  <Reveal className="flex items-center gap-4">
                    <span className="h-px flex-1 bg-sand" />
                    {/* "Saturday, 20 February 2027" between two rules: at text-lg
                        it squeezed them to a few pixels each on a phone */}
                    <p className="font-display text-[0.95rem] font-semibold text-gold sm:text-lg">{day.label}</p>
                    <span className="h-px flex-1 bg-sand" />
                  </Reveal>

                  <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                    {day.events.map((e, i) => (
                      <EventCard key={e.id} event={e} delay={i * 0.08} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Reveal className="mt-16 flex flex-col items-center text-center">
        <p className="font-display text-xl italic text-stone">Travelling in for the celebrations?</p>
        {/* Sage, and breathing: this is the one thing a guest travelling in has to
            find on this screen, and in near-black beside four cards of dress
            codes it read as one more piece of the furniture. */}
        <Link href="/stay" className="btn btn-sage zoom-pulse mt-5">
          <Bed size={16} weight="light" aria-hidden="true" />
          {wedding.lodging.linkLabel}
        </Link>
      </Reveal>
    </Section>
  );
}

function EventCard({ event: e, delay }: { event: CelebrationEvent; delay: number }) {
  return (
    <Reveal delay={delay} className="card flex flex-col px-6 py-7 sm:px-8">
      <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink sm:text-[1.7rem]">{e.name}</h3>

      <div className="mt-4 space-y-2 text-[0.95rem] text-ink/80">
        <p className="flex items-start gap-2.5">
          <MapPin size={18} weight="light" className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
          <span>{e.venue}</span>
        </p>
        <p className="flex items-start gap-2.5">
          <Clock size={18} weight="light" className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
          {/* The reception's 6:30–7:30 window is the arrival, not the whole
              evening, so the card says which — a muted second line rather than
              a parenthesis, so the time itself still reads at a glance. */}
          <span>
            {e.time || <span className="italic text-stone">Time to be announced</span>}
            {"timeNote" in e && e.timeNote ? (
              <span className="mt-0.5 block text-[0.78rem] uppercase tracking-[0.16em] text-taupe">{e.timeNote}</span>
            ) : null}
          </span>
        </p>
      </div>

      <div className="mt-6 border-t border-sand pt-5">
        <p className="text-[0.62rem] font-medium uppercase tracking-[0.24em] text-taupe">Colours</p>
        <Swatches swatches={e.swatches} />
        <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/80">{e.colours}</p>

        <p className="mt-5 text-[0.62rem] font-medium uppercase tracking-[0.24em] text-taupe">Dress code</p>
        <p className="mt-1 font-display text-xl font-semibold text-ink">{e.dressCode}</p>
      </div>

      <a
        href={mapsUrl(e.mapsQuery)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-outline mt-7 self-start"
      >
        <MapPin size={15} weight="light" aria-hidden="true" />
        {wedding.celebrations.mapsLabel}
      </a>
    </Reveal>
  );
}

/** A proportion bar when shares are given (e.g. 80% black / 20% sage), otherwise round chips. */
function Swatches({ swatches }: { swatches: readonly Swatch[] }) {
  const proportional = swatches.every((s) => typeof s.share === "number");

  if (proportional) {
    return (
      <div className="mt-3">
        {/* The church's 80% band is three near-whites on a cream card: behind a
            pale sand ring it read as a gap in the pill rather than a share of
            it, and the seam where it met the sage disappeared with it. So every
            band carries its own ink hairline on the inside — it draws the white
            band's own contour, and where two bands meet the pair of them make a
            double rule no eye can miss — and the ring itself steps up from sand
            to taupe so the pill has an outline against the card at all. */}
        <div className="flex h-7 overflow-hidden rounded-full ring-1 ring-taupe/50">
          {swatches.map((s) => (
            <span
              key={s.name}
              title={s.name}
              style={{
                width: `${s.share}%`,
                background: fill(s),
                boxShadow: "inset 0 0 0 1px rgba(18, 20, 19, 0.16)",
              }}
            />
          ))}
        </div>
        {/* "All shades of white 80%" is five words where the old labels were
            one: left to wrap freely it split between the name and its share.
            Each entry is one unbreakable unit instead, so the two of them sit
            on a single line on a 320px phone and break cleanly onto two if the
            type ever grows. */}
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.7rem] text-stone">
          {swatches.map((s) => (
            <span key={s.name} className="whitespace-nowrap">
              {s.name} {s.share}%
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3 flex flex-wrap gap-4">
      {swatches.map((s) => (
        <span key={s.name} className="flex items-center gap-2 text-[0.75rem] text-stone">
          <span className="h-8 w-8 rounded-full ring-1 ring-sand" style={{ background: fill(s) }} />
          {s.name}
        </span>
      ))}
    </div>
  );
}

/**
 * Plain colour, a wash across the shades one name covers, or a woven-looking
 * stripe for patterned cloth (Toghu, Ndup).
 *
 * The stripe wins if a swatch ever carried both: cloth is the stronger claim
 * about what a guest should be wearing, and nothing in the content sets the
 * two together.
 */
function fill(s: Swatch) {
  if (!s.accent?.length && s.blend?.length) {
    // An even wash left to right through the shades, not a gradient with a soft
    // centre: the church band stands for ivory, pearl and champagne equally, so
    // each gets its own third of the 80% rather than one of them owning the
    // middle. The stops are evenly spaced across however many shades are named.
    const shades = [s.hex, ...s.blend];
    const stops = shades.map((hex, i) => hex + " " + ((i / (shades.length - 1)) * 100).toFixed(1) + "%");
    return "linear-gradient(90deg, " + stops.join(", ") + ")";
  }
  if (!s.accent?.length) return s.hex;
  const stops: string[] = [];
  let at = 0;
  for (const accent of s.accent) {
    stops.push(`${s.hex} ${at}px ${at + 5}px`, `${accent} ${at + 5}px ${at + 7}px`);
    at += 7;
  }
  return `repeating-linear-gradient(45deg, ${stops.join(", ")})`;
}
