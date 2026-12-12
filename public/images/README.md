# Client photos

Every slot is `object-cover`, and the files here are already cropped to the
right shape, so nothing is squashed. Replace a file with the same name to swap
a photo. A missing file falls back to a labelled placeholder.

| File           | Used for                            | Shape           | In place |
| -------------- | ----------------------------------- | --------------- | -------- |
| `cover.jpg`    | cinematic cover, full-bleed         | wide (2.4:1)    | ✅       |
| `families.jpg` | "With our families"                 | 3:4, arch crop  | ✅       |
| `story-1.jpg`  | "Our Story"                         | 4:5             | ✅       |
| `story-2.jpg`  | "The Proposal"                      | 4:5             | ✅       |
| `story-3.jpg`  | "How He Changed My Engagement Ring" | 4:5             | ✅       |
| `story-4.jpg`  | "The Next Chapter"                  | 4:5             | ✅       |
| `interlude.jpg`| the dark interlude band             | 4:5             | ✅       |

`interlude.jpg` is the one photo on the dark band between "Our Journey" and
"Save the dates". Cut it 4:5: a phone frames it exactly as delivered, and the
wider 3:4 window on a desktop takes three percent off each side, so keep
nothing that matters against the left and right edges. It also eases down from
a 12% zoom as the band scrolls past, which costs nothing at rest but does mean
the picture is briefly tighter than the file.

`families.jpg` is masked into an arch (`rounded-t-full`), so keep faces near the
centre — the top corners are cut away.

The wedding party section is switched off (`sections.weddingParty: false` in
`src/content/wedding.ts`) and still carries placeholder names, so no
`party/member-*.jpg` files are needed. Turning it on means supplying six real
names, roles and square headshots — they are cropped to circles.

Guest photos are not kept here; the gallery reads them from Cloudinary (see the
root `README.md`). There is no registry section, so no registry images.

Paths are set in `src/content/wedding.ts`.
