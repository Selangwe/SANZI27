# Client photos

Every slot is `object-cover`, and the files here are already cropped to the
right shape, so nothing is squashed. Replace a file with the same name to swap
a photo. A missing file falls back to a labelled placeholder.

| File             | Used for                                   | Shape           | In place |
| ---------------- | ------------------------------------------ | --------------- | -------- |
| `cover.jpg`      | cinematic cover, full-bleed                | wide (2.4:1)    | ✅       |
| `families.jpg`   | "With our families"                        | 3:4, arch crop  | ✅       |
| `story-1.jpg`    | "Our Story"                                | 4:5             | ✅       |
| `story-2.jpg`    | "The Proposal", first in the rail          | 4:5             | ✅       |
| `story-2b.jpg`   | "The Proposal", the ring itself            | 4:5             | ✅       |
| `story-3.jpg`    | "How He Changed My Engagement Ring", first | 4:5             | ✅       |
| `story-3b.jpg`   | "How He Changed My Engagement Ring", ring  | 4:5             | ✅       |
| `story-4.jpg`    | "The Next Chapter"                         | 4:5             | ✅       |
| `interlude.jpg`  | the dark interlude band, first             | 4:5             | ✅       |
| `interlude-2.jpg`| the dark interlude band, second            | 4:5             | ✅       |

## Photographs that come in twos

Three places on the site hold more than one photograph — "The Proposal", "How
He Changed My Engagement Ring" and the dark interlude band — and all three are
the same thing: a rail (`src/components/ui/PhotoRail.tsx`). The pictures lie
side by side in the frame a single photograph used to fill, and a guest swipes,
taps a dot, or clicks an arrow on a desktop. A chapter with one photograph is
the same component and is pixel for pixel the old single slot, so adding a
second picture to any chapter is only a second entry in its `images` array in
`src/content/wedding.ts` — no layout to change.

Because every photograph in a rail is drawn in that one frame, **they must all
be cut to the same shape as the first**, 4:5 like everything else in the story.
A file of another shape is not stretched, it is cropped to the frame, and on a
rail that means one picture visibly tighter than its neighbours as you swipe
past. The one in front sits at full size while its neighbours stand back
seven percent and dim, which is motion the component adds — not something to
build into the files.

Order is the order of the array: the storytelling photograph first, the detail
second. Both pairs here follow that — the moment, then the ring.

## Notes on particular files

`interlude.jpg` and `interlude-2.jpg` are the dark band between "Our Journey"
and "Save the dates". Cut them 4:5: a phone frames them exactly as delivered,
and the wider 3:4 window on a desktop takes three percent off each side, so
keep nothing that matters against the left and right edges. They also ease down
from a 12% zoom as the band scrolls past — that zoom follows whichever
photograph a guest is looking at — which costs nothing at rest but does mean
the picture is briefly tighter than the file.

`families.jpg` is masked into an arch (`rounded-t-full`), so keep faces near the
centre — the top corners are cut away.

`cover.jpg` carries the couple's names across its lower third, so the cover
fades gently to ink from about 70% of the height down. The fade is part of the
page, not the file: deliver the photograph clean.

The wedding party section is switched off (`sections.weddingParty: false` in
`src/content/wedding.ts`) and still carries placeholder names, so no
`party/member-*.jpg` files are needed. Turning it on means supplying six real
names, roles and square headshots — they are cropped to circles.

Guest photos are not kept here; the gallery reads them from Cloudinary (see the
root `README.md`). There is no registry section, so no registry images.

Paths are set in `src/content/wedding.ts`.
