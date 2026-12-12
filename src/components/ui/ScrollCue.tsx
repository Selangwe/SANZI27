"use client";

import { CaretDown } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * A single quiet caret under the full-screen invitation card. After the
 * envelope opens the card fills the screen and looks "finished", so guests
 * need one hint that the page continues. No label; still under reduced motion.
 *
 * The bob is wound up when the cue is hidden as well, not only under reduced
 * motion: `repeat: Infinity` keeps a frame loop running on an element nobody
 * can see, and on the mid-range Androids most guests are holding that is a
 * whole animation's worth of battery and main thread spent on nothing.
 *
 * The caret is pinned to the bottom edge, so it reads the safe-area inset —
 * otherwise an iPhone's home indicator sits right on top of it.
 */
export function ScrollCue({ visible = true }: { visible?: boolean }) {
  const reduce = useReducedMotion();
  const bob = visible && !reduce;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 text-stone"
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 0.8 : 0, y: bob ? [0, 5, 0] : 0 }}
      transition={{
        opacity: { duration: 1, delay: visible ? 0.8 : 0 },
        y: bob ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0 },
      }}
    >
      <CaretDown size={22} weight="light" />
    </motion.div>
  );
}
