"use client";

import { CalendarPlus } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { wedding } from "@/content/wedding";
import { Reveal } from "../ui/Reveal";
import { Section } from "../ui/Section";
import { SectionHeading } from "../ui/SectionHeading";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function Countdown() {
  const { countdown, event } = wedding;

  return (
    <Section id="countdown" className="bg-ivory">
      <SectionHeading title={countdown.heading} subtitle={countdown.subtitle} />

      <div className="mt-14 grid items-center gap-14 md:grid-cols-2 md:gap-20">
        <Reveal>
          <MonthCalendar dates={event.dates} />
        </Reveal>

        <Reveal delay={0.15} className="flex flex-col items-center">
          <Timer target={event.start} />
          <p className="mt-8 font-display text-xl italic text-stone">{event.displayDate}</p>
          <div className="mt-8 flex flex-col items-center gap-4">
            <a href="/calendar.ics" className="btn btn-outline bg-ivory">
              <CalendarPlus size={16} weight="light" />
              {countdown.addToCalendarLabel}
            </a>
            <p className="max-w-xs text-center text-xs leading-relaxed text-stone">
              Adds every celebration to your phone&apos;s calendar, with venues and dress codes.
            </p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

/** One month, with every celebration day circled (all dates are in the same month). */
function MonthCalendar({ dates }: { dates: readonly string[] }) {
  const [year, month] = dates[0].split("-").map(Number);
  const days = new Set(dates.map((d) => Number(d.split("-")[2])));
  const cells = useMemo(() => {
    const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  }, [year, month]);

  return (
    // Narrower gutters on a phone: seven day columns have to share whatever is
    // left inside the card, and on a 320px screen the wider padding squeezed
    // them until the dates crowded each other.
    <div className="card mx-auto w-full max-w-sm px-4 py-7 sm:px-6 sm:py-8">
      <p className="text-center font-display text-2xl font-semibold text-ink sm:text-3xl">
        {MONTHS[month - 1]} {year}
      </p>
      <div className="mt-6 grid grid-cols-7 gap-y-2 text-center">
        {WEEKDAYS.map((w, i) => (
          <span key={i} className="pb-2 text-[0.6rem] uppercase tracking-[0.2em] text-taupe">
            {w}
          </span>
        ))}
        {cells.map((d, i) => (
          <span key={i} className="relative flex aspect-square items-center justify-center text-sm">
            {d !== null && days.has(d) ? (
              <>
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-[8%] rounded-full bg-gold/15 ring-1 ring-gold/40"
                  initial={{ scale: 0.4, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.3 }}
                />
                <span className="relative font-semibold text-gold">{d}</span>
              </>
            ) : (
              <span className={d ? "text-ink/60" : ""}>{d}</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * The time left to the first ceremony.
 *
 * State is the whole number of seconds left rather than the clock: a tick that
 * lands inside the same second stores the same number, React drops the render,
 * and the four digits repaint once a second at most. The interval also stops
 * itself once the day arrives, and a phone that sleeps or is put in the
 * background resyncs on return instead of carrying on from a stale count.
 */
function Timer({ target }: { target: string }) {
  const targetMs = useMemo(() => new Date(target).getTime(), [target]);
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const secondsLeft = () => Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
    let id: ReturnType<typeof setInterval> | undefined;
    const tick = () => {
      const s = secondsLeft();
      setLeft(s);
      if (s === 0 && id !== undefined) clearInterval(id);
    };
    tick();
    if (secondsLeft() > 0) id = setInterval(tick, 1000);
    const resync = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener("visibilitychange", resync);
    return () => {
      if (id !== undefined) clearInterval(id);
      document.removeEventListener("visibilitychange", resync);
    };
  }, [targetMs]);

  const parts =
    left === null
      ? null
      : {
          Days: Math.floor(left / 86_400),
          Hours: Math.floor(left / 3_600) % 24,
          Minutes: Math.floor(left / 60) % 60,
          Seconds: left % 60,
        };

  if (left === 0) {
    return <p className="names text-[2.5rem] text-ink sm:text-5xl">Today&apos;s the day!</p>;
  }

  return (
    <div className="grid w-full max-w-sm grid-cols-4 divide-x divide-sand" role="timer" aria-live="off">
      {(["Days", "Hours", "Minutes", "Seconds"] as const).map((label) => {
        const value = parts ? parts[label] : null;
        return (
          <div key={label} className="flex flex-col items-center px-1">
            {/* Four columns across a 320px screen give each about 70px, and
                2.6rem digits over a widely tracked "Seconds" did not fit it */}
            <span className="relative h-11 overflow-hidden font-display text-[2.3rem] font-medium leading-[2.75rem] tabular-nums text-gold sm:h-14 sm:text-5xl sm:leading-[3.5rem]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={value ?? "x"}
                  className="block"
                  initial={{ y: "-60%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: "60%", opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  {String(value ?? 0).padStart(2, "0")}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="mt-2 text-[0.55rem] uppercase tracking-[0.14em] text-taupe sm:text-[0.58rem] sm:tracking-[0.25em]">
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
