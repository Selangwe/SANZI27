/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  WEDDING CONTENT — the single file to edit when the client sends details.
 * ─────────────────────────────────────────────────────────────────────────────
 *  Every name, date, paragraph, link and image path on the site lives here.
 *  Couple, dates, events, dress codes, programme, story, contributions and
 *  the photo gallery are the real details; the wedding party and FAQ are
 *  still placeholders and are hidden (see `sections`).
 *
 *  Images: drop files into /public at the paths listed below (or change the
 *  paths). Any image that is missing renders as a labeled placeholder slot,
 *  so the site always looks finished while you wait for the real files.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type ImageAsset = {
  /** Path inside /public, e.g. "/images/cover.jpg" */
  src: string;
  /** Alt text for screen readers */
  alt: string;
  /** Label shown on the placeholder slot while the file is missing */
  label: string;
};

/**
 * One colour a guest is asked to wear.
 *
 * Three shapes, and the shape is what decides how Celebrations draws it: a
 * plain `hex` is a round chip; `share` makes it a band of a proportion bar
 * (the church's 80 / 20); `accent` weaves it into a stripe for patterned
 * cloth (Toghu, Ndup); `blend` spreads one band across the shades a single
 * name covers, so "all shades of white" is one instruction rather than three.
 *
 * It is exported, and every swatches array below is cast to it, for the same
 * reason the programme groups are cast to ProgrammePart[]: left to infer,
 * TypeScript reduces the five arrays to whichever shape they happen to share,
 * and then rejects the first field that only one event needs — `blend` on the
 * church, here. The cast gives them all one type, so a new field is added to
 * this type and used where it is wanted.
 */
export type DressSwatch = {
  name: string;
  hex: string;
  /** This colour's percentage of the outfit, if the couple gave proportions */
  share?: number;
  /** Threads woven through `hex`, for printed or woven cloth */
  accent?: string[];
  /** Further shades this one name stands for, washed across its band */
  blend?: string[];
};

/** One wedding's running order, as shown on a programme card. */
export type ProgrammePart = {
  title: string;
  date: string;
  place?: string;
  /** Shown above the running order, for anything not yet pinned to a time */
  note?: { label: string; detail: string };
  itemsLabel?: string;
  items: {
    /** Left off when the hour is not settled yet */
    time?: string;
    label: string;
    icon:
      | "court"
      | "camera"
      | "toast"
      | "break"
      | "welcome"
      | "drum"
      | "church"
      | "meal"
      | "tour"
      | "entrance"
      | "grill"
      | "band";
  }[];
};

export const wedding = {
  /* ── Which sections are shown ───────────────────────────────────────────── */
  /** Sections still waiting on real content stay hidden until switched on. */
  sections: {
    weddingParty: false,
    /** The contribution card (gifts & contributions) */
    gifts: true,
    /** The guests' photo wall */
    gallery: true,
    faq: false,
  },

  /* ── The couple ─────────────────────────────────────────────────────────── */
  couple: {
    partnerOne: {
      firstName: "Sandra",
      /** Full name (add the surname when ready); hidden where it would repeat the first name */
      fullName: "Sandra",
      /** Name as printed on the acrylic card */
      inviteName: "Sandra",
      /** e.g. "Mr. & Mrs. …"; leave "" to hide */
      parents: "",
      relation: "Daughter of",
    },
    partnerTwo: {
      firstName: "Arnold",
      fullName: "Arnold",
      inviteName: "Arnold",
      parents: "",
      relation: "Son of",
    },
    /** The wedding's name */
    weddingName: "SANZI27",
    tagline: "Two Hearts, One Love, One Beautiful Journey",
    /** Used on the wax-seal fallback */
    monogram: "S & A",
    /** Initials inside the gold crest (envelope seal and card) */
    monogramLetters: "SZ",
    hashtag: "#SANZI27",
  },

  /* ── The dates ──────────────────────────────────────────────────────────── */
  event: {
    /** Every celebration day (YYYY-MM-DD), circled on the countdown calendar */
    dates: ["2027-02-16", "2027-02-20", "2027-02-21"],
    /** The countdown runs to the first ceremony (Cameroon is UTC+1) */
    start: "2027-02-16T13:30:00+01:00",
    /** Display strings (written out so you control the exact wording) */
    displayDate: "16 to 21 February 2027",
    shortDate: "16 to 21 February 2027",
    calendarTitle: "Sandra & Arnold (SANZI27)",
  },

  /* ── Where ──────────────────────────────────────────────────────────────── */
  venue: {
    name: "Bafoussam & Limbe",
    addressLines: ["Cameroon"],
  },

  /* ── Envelope intro ─────────────────────────────────────────────────────── */
  envelope: {
    /** Small line shown above the envelope before it is opened */
    eyebrow: "You are cordially invited",
    tapHint: "Tap to open",
    /**
     * Optional transparent PNGs for the black envelope. Empty means "draw this
     * layer in code", which is what guests see today: none of these files has
     * been made yet, and naming one that is not there costs every guest a
     * failed request on the very first screen. Drop a PNG in public/envelope
     * (see its README for sizes) and put its path back here to use it.
     */
    images: {
      body: "",
      flap: "",
      seal: "",
    },
  },

  /* ── The invitation card inside the envelope ────────────────────────────── */
  card: {
    /**
     * "acrylic" — smoked clear acrylic with gold-foil type and a gold crest,
     *             after the black tri-fold acrylic suite reference
     * "paper"   — deckle-edged paper with twine and dried gypsophila
     */
    style: "acrylic" as "acrylic" | "paper",

    /** Wording for the acrylic card, top to bottom */
    acrylic: {
      hostLines: ["Together with their families"],
      request: ["request the honour of your presence", "at the wedding of"],
      and: "and",
      dateLines: ["The sixteenth to the twenty-first of February", "Two thousand and twenty-seven"],
      /** Shown in script */
      place: "Bafoussam & Limbe",
      placeLines: ["Cameroon"],
      signature: "SANZI27",
      /**
       * Optional crest artwork (transparent PNG, about 10:7). Empty means the
       * drawn gold crest, which is what is on the card today — public/invitation
       * is still empty, so a path here would only buy a 404.
       */
      crestImage: "",
    },

    /* Wording for the paper card */
    /** Optional opening line; leave quote "" to hide it */
    quote: "",
    quoteCite: "",
    request: "Request the honour of your presence at their wedding celebrations",
    weekday: "Tuesday",
    day: "16",
    month: "February",
    year: "2027",
    time: "1:30 PM",
    signOff: "With love",
    closing: "Two Hearts, One Love, One Beautiful Journey",
  },

  /* ── 1. Cinematic cover ─────────────────────────────────────────────────── */
  cover: {
    image: {
      src: "/images/cover.jpg",
      alt: "Sandra and Arnold",
      label: "Cover photo, full-bleed couple shot",
    } satisfies ImageAsset,
    tagline: "are getting married",
  },

  /* ── 2. With our families ───────────────────────────────────────────────── */
  families: {
    title: "With our families",
    subtitle: "Two families, one week of celebrations.",
    intro: "Together with their families",
    image: {
      src: "/images/families.jpg",
      alt: "Sandra and Arnold together",
      label: "Families section couple photo",
    } satisfies ImageAsset,
  },

  /* ── 3. Invitation text ─────────────────────────────────────────────────── */
  /**
   * Still the section that follows the families on the page. It stays until the
   * guide below is built as a real section; see InvitationText.tsx.
   */
  invitation: {
    heading: "Join us",
    body: [
      "Two hearts, one love, one beautiful journey.",
      "Celebrate with us in {venue}, Cameroon, from {date}.",
    ],
  },

  /* ── 3b. The guide: find your way around ────────────────────────────────── */
  /**
   * One card per part of the invitation, in the order they appear — and the
   * same list the bar at the top of the page is built from, so there is one
   * place to change a label or drop a stop.
   *
   *   to    "#section-id" on this page, or a path like "/stay"
   *   icon  which drawn mark the card carries (see GuideIcon in Guide.tsx)
   *   needs optional: the wedding.sections flag this stop depends on, so a
   *         hidden section is not advertised in the guide or the nav bar
   */
  guide: {
    heading: "Find your way around",
    subtitle: "Everything for the week, in the order it happens. Tap a card to jump straight to it.",
    navLabel: "Invitation menu",
    items: [
      { to: "#families", label: "Our families", detail: "Who is inviting you", icon: "families" },
      { to: "#story", label: "Our journey", detail: "How we got here, in four chapters", icon: "story" },
      { to: "#countdown", label: "Save the dates", detail: "The three days to keep free", icon: "calendar" },
      { to: "#celebrations", label: "The celebrations", detail: "Venues, times and what to wear", icon: "celebration" },
      { to: "#programme", label: "Programmes", detail: "The running order of each day", icon: "programme" },
      { to: "#gallery", label: "Photos", detail: "Add the moments you capture with us", icon: "camera", needs: "gallery" },
      { to: "#rsvp", label: "RSVP", detail: "Reply on WhatsApp in a few taps", icon: "rsvp" },
      { to: "#gifts", label: "Gifts", detail: "For those who have asked how to give", icon: "gift", needs: "gifts" },
      { to: "/stay", label: "Where to stay", detail: "Hotels near both cities", icon: "bed" },
    ] satisfies {
      to: string;
      label: string;
      detail: string;
      icon: string;
      needs?: "gallery" | "gifts" | "faq" | "weddingParty";
    }[],
  },

  /* ── 4. Our story, in chapters ──────────────────────────────────────────── */
  story: {
    heading: "Our Journey",
    subtitle: "Four chapters, from the first hello to the morning we say I do.",
    chapters: [
      {
        title: "Our Story",
        images: [{ src: "/images/story-1.jpg", alt: "Sandra and Arnold", label: "Our Story photo" }],
        paragraphs: [
          "It began simply — a hello that turned into hours of talking, a connection that felt like coming home.",
          "We didn’t know then that a chance conversation would become the start of everything. We laughed, we shared dreams, and slowly, beautifully, we became each other’s favourite story.",
          "Through easy days and quiet, gentle ones, through moments that made us smile and times that tested us so hard — we chose each other. We learned that love isn’t just about the perfect moments; it’s about showing up, listening, and holding on, hand in hand.",
          "We’ve grown together, cheered each other on, and built a friendship that turned into a love deeper than we ever imagined. And now, after every step, every laugh, and every quiet promise — we are ready to begin our greatest adventure yet: life together, forever.",
        ],
      },
      {
        title: "The Proposal",
        images: [
          { src: "/images/story-2.jpg", alt: "Arnold on one knee with the ring, proposing to Sandra by the sea", label: "The Proposal photo" },
          { src: "/images/story-2b.jpg", alt: "The gold engagement ring, three diamonds across its band, in its box beside the date 01/11/2020", label: "The Proposal ring photo" },
        ],
        paragraphs: [
          "Then came that magical day, by the sea. The ocean stretched wide and bright before us, the sun scattering diamonds across the water, and the palms stirring in a soft, warm breeze — as if the whole morning had been set out just for us.",
          "We walked out along the boardwalk above the sand, the waves keeping their gentle time below us. And there, with all that blue glowing behind him and the sea singing its quiet song, he reached into his pocket and went down on one knee — and asked me to be his wife.",
          "It felt as though the whole world had paused just for us: the tide turning, the light dancing upon the water, and the man I love asking to share every sunrise and every adventure for the rest of our lives.",
          "He slipped a beautiful gold ring upon my finger: charming, warm, full of promise, and a treasure in every way — a little ring of fortunes, marking the beginning of everything. And with all my heart, I said yes.",
          "That moment wasn’t just a proposal — it was the world smiling on us. A promise that as the tide turns and the seasons change, we will walk through every chapter together, hand in hand.",
        ],
      },
      {
        title: "How He Changed My Engagement Ring",
        images: [
          { src: "/images/story-3.jpg", alt: "Sandra seated in a long black dress with the new diamond ring on her hand, Arnold standing beside her in a white jacket", label: "The Rings photo" },
          { src: "/images/story-3b.jpg", alt: "The new engagement ring, a halo of diamonds around a solitaire, in its wooden box", label: "The new ring photo" },
        ],
        paragraphs: [
          "As we stepped into planning our wedding, my heart began to dream of something more — something bright and new, fitting for the fresh, beautiful life we were about to build together. Like a bride stepping into her forever, I found myself longing for a ring as radiant as the love we had grown into.",
          "And so, he gave me the most wonderful surprise: a new ring, breathtaking beyond anything I could have imagined. Diamonds catching the light like stars fallen to earth — sparkling, brilliant, enchanting — the most beautiful ring my eyes had ever beheld.",
          "It is more than a change of gold for diamonds. It is our story, in two precious circles: the first marking how our love began, full of hope and fortune; the second shining bright with all we have become — deeper, stronger, more dazzling than we ever dreamed. One represents our beautiful start; the other, our endless, brilliant future.",
          "Two rings, one love — and a lifetime ahead to make every moment glow as brightly as the diamonds upon my hand.",
        ],
      },
      {
        title: "The Next Chapter",
        images: [{ src: "/images/story-4.jpg", alt: "Sandra and Arnold in traditional Cameroonian dress", label: "The Next Chapter photo" }],
        paragraphs: [
          "And now, this is our next chapter — the one we have been dreaming of.",
          "Hand in hand, we stand at the threshold of our forever. We have laughed, we have hoped, we have chosen each other again and again — and now we are ready to vow our lives as one. Not just for the magical moments, but for all the days ahead: waking side by side, building our dreams, sharing kindness, and watching our love grow stronger with every passing year.",
          "We don’t know exactly what the years will bring — but we know who we will walk them with. And that makes every step perfect.",
          "We would be so honoured to have you beside us as we say I do — to witness this moment, to share our joy, and to celebrate the beautiful, brilliant life we are about to begin.",
        ],
      },
    ] satisfies { title: string; images: ImageAsset[]; paragraphs: string[] }[],
  },

  /* ── 4b. The interlude ──────────────────────────────────────── */
  /**
   * One photograph, held on its own between the story and the practical half of
   * the invitation — the pause before the dates, the venues and the dress codes
   * start. There is no heading: the quote is the only words, so change `quote`
   * and `caption` and nothing else moves.
   */
  interlude: {
    images: [
      {
        src: "/images/interlude.jpg",
        alt: "Arnold kissing Sandra’s forehead beneath a floral arch, by candlelight",
        label: "Interlude photo",
      },
      {
        src: "/images/interlude-2.jpg",
        alt: "Arnold kissing Sandra on a riverside deck by Tower Bridge, her ringed hand raised to her chin",
        label: "Interlude photo 2",
      },
    ] satisfies ImageAsset[],
    quote: "we chose each other",
    caption: "Sandra & Arnold",
  },

  /* ── 5. Countdown ───────────────────────────────────────────────────────── */
  countdown: {
    heading: "Save the dates",
    subtitle: "Three celebration days in February 2027 — add them all to your calendar in one tap.",
    addToCalendarLabel: "Add all to Calendar",
  },

  /* ── 6. The celebrations: where, when, colours and dress code ───────────── */
  celebrations: {
    heading: "The celebrations",
    subtitle: "Where to be, when to be there, and what to wear.",
    mapsLabel: "Open in Maps",
    cities: [
      {
        city: "Bafoussam",
        days: [
          {
            date: "2027-02-16",
            label: "Tuesday, 16 February 2027",
            events: [
              {
                id: "court",
                name: "Court Wedding",
                venue: "Bafoussam Urban Council",
                time: "1:30 PM",
                /** For the calendar file; leave "" for an all-day entry */
                start: "2027-02-16T13:30:00+01:00",
                end: "2027-02-16T16:30:00+01:00",
                mapsQuery: "Bafoussam Urban Council, Bafoussam, Cameroon",
                colours: "80% black and 20% a touch of sage green",
                swatches: [
                  { name: "Black", hex: "#141414", share: 80 },
                  { name: "Sage green", hex: "#9caf88", share: 20 },
                ] as DressSwatch[],
                dressCode: "Executive wear (suits with skirts, gowns or trousers)",
              },
              {
                id: "traditional",
                name: "Traditional Wedding",
                venue: "Bafoussam Urban Council Hall, opposite Finance",
                time: "6:30 PM",
                start: "2027-02-16T18:30:00+01:00",
                end: "2027-02-16T23:59:00+01:00",
                mapsQuery: "Bafoussam Urban Council Hall, Bafoussam, Cameroon",
                colours: "Toghu and Ndup (Bamenda and Bangwa)",
                swatches: [
                  { name: "Toghu", hex: "#1b1b1b", accent: ["#c8102e", "#f2c200", "#1f7a3a"] },
                  { name: "Ndup", hex: "#22325f", accent: ["#f4f1ea"] },
                ] as DressSwatch[],
                dressCode: "All traditional wears represented",
              },
            ],
          },
        ],
      },
      {
        city: "Limbe",
        days: [
          {
            date: "2027-02-20",
            label: "Saturday, 20 February 2027",
            events: [
              {
                id: "church",
                name: "Seaside Church Wedding",
                venue: "SS Club, Bota",
                time: "10:30 AM – 12:30 PM",
                start: "2027-02-20T10:30:00+01:00",
                end: "2027-02-20T12:30:00+01:00",
                mapsQuery: "SS Club, Bota, Limbe, Cameroon",
                colours: "80% all shades of white (except pure white) and 20% sage green",
                // Two bands, exactly as the couple put it: the white 80% is one
                // span (its ivory-champagne-pearl range shows as a wash across
                // it) and sage is the remaining 20%. Four separate shares read
                // as four requirements; this reads as the 80/20 it is.
                swatches: [
                  { name: "All shades of white", hex: "#f3ecdc", share: 80, blend: ["#ebe6dc", "#e8d9b8"] },
                  { name: "Sage green", hex: "#9caf88", share: 20 },
                ] as DressSwatch[],
                dressCode: "Royal Ascot",
              },
              {
                id: "reception",
                name: "Main Reception",
                venue: "ACE Events Center, Bota",
                time: "6:30 PM – 7:30 PM",
                /** What that window is for, shown beside the time on the card. */
                timeNote: "Guest Arrival",
                start: "2027-02-20T18:30:00+01:00",
                end: "2027-02-20T19:30:00+01:00",
                mapsQuery: "ACE Events Center, Bota, Limbe, Cameroon",
                colours: "All shades of white",
                swatches: [
                  { name: "Ivory", hex: "#f3ecdc" },
                  { name: "Champagne", hex: "#e8d9b8" },
                  { name: "Pearl", hex: "#ebe6dc" },
                  { name: "White", hex: "#fbfaf7" },
                ] as DressSwatch[],
                dressCode: "Classy bougie",
              },
            ],
          },
          {
            date: "2027-02-21",
            label: "Sunday, 21 February 2027",
            events: [
              {
                id: "bbq",
                name: "BBQ & Live Band Music",
                venue: "Sokoto Aminatou Square",
                time: "2:00 PM",
                start: "2027-02-21T14:00:00+01:00",
                end: "",
                mapsQuery: "Sokoto Aminatou Square, Limbe, Cameroon",
                colours: "All white party",
                swatches: [{ name: "White", hex: "#fbfaf7" }] as DressSwatch[],
                dressCode: "Dress to impress",
              },
            ],
          },
        ],
      },
    ] satisfies {
      city: string;
      days: {
        date: string;
        label: string;
        events: {
          id: string;
          name: string;
          venue: string;
          time: string;
          timeNote?: string;
          start: string;
          end: string;
          mapsQuery: string;
          colours: string;
          swatches: { name: string; hex: string; share?: number; accent?: string[] }[];
          dressCode: string;
        }[];
      }[];
    }[],
  },

  /* ── 6b. What to wear ───────────────────────────────────────────────────── */
  /**
   * The dress code for the Limbe celebrations, shown as a palette with a small
   * reference picture beside it. The picture is drawn in code (see
   * sections/DressCode.tsx), so it is always there; to use a real photograph
   * instead, drop the file in /public and put its path in `image.src`.
   */
  dressCode: {
    heading: "What to wear",
    subtitle: "Shades of white with sage green — for the church, the reception and the BBQ.",
    palette: [
      { name: "Ivory", hex: "#f3ecdc" },
      { name: "Champagne", hex: "#e8d9b8" },
      { name: "Pearl", hex: "#ebe6dc" },
      { name: "Sage green", hex: "#9caf88" },
    ],
    notes: [
      "Any shade of white — ivory, cream, champagne, pearl — with sage green as the accent.",
      "Please leave pure, brilliant white to the bride.",
      "The Bafoussam days keep their own colours: black with a touch of sage, then Toghu and Ndup.",
    ],
    /** Leave src "" to keep the drawn reference; set it to use a photograph */
    image: { src: "", alt: "A gown in ivory and a suit with a sage green tie", label: "Dress code reference photo" },
    captions: { one: "Shades of white", two: "Sage green accent" },
  },

  /* ── 7. Day programmes ──────────────────────────────────────────────────── */
  /**
   * The canvas of programme cards. Each group is one card; a group with two
   * parts shares a single outer card split by a divider (Civil | Traditional),
   * which is how the client's sketch draws the Bafoussam day.
   */
  programme: {
    heading: "Wedding Programmes",
    subtitle: "Swipe through the running order of each day.",
    groups: [
      {
        id: "bafoussam",
        parts: [
          {
            title: "Civil Wedding",
            date: "Tuesday, 16 February 2027",
            place: "Bafoussam, Cameroon",
            items: [
              { time: "1:30 PM – 2:30 PM", label: "Court Wedding Ceremony", icon: "court" },
              { time: "2:30 PM – 3:30 PM", label: "Wedding Picture Session", icon: "camera" },
              { time: "3:30 PM – 4:30 PM", label: "Light Reception & Refreshments", icon: "toast" },
              { time: "4:30 PM – 5:30 PM", label: "Short Break & Preparation for Traditional Wedding", icon: "break" },
            ],
          },
          {
            title: "Traditional Wedding",
            date: "Tuesday, 16 February 2027",
            items: [
              { time: "6:30 PM – 7:30 PM", label: "Arrival & Welcome of Guests", icon: "welcome" },
              { time: "7:30 PM onwards", label: "Official Start of Traditional Wedding Activities", icon: "drum" },
            ],
          },
        ],
      },
      {
        id: "limbe",
        parts: [
          {
            title: "Church Wedding",
            date: "Saturday, 20 February 2027",
            place: "Limbe, Cameroon",
            /** Shown above the running order, for anything not yet pinned to a time */
            note: { label: "Pre-Wedding Photoshoot", detail: "Time and location to be confirmed" },
            itemsLabel: "Wedding Day Programme",
            items: [
              { time: "10:30 AM – 12:30 PM", label: "Church Service", icon: "church" },
              { time: "12:30 PM – 1:30 PM", label: "Buffet Lunch & Picture Session", icon: "meal" },
              { time: "1:30 PM – 2:30 PM", label: "Town Tour", icon: "tour" },
              { time: "3:30 PM – 5:30 PM", label: "Wedding Photoshoot", icon: "camera" },
              { time: "6:30 PM – 7:30 PM", label: "Grand Entrance at the Reception Hall", icon: "entrance" },
            ],
          },
        ],
      },
      {
        id: "bbq",
        parts: [
          {
            title: "BBQ & Live Band",
            date: "Sunday, 21 February 2027",
            place: "Sokoto Aminatou Square, Limbe",
            items: [
              { time: "2:00 PM", label: "Barbecue", icon: "grill" },
              { time: "2:00 PM", label: "Live Band Music", icon: "band" },
            ],
          },
        ],
      },
    ] as { id: string; parts: ProgrammePart[] }[],
  },

  /* ── Where to stay (its own page: /stay) ────────────────────────────────── */
  /**
   * Hotels near each set of celebrations. Each is pinned on a map by its
   * mapsQuery (Google Maps finds it by name), so no coordinates are needed.
   * Listed for guests' convenience only; nothing is booked or reserved.
   */
  lodging: {
    title: "Where to stay",
    intro:
      "Our celebrations take place in two cities, so here are a few hotels close to each. Tap a hotel to see it on the map.",
    note: "These are suggestions only: please check rates and availability with each hotel directly, and book early.",
    linkLabel: "Where to stay",
    areas: [
      {
        city: "Bafoussam",
        when: "Tuesday, 16 February 2027",
        venue: { name: "Bafoussam Urban Council", mapsQuery: "Bafoussam Urban Council, Bafoussam, Cameroon" },
        hotels: [
          {
            name: "Hotel Zingana",
            description: "One of the city's best-known hotels, styled after Bamileke tradition.",
            mapsQuery: "Hotel Zingana, Bafoussam, Cameroon",
          },
          {
            name: "Mbatkam Palace",
            description: "Hotel near the city centre with a restaurant and a bar and lounge. Boulevard Urbain Ouest, Djamena.",
            mapsQuery: "Mbatkam Palace, Bafoussam, Cameroon",
          },
          {
            name: "Guins Palace",
            description: "Three-star hotel in the heart of Bafoussam.",
            mapsQuery: "Guins Palace Hotel, Bafoussam, Cameroon",
          },
          {
            name: "Talotel",
            description: "Close to the city centre, on 1ère Rue Djeleng.",
            mapsQuery: "Talotel, Bafoussam, Cameroon",
          },
          {
            name: "Hôtel Altitel",
            description: "Practical, simpler option on the Route de Bamenda, opposite Collège Tanko.",
            mapsQuery: "Hotel Altitel, Route de Bamenda, Bafoussam, Cameroon",
          },
        ],
      },
      {
        city: "Limbe",
        when: "Saturday 20 and Sunday 21 February 2027",
        venue: { name: "SS Club, Bota", mapsQuery: "SS Club, Bota, Limbe, Cameroon" },
        hotels: [
          {
            name: "Bota Beach House",
            description: "In Bota itself, the same neighbourhood as the church wedding and the reception.",
            mapsQuery: "Bota Beach House, Bota, Limbe, Cameroon",
          },
          {
            name: "Park Hotel Miramare",
            description: "Coastal hotel beside the Limbe Botanic Garden.",
            mapsQuery: "Park Hotel Miramare, Limbe, Cameroon",
          },
          {
            name: "Atlantic Beach Hotel",
            description: "Ocean-view rooms on Limbe's seafront.",
            mapsQuery: "Atlantic Beach Hotel, Limbe, Cameroon",
          },
          {
            name: "Fini Hotel",
            description: "Two branches: one in town and one by the sea at Bobende, on Sonara Road, with pools.",
            mapsQuery: "Fini Hotel, Limbe, Cameroon",
          },
          {
            name: "Hotel Seme Beach",
            description: "Beach resort with an outdoor pool at Mile 11 on the Idenau road, a short drive out of Limbe.",
            mapsQuery: "Hotel Seme Beach, Mile 11, Limbe, Cameroon",
          },
        ],
      },
    ] satisfies {
      city: string;
      when: string;
      venue: { name: string; mapsQuery: string };
      hotels: { name: string; description: string; mapsQuery: string }[];
    }[],
  },

  /* ── Wedding party (placeholder; hidden until sections.weddingParty) ─────── */
  weddingParty: {
    heading: "Standing beside us",
    members: [
      {
        name: "Sophie Laurent",
        role: "Maid of Honour",
        bio: "Eleanor's best friend since Grade 1 and keeper of every embarrassing story.",
        image: { src: "/images/party/member-1.jpg", alt: "Sophie Laurent", label: "Party member 1 photo" },
      },
      {
        name: "Daniel Okafor",
        role: "Best Man",
        bio: "James's university roommate, travel partner and self-appointed speech writer.",
        image: { src: "/images/party/member-2.jpg", alt: "Daniel Okafor", label: "Party member 2 photo" },
      },
      {
        name: "Clara Whitmore",
        role: "Bridesmaid",
        bio: "Eleanor's younger sister, the family's resident baker and dance-floor starter.",
        image: { src: "/images/party/member-3.jpg", alt: "Clara Whitmore", label: "Party member 3 photo" },
      },
      {
        name: "Thomas Hart",
        role: "Groomsman",
        bio: "James's older brother, who has been giving him unsolicited advice for 30 years.",
        image: { src: "/images/party/member-4.jpg", alt: "Thomas Hart", label: "Party member 4 photo" },
      },
      {
        name: "Naledi Dube",
        role: "Bridesmaid",
        bio: "Colleague turned confidante, and the reason the couple ever went on a second date.",
        image: { src: "/images/party/member-5.jpg", alt: "Naledi Dube", label: "Party member 5 photo" },
      },
      {
        name: "Marcus Bell",
        role: "Groomsman",
        bio: "Childhood neighbour, five-a-side teammate and James's go-to adventure buddy.",
        image: { src: "/images/party/member-6.jpg", alt: "Marcus Bell", label: "Party member 6 photo" },
      },
    ] satisfies { name: string; role: string; bio: string; image: ImageAsset }[],
  },

  /* ── 8. RSVP ────────────────────────────────────────────────────────────── */
  rsvp: {
    eyebrow: "Kindly reply",
    heading: "Will you join us?",
    subtitle: "Your reply opens WhatsApp with the details written out — just press send.",
    /** e.g. "Kindly respond by 15 January 2027"; leave "" to hide */
    replyBy: "",
    acceptLabel: "Joyfully Accepts",
    declineLabel: "Regretfully Declines",
    /** Max number of guests a single reply can include (incl. the guest) */
    maxGuests: 4,
    /** The celebrations a guest ticks when they accept; leave [] to hide the question */
    sessionsLabel: "Which session will you attend?",
    sessions: ["Limbe", "Bafoussam", "BBQ"],
    /** Replies open WhatsApp with the details filled in, addressed to this number (international format, digits only) */
    whatsapp: "447729468739",
    submitLabel: "Send reply on WhatsApp",
    thankYouAccept: "We can't wait to celebrate with you!",
    thankYouDecline: "You'll be dearly missed. Thank you for letting us know.",
  },

  /* ── Gifts & contributions ──────────────────────────────────────────────── */
  /**
   * No registry: guests who ask how to give choose an amount here and the
   * button opens WhatsApp with the amount written out, addressed to the same
   * number as the RSVP (`rsvp.whatsapp`). The couple reply with however they
   * would like to receive it, so no account details sit on a public page.
   */
  gifts: {
    heading: "Gifts & contributions",
    subtitle: "Only if you have asked — your presence is the gift.",
    intro:
      "Your presence and prayers are the greatest gifts we could ask for. As we currently reside overseas, we kindly encourage monetary gifts instead of physical presents. May God bless you abundantly for your love, generosity and support.",
    /** Amounts are shown as e.g. "FCFA 25,000" */
    currency: { symbol: "FCFA ", thousandsSeparator: "," },
    /** The amounts offered as pills; guests can also type their own */
    presets: [10000, 25000, 50000, 100000],
    amountLabel: "Choose an amount",
    customPlaceholder: "Or enter your own amount",
    contributeLabel: "Send on WhatsApp",
    /** Small print under the button */
    note: "This opens WhatsApp with your message ready — nothing is charged here, and we will reply with the details.",
    thankYou: "Thank you, truly.",
  },

  /* ── FAQ (placeholder; hidden until sections.faq) ───────────────────────── */
  faq: {
    heading: "Questions & answers",
    items: [
      {
        q: "What is the dress code?",
        a: "Black tie optional. Think floor-length gowns, cocktail dresses, suits or tuxedos in soft, neutral tones.",
      },
      {
        q: "Are children welcome?",
        a: "We love your little ones, but our celebration will be adults-only. Thank you for understanding.",
      },
      {
        q: "What will the weather be like?",
        a: "June evenings in the Winelands can be cool, around 10 to 16°C. The ceremony is outdoors, so bring a wrap or jacket.",
      },
      {
        q: "What footwear should I wear?",
        a: "The ceremony is on the lawn, so we recommend block heels, wedges or flats. Heel protectors will be available.",
      },
      {
        q: "Is there parking?",
        a: "Yes, complimentary parking is available on site. We also recommend using the rideshare voucher in the Venue section.",
      },
      {
        q: "Can you accommodate dietary needs?",
        a: "Absolutely. Please let us know about any allergies or dietary requirements in your RSVP and we'll take care of you.",
      },
    ],
  },

  /* ── Guest photo gallery ────────────────────────────────────────────────── */
  /**
   * Guests tap the camera and add their own photos, which everyone then sees.
   * Photos are stored on Cloudinary's free tier: the browser uploads straight
   * to an *unsigned* upload preset, so no secret key ships with the site.
   *
   * To switch it on:
   *   1. Make a free account at cloudinary.com and copy the "Cloud name".
   *   2. Settings → Upload → Add upload preset → Signing mode: Unsigned.
   *      Copy the preset name.
   *   3. Settings → API Keys → copy the API Key and API Secret, and set them
   *      as CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the deployment
   *      (Vercel → Settings → Environment Variables) and in .env.local. They
   *      stay on the server and let the site read everyone's photos.
   *      (Without them the site falls back to Cloudinary's public tag
   *      listing, which only works if "Resource list" is unticked under
   *      Settings → Security → Restricted image types.)
   *   4. Paste both below. Until then the section shows its empty state and
   *      explains that uploads are not configured yet.
   */
  gallery: {
    heading: "Share your photos",
    subtitle: "Add the moments you capture with us, and see everyone else's here too.",
    uploadLabel: "Add photos",
    nameLabel: "Your name (optional)",
    emptyLabel: "Be the first to add a photo",
    viewLabel: "Tap a photo to see it full size",
    /** Cloudinary cloud name, e.g. "sanzi27" */
    cloudName: "agjtegyr",
    /** Unsigned upload preset name */
    uploadPreset: "sanzi27_guests",
    /** Every photo is tagged with this, and the gallery lists that tag */
    tag: "sanzi27-guests",
    /** Largest file a guest may pick, in megabytes (bigger photos are shrunk first) */
    maxFileMb: 12,
    /**
     * Photos uploaded before this moment are not shown — the wall starts fresh
     * from here while guests keep uploading as before. Nothing is deleted from
     * Cloudinary: set this to "" to bring the earlier photos back, or move it
     * forward to clear the wall again.
     */
    hideBefore: "2026-12-10T00:00:00Z",
  },

  /* ── Footer ─────────────────────────────────────────────────────────────── */
  footer: {
    closing: "With love,",
  },
};

export type Wedding = typeof wedding;
