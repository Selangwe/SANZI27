import { Reveal } from "./Reveal";

/**
 * Section title. The small uppercase eyebrow is optional and used sparingly
 * (currently only on RSVP); most sections lead with the title alone. An
 * optional subtitle sits under the title for the sections whose content file
 * carries one — one quiet line of explanation, never a paragraph.
 *
 * The title's size lives in `.section-title` in globals.css, where clamp()
 * walks it up with the screen instead of stepping at a breakpoint: a 320px
 * Android and a 430px iPhone are nearly a third apart in width and should not
 * be handed the same heading.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <Reveal className={`flex flex-col items-center text-center ${className}`}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 className="section-title text-ink">{title}</h2>
      {subtitle && <p className="section-subtitle mt-4">{subtitle}</p>}
    </Reveal>
  );
}
