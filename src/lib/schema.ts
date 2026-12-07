import { wedding } from "@/content/wedding";
import { siteUrl } from "./site";

/**
 * JSON-LD structured data, built from the same content file the pages render,
 * so the markup can never drift from what a guest actually reads.
 *
 * Rendered by <JsonLd> (src/components/seo/JsonLd.tsx). Validate changes with
 * https://validator.schema.org/ and Google's Rich Results Test.
 */

const { couple, event, venue, celebrations, lodging } = wedding;
const coupleNames = `${couple.partnerOne.firstName} & ${couple.partnerTwo.firstName}`;

/** Absolute URL — schema.org wants fully qualified ones, never site-relative. */
const abs = (path: string) => `${siteUrl}${path}`;

const organizer = {
  "@type": "Organization",
  name: couple.weddingName,
  url: siteUrl,
} as const;

/**
 * One celebration (court wedding, church, reception…). `start` is empty for the
 * days whose hour is not settled yet, so fall back to the date alone: a
 * date-only startDate is valid, and is honest about what is actually known.
 */
function subEvent(
  e: (typeof celebrations.cities)[number]["days"][number]["events"][number],
  city: string,
  date: string,
) {
  return {
    "@type": "Event",
    name: `${e.name} — ${coupleNames}`,
    // The celebrations all live in one section of the invitation; there is no
    // per-event page to point at, so each links to where it is described.
    url: abs("/#celebrations"),
    startDate: e.start || date,
    ...(e.end ? { endDate: e.end } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: e.venue,
      address: {
        "@type": "PostalAddress",
        addressLocality: city,
        addressCountry: "CM",
      },
    },
    description: `${e.name} in ${city}. Dress code: ${e.dressCode}. Colours: ${e.colours}.`,
    organizer,
  };
}

/** The wedding itself, with every celebration hanging off it as a subEvent. */
export function weddingEventSchema() {
  const subEvents = celebrations.cities.flatMap((c) =>
    c.days.flatMap((d) => d.events.map((e) => subEvent(e, c.city, d.date))),
  );
  const dates = event.dates;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${coupleNames}: Wedding Celebrations`,
    url: siteUrl,
    startDate: event.start || dates[0],
    endDate: dates[dates.length - 1],
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    description: `${couple.tagline} — ${coupleNames} celebrate their wedding in ${venue.name}, Cameroon, from ${event.displayDate}.`,
    image: [abs(wedding.cover.image.src)],
    location: {
      "@type": "Place",
      name: venue.name,
      address: {
        "@type": "PostalAddress",
        addressLocality: venue.name,
        addressCountry: "CM",
      },
    },
    organizer,
    subEvent: subEvents,
  };
}

/** Identifies the site itself, and names it for the search result. */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: `${coupleNames}: Wedding Invitation`,
    alternateName: couple.weddingName,
    url: siteUrl,
    inLanguage: "en-GB",
  };
}

/** Where /stay sits relative to the invitation, for the breadcrumb trail. */
export function stayBreadcrumbSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: `${coupleNames}: Wedding Invitation`,
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: lodging.title,
        item: abs("/stay"),
      },
    ],
  };
}

/** Each recommended hotel, as an ItemList of places near the celebrations. */
export function stayHotelsSchema() {
  const hotels = lodging.areas.flatMap((area) =>
    area.hotels.map((h) => ({ ...h, city: area.city })),
  );

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${lodging.title} — ${coupleNames}`,
    itemListElement: hotels.map((h, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "LodgingBusiness",
        name: h.name,
        description: h.description,
        address: {
          "@type": "PostalAddress",
          addressLocality: h.city,
          addressCountry: "CM",
        },
      },
    })),
  };
}
