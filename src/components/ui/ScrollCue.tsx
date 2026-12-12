"use client";

import { CaretDown } from "@phosphor-icons/react";
import { motion } from "framer-motion";

/**
 * The one thing on the full-screen invitation card that says the page
 * continues. After the envelope opens the card fills the screen and looks
 * finished, and a bare caret was not enough: this is a labelled control, built
 * to look like the envelope's "Tap to open" so the two read as the same
 * invitation speaking twice.
 *
 * It scrolls the guest on itself rather than being a link to #cover: the page
 * sets its own scroll position on mount (see InvitationExperience) and keeps
 * scrolling locked until the envelope is open, so a hash jump would be fighting
 * it. `behavior` is deliberately left unspecified — the browser then uses the
 * page's own scroll-behavior, which globals.css sets to smooth and turns off
 * for a guest who has asked for less motion.
 *
 * The breath is the CSS .zoom-pulse keyframe, and it is only on the button once
 * the cue is visible. An animation on an element nobody can see still keeps a
 * loop running, and on the mid-range Androids most guests are holding that is a
 * whole animation's worth of battery spent on nothing. While it is invisible
 * the button is also inert and out of the tab order: the <main> around it is
 * only inert until the envelope opens, and the cue stays mounted for the rest
 * of the visit, so a guest tabbing through must not land on a button that is
 * not there yet.
 *
 * The strip is pinned to the bottom edge, so it reads the safe-area inset —
 * otherwise an iPhone's home indicator sits right on top of the button — and it
 * is lifted above both the card and the ink shade that fades in over the card
 * as the guest scrolls.
 */
export function ScrollCue({ visible = true }: { visible?: boolean }) {
  const onward = () => {
    const next = document.getElementById("cover");
    if (next) window.scrollTo({ top: next.getBoundingClientRect().top + window.scrollY });
  };

  return (
    <motion.div
      // The strip spans the card and centres the button with flex rather than a
      // translate: .zoom-pulse owns `transform` while the button breathes, and
      // a translate on the button is exactly what those keyframes would
      // overwrite. The strip itself takes no taps — only the button does — so
      // a full-width band across the bottom of the card costs nothing.
      className="pointer-events-none absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 flex justify-center px-[max(1rem,env(safe-area-inset-left),env(safe-area-inset-right))]"
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 1, delay: visible ? 0.8 : 0 }}
    >
      <button
        type="button"
        onClick={onward}
        // tabIndex as well as inert: inert only arrived in Safari 15.5, and the
        // guests on older iPhones should not be able to focus it either.
        inert={!visible}
        tabIndex={visible ? 0 : -1}
        aria-hidden={visible ? undefined : true}
        className={`btn btn-sage-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory ${
          visible ? "pointer-events-auto zoom-pulse" : ""
        }`}
      >
        Scroll down
        <CaretDown size={16} weight="bold" aria-hidden="true" />
      </button>
    </motion.div>
  );
}
