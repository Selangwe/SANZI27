"use client";

import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
  type Target,
  type Transition,
} from "framer-motion";

/**
 * How an element arrives when it scrolls into view.
 *
 *   rise    fade upwards — the quiet default, for paragraphs and headings
 *   pop     springs up from small, with a little overshoot — titles, figures
 *   bounce  drops in and settles with a bob — cards, chips, buttons
 *   drift   floats in from the side, slowly — photographs, wide panels
 *   tilt    swings straight from a slight angle — anything paper-like
 *   zoom    settles back from slightly too large — full-bleed images
 */
export type RevealKind = "rise" | "pop" | "bounce" | "drift" | "tilt" | "zoom";

type Props = Omit<HTMLMotionProps<"div">, "initial" | "whileInView" | "transition"> & {
  delay?: number;
  /** Distance (px) the element travels while fading in (rise, bounce, drift) */
  y?: number;
  kind?: RevealKind;
  /** Which way `drift` comes from */
  from?: "left" | "right";
  /** How much of the element must show before it animates (0–1) */
  amount?: number;
};

const EASE_LUXE = [0.22, 1, 0.36, 1] as const;

function steps(kind: RevealKind, y: number, from: "left" | "right"): { hidden: Target; transition: Transition } {
  switch (kind) {
    case "pop":
      return {
        hidden: { opacity: 0, scale: 0.84, y: y * 0.5 },
        transition: { type: "spring", stiffness: 260, damping: 18, mass: 0.9 },
      };
    case "bounce":
      return {
        hidden: { opacity: 0, y: y * 1.4, scale: 0.96 },
        transition: { type: "spring", stiffness: 420, damping: 13, mass: 0.8 },
      };
    case "drift":
      return {
        hidden: { opacity: 0, x: from === "right" ? y * 1.6 : -y * 1.6 },
        transition: { duration: 1.3, ease: EASE_LUXE },
      };
    case "tilt":
      return {
        hidden: { opacity: 0, rotate: from === "right" ? 3.5 : -3.5, y: y * 0.7, scale: 0.97 },
        transition: { type: "spring", stiffness: 180, damping: 16 },
      };
    case "zoom":
      return {
        hidden: { opacity: 0, scale: 1.08 },
        transition: { duration: 1.4, ease: EASE_LUXE },
      };
    default:
      return { hidden: { opacity: 0, y }, transition: { duration: 1, ease: EASE_LUXE } };
  }
}

/**
 * Fades an element in as it scrolls into view, in one of the styles above.
 *
 * Guests who ask their device for less motion get a plain fade: every style
 * here moves, scales or turns the element, and MotionConfig's reducedMotion
 * only strips transforms — the travel distances are dropped here as well so
 * nothing starts off-position.
 */
export function Reveal({
  delay = 0,
  y = 28,
  kind = "rise",
  from = "left",
  amount = 0.25,
  children,
  ...rest
}: Props) {
  const reduce = useReducedMotion();
  const { hidden, transition } = steps(kind, y, from);

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : hidden}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
      viewport={{ once: true, amount }}
      transition={reduce ? { duration: 0.4, delay } : { ...transition, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * A gentle, endless float — for ornaments, crests, leaves and other small
 * decorations. Still (and weightless) under reduced motion.
 */
export function Float({
  distance = 7,
  duration = 5,
  delay = 0,
  sway = 0,
  children,
  ...rest
}: HTMLMotionProps<"div"> & {
  /** How far it rises and falls, in px */
  distance?: number;
  duration?: number;
  delay?: number;
  /** Degrees of rotation added to the drift */
  sway?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div {...(rest as React.ComponentProps<"div">)}>{children as React.ReactNode}</div>;

  return (
    <motion.div
      animate={{ y: [0, -distance, 0], rotate: sway ? [-sway, sway, -sway] : 0 }}
      transition={{
        y: { duration, repeat: Infinity, ease: "easeInOut", delay },
        rotate: { duration: duration * 1.6, repeat: Infinity, ease: "easeInOut", delay },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Reveals its children one after another. Each child is wrapped, so a list of
 * cards can be handed over as-is:
 *
 *   <Stagger kind="bounce">{cards.map(…)}</Stagger>
 */
export function Stagger({
  kind = "bounce",
  gap = 0.09,
  delay = 0,
  y,
  className = "",
  children,
}: {
  kind?: RevealKind;
  /** Seconds between one child and the next */
  gap?: number;
  delay?: number;
  y?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const items = Array.isArray(children) ? children : [children];
  return (
    <div className={className}>
      {items.map((child, i) => (
        <Reveal key={i} kind={kind} y={y} delay={delay + i * gap}>
          {child}
        </Reveal>
      ))}
    </div>
  );
}
