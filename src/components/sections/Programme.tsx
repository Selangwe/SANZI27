"use client";

import {
  Bank,
  CaretLeft,
  CaretRight,
  Camera,
  Car,
  Champagne,
  Church,
  Confetti,
  Fire,
  ForkKnife,
  Guitar,
  HandWaving,
  Hourglass,
  MusicNotes,
  type Icon,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { wedding, type ProgrammePart } from "@/content/wedding";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

type Group = (typeof wedding.programme.groups)[number];
type Part = ProgrammePart;

const ICONS: Record<Part["items"][number]["icon"], Icon> = {
  court: Bank,
  camera: Camera,
  toast: Champagne,
  break: Hourglass,
  welcome: HandWaving,
  drum: MusicNotes,
  church: Church,
  meal: ForkKnife,
  tour: Car,
  entrance: Confetti,
  grill: Fire,
  band: Guitar,
};

/**
 * The day programmes as a horizontal canvas of cards: Civil and Traditional
 * share one outer card split by an inset divider, the Church wedding stands on
 * its own. The track is wider than the screen on purpose — the next card is cut
 * off at the edge and fades out there, so it reads as "swipe for more".
 */
export function Programme() {
  const { programme, couple } = wedding;

  return (
    <section
      id="programme"
      className="paper relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-5xl px-6">
        <SectionHeading title={programme.heading} subtitle={programme.subtitle} />
      </div>

      <Track groups={programme.groups} label={programme.heading} />

      <Reveal className="mx-auto mt-10 w-full max-w-5xl px-6 text-center">
        <p className="font-display text-2xl tracking-[0.3em] text-gold">{couple.weddingName}</p>
        <p className="mt-2 font-display text-lg italic text-stone">{couple.tagline}</p>
      </Reveal>
    </section>
  );
}

/** The scrollable canvas, its edge fades, the dots and the desktop arrows. */
function Track({ groups, label }: { groups: readonly Group[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  /** Which card sits nearest the left edge; also lights the matching dot. */
  const [active, setActive] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  /**
   * Where each card starts in the track's own scroll coordinates, how far the
   * track can scroll, and the scroll padding the snap positions allow for.
   *
   * Taking these needs layout, which forces the browser to reflow — doing it on
   * every scroll event is what makes a swipe stutter on a mid-range Android, so
   * they are measured once per layout change and the scroll handler reads only
   * `scrollLeft`. Offsets come from getBoundingClientRect rather than
   * offsetLeft because from md up a two-part group is itself a positioned card,
   * so its halves' offsetLeft is measured against the group, not the track.
   */
  const stops = useRef<{ left: number; group: number }[]>([]);
  const max = useRef(0);
  const pad = useRef(0);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    max.current = el.scrollWidth - el.clientWidth;
    pad.current = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const origin = el.getBoundingClientRect().left - el.scrollLeft;
    /*
     * Cards carry data-group, and every one that has a box becomes a stop. The
     * boxless ones are skipped: on a phone a two-part group's wrapper is
     * display: contents, so it has no position of its own while each of its
     * halves is a card on the canvas in its own right.
     *
     * Each half needs its own stop. Keeping only the leftmost tag per group —
     * which this did, to give goTo() the group's starting edge — left the
     * Traditional Wedding card with no stop at all, and at 82vw cards its snap
     * position is very nearly equidistant between Bafoussam's stop behind it
     * and Limbe's ahead; `scroll-snap-type: proximity` does not promise to
     * land on it, and a few pixels either way lit the Limbe dot while a guest
     * was still reading Bafoussam. Duplicates per group are harmless instead:
     * both of these stops carry the same group, so whichever is nearest lights
     * the same dot, and goTo() takes the first — querySelectorAll is in
     * document order, so that is still the leftmost.
     */
    const next: { left: number; group: number }[] = [];
    for (const card of el.querySelectorAll<HTMLElement>("[data-group]")) {
      if (!card.offsetWidth) continue;
      next.push({
        left: card.getBoundingClientRect().left - origin,
        group: Number(card.dataset.group ?? 0),
      });
    }
    stops.current = next;
  }, []);

  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const x = el.scrollLeft;
    const end = x > max.current - 8;
    setAtStart(x < 8);
    setAtEnd(end);
    if (!stops.current.length) return;
    let nearest = stops.current[0].group;
    let best = Infinity;
    for (const stop of stops.current) {
      const d = Math.abs(stop.left - pad.current - x);
      if (d < best) {
        best = d;
        nearest = stop.group;
      }
    }
    // At the far end the last card is fully in view even on wide screens, so
    // light its dot rather than the one still nearest the left edge.
    setActive(end ? stops.current[stops.current.length - 1].group : nearest);
  }, []);

  // A native scroll fires faster than the phone paints, so coalesce to one
  // reading per frame.
  const frame = useRef(0);
  const onScroll = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      sync();
    });
  }, [sync]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const remeasure = () => {
      measure();
      sync();
    };
    remeasure();
    // A ResizeObserver catches rotation, the Android address bar coming and
    // going, and any reflow that changes the track's box — a resize listener
    // alone misses the last of those. Older Android browsers have no such
    // observer, so they keep the listener.
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(remeasure) : null;
    if (observer) observer.observe(el);
    else window.addEventListener("resize", remeasure);
    return () => {
      if (observer) observer.disconnect();
      else window.removeEventListener("resize", remeasure);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [measure, sync]);

  // No `behavior` on either of these: left to the default, the scroll follows
  // the track's CSS scroll-behavior, which globals.css turns off for guests who
  // have asked for less motion. Passing "smooth" here would animate regardless.
  const nudge = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8 });
  };

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    measure();
    const stop = stops.current.find((s) => s.group === i);
    if (stop) el.scrollTo({ left: Math.max(0, stop.left - pad.current) });
  };

  return (
    <div className="relative mt-10">
      <div className="prog-mask">
        <div
          ref={ref}
          onScroll={onScroll}
          tabIndex={0}
          role="region"
          aria-label={label}
          className="prog-track no-scrollbar flex items-start gap-5 overflow-x-auto overscroll-x-contain pb-4 pt-1 md:items-stretch md:gap-8"
        >
          {groups.map((group, g) =>
            group.parts.length > 1 ? (
              <div
                key={group.id}
                data-group={g}
                className="prog-group"
              >
                {/* Inset divider: separated from the outer border, per the sketch */}
                <span aria-hidden="true" className="absolute inset-y-10 left-1/2 hidden w-px bg-sand md:block" />
                {group.parts.map((part, p) => (
                  <Panel
                    key={part.title}
                    part={part}
                    delay={p * 0.08}
                    group={g}
                    tagOnPhone
                    className="card w-[82vw] shrink-0 snap-start md:w-1/2 md:rounded-none md:border-0 md:bg-transparent md:shadow-none"
                  />
                ))}
              </div>
            ) : (
              <Panel
                key={group.id}
                part={group.parts[0]}
                delay={0}
                group={g}
                tag
                className="card w-[82vw] shrink-0 snap-start md:w-[min(30rem,72vw)]"
              />
            ),
          )}
        </div>
      </div>

      {/* Affordances, so the cut-off card reads as "there is more" */}
      <div className="mx-auto mt-5 flex w-full max-w-5xl items-center justify-center gap-2 px-6 sm:gap-5">
        <Arrow dir={-1} onClick={() => nudge(-1)} disabled={atStart} />
        <div className="flex items-center">
          {groups.map((group, i) => (
            // The dot itself is 8px tall, so the button around it carries a 44px
            // square of hit area instead — a thumb should not have to find the
            // pill. The padding is also what spaces the dots apart.
            <button
              key={group.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={"Go to programme " + (i + 1) + " of " + groups.length}
              aria-current={i === active}
              className="group flex h-11 w-11 items-center justify-center"
            >
              <span
                aria-hidden="true"
                className={
                  "h-2 rounded-full transition-all duration-300 " +
                  (i === active ? "w-6 bg-gold" : "w-2 bg-sand group-hover:bg-gold-soft")
                }
              />
            </button>
          ))}
        </div>
        <Arrow dir={1} onClick={() => nudge(1)} disabled={atEnd} />
      </div>
    </div>
  );
}

function Arrow({ dir, onClick, disabled }: { dir: 1 | -1; onClick: () => void; disabled: boolean }) {
  const Caret = dir === 1 ? CaretRight : CaretLeft;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === 1 ? "Next programme" : "Previous programme"}
      // Sage rather than sand on the resting border: it puts the arrows in the
      // same green as the chips and is the more visible of the two anyway (2.4:1
      // against the card against sand's 1.4:1). The caret and the hover fill were
      // already the deep sage, and both keep their 6.8:1 either way round.
      //
      // transition-colors, narrowed from transition-all so it no longer drags
      // the press squeeze out to the colours' 300ms. The squeeze lands instantly
      // here either way — a transition-* utility outranks .press's own easing,
      // being a layer above it — which on a tap is no loss at all.
      className="press flex h-11 w-11 items-center justify-center rounded-full border border-sage bg-ivory text-gold transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-ivory disabled:pointer-events-none disabled:opacity-30"
    >
      <Caret size={16} weight="light" aria-hidden="true" />
    </button>
  );
}

/** One wedding: its type, the date beneath it, then the running order. */
function Panel({
  part,
  delay,
  group,
  tag,
  tagOnPhone,
  className = "",
}: {
  part: Part;
  delay: number;
  group: number;
  /** This panel is itself a card on the canvas (a one-part group) */
  tag?: boolean;
  /** This panel is a card only on phones; on md+ its group is the card */
  tagOnPhone?: boolean;
  className?: string;
}) {
  return (
    <Reveal
      delay={delay}
      data-group={tag || tagOnPhone ? group : undefined}
      className={"flex flex-col px-6 py-7 sm:px-8 md:px-9 md:py-9 " + className}
    >
      <h3 className="font-display text-[1.7rem] font-semibold leading-tight text-ink">{part.title}</h3>
      <p className="mt-2 text-[0.66rem] font-medium uppercase tracking-[0.24em] text-gold">{part.date}</p>
      {part.place && <p className="mt-1 font-display text-lg italic text-stone">{part.place}</p>}

      {part.note && (
        <div className="mt-6 rounded-[0.5rem] border border-sand/70 bg-cream/60 px-4 py-3">
          <p className="text-[1rem] leading-snug text-ink">{part.note.label}</p>
          <p className="mt-1 text-[0.85rem] italic text-stone">{part.note.detail}</p>
        </div>
      )}

      {part.itemsLabel && <p className="eyebrow mt-7">{part.itemsLabel}</p>}

      <ol className={part.itemsLabel ? "mt-5" : "mt-6"}>
        {part.items.map((item, i) => {
          const ItemIcon = ICONS[item.icon];
          const last = i === part.items.length - 1;
          return (
            <li key={item.label} className="relative flex gap-4 pb-6 last:pb-0">
              {/* The line joining one step to the next, drawn in the same sage as the
                  chip rings it threads through, so the running order reads as one
                  green thread instead of a sage bead on a sand string. */}
              {!last && <span aria-hidden="true" className="absolute left-[1.1rem] top-10 bottom-1 w-px bg-sage" />}
              {/* The glyph keeps the deep sage and the couple's lighter sage carries
                  the disc and its ring, because the two sages cannot swap roles here:
                  #9caf88 as the glyph would sit at 2.4:1 on a white card, under the
                  3:1 a meaningful graphic has to clear, and these cards are read
                  outdoors on a phone. Deep sage on the 25% fill measures 5.6:1 on the
                  card and 5.3:1 on the paper, so the ornament reads green as a whole
                  while the part that carries the meaning stays legible. */}
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage/25 text-gold ring-1 ring-sage">
                <ItemIcon size={17} weight="light" aria-hidden="true" />
              </span>
              <div>
                {item.time && (
                  <p className="text-[0.66rem] font-medium uppercase tracking-[0.2em] text-taupe">{item.time}</p>
                )}
                {/* Untimed entries sit level with the icon instead of under a time */}
                <p className={(item.time ? "mt-1 " : "pt-2 ") + "text-[1rem] leading-snug text-ink"}>{item.label}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Reveal>
  );
}
