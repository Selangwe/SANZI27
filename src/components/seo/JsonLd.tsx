/**
 * Renders a JSON-LD block. Next's own guidance is a plain <script> tag rather
 * than next/script, because structured data is read by crawlers, not executed.
 *
 * `<` is escaped to its unicode form so a stray "</script>" inside the content
 * can never close the tag early. The content is a checked-in TypeScript file,
 * not user input, but the escape costs nothing and keeps the pattern safe if
 * guest-supplied text (a gallery caption, say) is ever folded into the markup.
 */
export function JsonLd({ schema }: { schema: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\u003c"),
      }}
    />
  );
}
