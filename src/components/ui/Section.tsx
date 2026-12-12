/**
 * The standard band of content: centred, gutters on the sides, air above and
 * below.
 *
 * The vertical rhythm is set twice on purpose. Desktop keeps its generous 8rem,
 * but 6rem of air top and bottom on a phone meant a guest scrolling past eight
 * sections on a slow connection spent most of the journey looking at nothing,
 * so phones get 4rem — still clearly a break between sections, a third less
 * scrolling to reach the RSVP. The gutter narrows by a quarter-rem below 400px,
 * where every pixel of line-length counts; from 400px up it is the same 1.5rem
 * as it ever was.
 */
export function Section({
  id,
  children,
  className = "",
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`relative px-5 py-16 min-[400px]:px-6 sm:py-32 ${className}`}>
      <div className="mx-auto w-full max-w-5xl">{children}</div>
    </section>
  );
}
