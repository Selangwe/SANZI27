import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { StayPage } from "@/components/stay/StayPage";
import { wedding } from "@/content/wedding";
import { stayBreadcrumbSchema, stayHotelsSchema } from "@/lib/schema";

const { partnerOne, partnerTwo } = wedding.couple;
const title = `${wedding.lodging.title}: ${partnerOne.firstName} & ${partnerTwo.firstName}`;
const ogAlt = `${partnerOne.firstName} & ${partnerTwo.firstName}: wedding invitation`;
const description = `Hotels near the ${wedding.couple.weddingName} celebrations in ${wedding.venue.name}, Cameroon.`;

export const metadata: Metadata = {
  title,
  description,
  // Both are set explicitly: a canonical or an og:url in the root layout is
  // inherited, which would point this page at the home page instead of itself.
  alternates: { canonical: "/stay" },
  openGraph: {
    title,
    description,
    type: "article",
    url: "/stay",
    siteName: wedding.couple.weddingName,
    // Reuse the invitation's preview card rather than drawing a second one, so
    // a shared /stay link still unfurls as the wedding rather than as nothing.
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: ogAlt }],
  },
  twitter: { card: "summary_large_image" },
};

export default function Stay() {
  return (
    <>
      <JsonLd schema={[stayBreadcrumbSchema(), stayHotelsSchema()]} />
      <StayPage />
    </>
  );
}
