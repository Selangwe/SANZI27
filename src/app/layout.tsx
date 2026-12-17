import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Instrument_Serif, Jost, Playfair_Display } from "next/font/google";
import { wedding } from "@/content/wedding";
import { googleSiteVerification, indexable, siteUrl } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

/** Tall, condensed serif for the "With Our Families" title */
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument",
  display: "swap",
});

/**
 * The couple's names, and every line that carries their voice.
 *
 * This was Pinyon Script, a calligraphic face whose hairlines all but vanished
 * at any size — worst of all in gold foil on the near-black card. Playfair
 * Display at 600 keeps the romance of a high-contrast serif while actually
 * being readable: see `.names` in globals.css, which sets it everywhere.
 */
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

/**
 * The body sans, loaded as a variable font: no `weight` array.
 *
 * Asking for `weight: ["300", "400", "500"]` broke `next build` outright —
 * Turbopack failed all 9 Jost faces with "next/font/google queries have
 * exactly one entry", because Google serves one static file per subset for
 * all three weights and the duplicate URLs collide in the font import map.
 * Omitting `weight` requests the wght 100..900 axis instead, which is one
 * file per subset by design and resolves cleanly.
 *
 * It also fixes the typography: the site sets font-semibold in ~21 places,
 * a weight the old three-weight list never loaded, so the browser was
 * synthesising it. The axis covers 600 for real.
 */
const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

const { partnerOne, partnerTwo } = wedding.couple;
const title = `${partnerOne.firstName} & ${partnerTwo.firstName}: Wedding Invitation`;
const description = `${wedding.couple.weddingName}: join us in ${wedding.venue.name}, Cameroon, from ${wedding.event.displayDate}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  // The preview image is drawn by src/app/opengraph-image.tsx, which Next wires
  // up automatically — no entry here, so there is one place to change it.
  openGraph: {
    title,
    description,
    type: "website",
    url: "/",
    siteName: wedding.couple.weddingName,
  },
  // Indexable so the sitemap submitted to Google Search Console does something;
  // set NEXT_PUBLIC_NOINDEX=1 on preview deployments to keep those out of search.
  robots: indexable
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } }
    : { index: false, follow: false },
  // Google Search Console: paste the HTML-tag token into
  // NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION and redeploy, then press Verify.
  ...(googleSiteVerification ? { verification: { google: googleSiteVerification } } : {}),
};

/**
 * Canonical URLs are set per page (app/page.tsx and app/stay/page.tsx), not
 * here: a canonical in the root layout is inherited by every route, which
 * would tell Google that /stay is a duplicate of the home page.
 */

/**
 * viewportFit: "cover" lets the full-screen scenes run under the notch and the
 * home indicator; everything pinned to a screen edge reads env(safe-area-inset-*)
 * to stay clear of them. colorScheme declares the page light so the automatic
 * dark mode some Android browsers apply to undeclared sites leaves the cream,
 * sage and photographs alone. maximumScale and userScalable are deliberately
 * not set: a guest reading an address on a small screen must still be able to
 * pinch in.
 */
export const viewport: Viewport = {
  themeColor: "#f6f7f4",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${instrument.variable} ${playfair.variable} ${jost.variable} scroll-locked`}
    >
      <body>{children}</body>
    </html>
  );
}
