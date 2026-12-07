import type { Metadata } from "next";
import { InvitationExperience } from "@/components/InvitationExperience";
import { JsonLd } from "@/components/seo/JsonLd";
import { weddingEventSchema, websiteSchema } from "@/lib/schema";

/**
 * Canonical lives here rather than in the root layout, so /stay can declare its
 * own. Title and description are inherited from the layout: this is the page
 * they were written for.
 */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <JsonLd schema={[websiteSchema(), weddingEventSchema()]} />
      <InvitationExperience />
    </>
  );
}
