"use client";

import { Camera, CaretLeft, CaretRight, ImageSquare, MagnifyingGlassPlus, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { wedding } from "@/content/wedding";
import { toPhoto, type GalleryPhoto } from "@/lib/cloudinary";
import { readLocal, writeLocal } from "@/lib/storage";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const MINE_KEY = "wedding-gallery-mine";
/**
 * Longest edge a photo is shrunk to before it leaves the phone. The full-size
 * view is capped at 1800px by Cloudinary's FULL transform, so anything larger
 * than this is paid for out of a guest's data bundle and then thrown away.
 */
const MAX_EDGE = 1600;
/** Give up on one photo after this long, so a dead connection cannot wedge the button */
const UPLOAD_TIMEOUT_MS = 180_000;

/**
 * A srcSet of the same photo at several sizes.
 *
 * Cloudinary's transformation sits in the delivery path, so the size it was
 * built with can simply be rewritten. It matters here: a card in the strip is
 * about 145 CSS px on a 320px phone, where the listing's 640px square is four
 * times the pixels needed and every one of them is billed to a data bundle.
 * (It belongs beside THUMB in lib/cloudinary.ts, which the API route shares.)
 *
 * `edges` are box edges, not widths — THUMB and FULL both carry a w_ and an h_,
 * and FULL's c_limit makes the pair a bounding box the photo is fitted inside.
 * A `w` descriptor, though, is a promise about the file's real pixel width, so
 * for anything other than a square the two are not the same number: a 3:4
 * portrait fitted in 1440×1440 comes back 1080px wide. Declaring that 1440w
 * told the browser it had more detail than it did, and it chose a rung too
 * small — every portrait in the gallery, which is most of them, opened softer
 * than the one before this. `aspect` is the photo's width ÷ height, so the
 * descriptor can state what each rung actually delivers.
 */
function srcSetFor(url: string, edges: number[], aspect?: number) {
  if (!/\bw_\d+,h_\d+\b/.test(url)) return undefined;
  /*
   * No aspect means the box edge IS the file's width, which is true of THUMB:
   * c_fill crops to exactly w_ × h_, so a square's edge needs no correcting.
   *
   * A caller whose transform is a bounding box and who cannot say what shape
   * the photo is must not call this at all — assuming square there would claim
   * the full edge for a portrait, which is the overstatement this exists to
   * stop. The lightbox passes no srcSet in that case and lets the browser take
   * `src`, which is the whole-box file and cannot disappoint.
   */
  const scale = aspect && aspect < 1 ? aspect : 1;
  return edges
    .map((e) => url.replace(/\bw_\d+,h_\d+\b/, "w_" + e + ",h_" + e) + " " + Math.round(e * scale) + "w")
    .join(", ");
}

/**
 * The guests' photo wall, after the client's blueprint: a camera button that
 * uploads, a bordered strip showing five photos at a time, arrows and a swipe
 * to see the rest, and a tap to open any photo full size.
 *
 * Photos a guest adds appear immediately — Cloudinary's tag listing is CDN
 * cached for about a minute, so the upload response is placed straight into the
 * strip and remembered on the device until the listing catches up.
 */
export function Gallery() {
  const { gallery } = wedding;
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [mine, setMine] = useState<GalleryPhoto[]>([]);
  const [configured, setConfigured] = useState(true);
  /** False while Cloudinary still restricts the tag listing (see the note below) */
  const [listable, setListable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  /**
   * A batch is on its way. This is separate from `progress`, which cannot stand
   * in for it: progress is first set from the upload's own progress events, and
   * nothing is uploading until `shrink()` has finished — seconds, for a 12MB
   * photo on a phone. The pickers were disabled on `progress` alone, so for the
   * whole of that wait they were still live.
   */
  const [sending, setSending] = useState(false);
  /** "2 of 5" while a batch goes up, so a guest can see it is still moving */
  const [stage, setStage] = useState("");
  const [name, setName] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  // Two pickers: "Add photos" opens the library, "Take a photo" opens the
  // camera. One input cannot do both — `capture` on it would take the library
  // away on Android, and without `capture` no phone goes straight to the camera.
  const libraryInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  /** The request in flight, so Cancel can let go of a stalled upload */
  const request = useRef<XMLHttpRequest | null>(null);
  const abandoned = useRef(false);
  /**
   * The same thing as `sending`, held where it can be read and written in the
   * same breath. Two taps inside one frame both run their handler before React
   * has re-rendered either of them disabled, so the state alone cannot turn the
   * second one away — and two batches at once share one `request.current` and
   * one `abandoned` flag between them, which means Cancel would reach only the
   * newer upload while the older one carried on, and whichever batch finished
   * second would overwrite the other's photos in the device's own list.
   */
  const busy = useRef(false);

  // Photos this guest added, from this device, shown until the listing has them
  useEffect(() => setMine(readLocal<GalleryPhoto[]>(MINE_KEY) ?? []), []);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/gallery", { cache: "no-store" });
      const json = (await res.json()) as {
        configured?: boolean;
        listable?: boolean;
        photos?: GalleryPhoto[];
        error?: string;
      };
      setConfigured(json.configured !== false);
      setListable(json.listable !== false);
      setPhotos(json.photos ?? []);
      if (json.error) setError(json.error);
    } catch {
      setError("We couldn't load the photos just now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // The listing, with this device's own uploads in front and duplicates dropped
  const listed = new Set(photos.map((p) => p.id));
  const all = [...mine.filter((p) => !listed.has(p.id)), ...photos];

  // The wall starts at `hideBefore`: anything older stays in Cloudinary but is
  // not shown. The listing route hands over everything carrying the tag, so the
  // cut is applied here, where this device's own uploads are merged in as well.
  const since = gallery.hideBefore ? Date.parse(gallery.hideBefore) : NaN;
  const visible = Number.isNaN(since) ? all : all.filter((p) => Date.parse(p.at) >= since);

  /** Lets go of a stalled upload — a guest on a dying signal is not stuck with it */
  function stop() {
    abandoned.current = true;
    request.current?.abort();
    setError("Upload stopped.");
  }

  async function upload(files: FileList | null, input: HTMLInputElement | null) {
    if (!files?.length) return;
    // Turned away synchronously, before the first await: see `busy`. The picker
    // is handed back so the guest's choice is not left sitting in an input that
    // will never be read again.
    if (busy.current) {
      if (input) input.value = "";
      return;
    }
    setError("");

    if (!gallery.cloudName || !gallery.uploadPreset) {
      setConfigured(false);
      if (input) input.value = "";
      return;
    }

    const picked = Array.from(files);
    const added: GalleryPhoto[] = [];
    abandoned.current = false;
    // Claimed here rather than above, so the "photo sharing isn't switched on"
    // path above does not leave the pickers disabled for the rest of the visit.
    busy.current = true;
    setSending(true);

    // Whatever happens below — a throw, a timeout, a guest pressing Cancel —
    // the finally clause gives the button and the picker back.
    try {
      for (let i = 0; i < picked.length; i++) {
        if (abandoned.current) break;
        const file = picked[i];

        if (!file.type.startsWith("image/")) {
          setError(file.name + " isn't an image — please pick a photo.");
          continue;
        }
        if (file.size > gallery.maxFileMb * 1024 * 1024) {
          setError(file.name + " is larger than " + gallery.maxFileMb + "MB.");
          continue;
        }

        setStage(picked.length > 1 ? i + 1 + " of " + picked.length : "");

        try {
          const body = new FormData();
          body.append("file", await shrink(file));
          body.append("upload_preset", gallery.uploadPreset);
          body.append("tags", gallery.tag);
          const by = name.trim().replace(/[|=]/g, " ").slice(0, 60);
          if (by) body.append("context", "by=" + by);

          const asset = await post(
            "https://api.cloudinary.com/v1_1/" + gallery.cloudName + "/image/upload",
            body,
            // One bar across the whole batch, so picking five photos reads as one upload
            (pct) => setProgress(Math.round(((i + pct / 100) / picked.length) * 100)),
            (xhr) => (request.current = xhr),
          );
          added.push(toPhoto(gallery.cloudName, asset, by));
        } catch (err) {
          if (abandoned.current) break;
          // Cloudinary's wording ("Upload preset not found"…) means nothing to a
          // guest, so it goes to the console and they get a plain sentence.
          console.error("[gallery] upload failed", err);
          setError(
            err instanceof Error && err.message === "timeout"
              ? "That photo is taking too long to send — please try again where the signal is better."
              : "That upload didn't go through — please try again.",
          );
        }
      }
    } finally {
      request.current = null;
      busy.current = false;
      setSending(false);
      setProgress(null);
      setStage("");
      if (input) input.value = "";
    }

    if (added.length) {
      const next = [...added, ...mine].slice(0, 40);
      setMine(next);
      writeLocal(MINE_KEY, next);
      // Pick the listing up again shortly, once Cloudinary's cache has turned over
      setTimeout(() => void load(), 60_000);
    }
  }

  return (
    <section id="gallery" className="paper relative px-6 py-24 sm:py-32">
      <div className="mx-auto w-full max-w-5xl">
        <SectionHeading title={gallery.heading} subtitle={gallery.subtitle} />

        {/* The two pickers, and the name attached to whatever this guest adds */}
        <Reveal className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <input
            ref={libraryInput}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => void upload(e.target.files, e.target)}
          />
          <input
            ref={cameraInput}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(e) => void upload(e.target.files, e.target)}
          />
          <button
            type="button"
            onClick={() => libraryInput.current?.click()}
            disabled={sending}
            className="btn btn-solid w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
          >
            <ImageSquare size={18} weight="light" aria-hidden="true" />
            {/* "Sending…" with no number while the photo is still being shrunk:
                there is no progress to report until it is on its way, and a
                percentage that sits at nothing reads as a stall. */}
            {sending ? (progress !== null ? "Sending… " + progress + "%" : "Sending…") : gallery.uploadLabel}
          </button>
          <button
            type="button"
            onClick={() => cameraInput.current?.click()}
            disabled={sending}
            className="btn btn-outline w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
          >
            <Camera size={18} weight="light" aria-hidden="true" />
            Take a photo
          </button>
          <label className="w-full sm:w-56">
            <span className="sr-only">{gallery.nameLabel}</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 60))}
              placeholder={gallery.nameLabel}
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="done"
              maxLength={60}
              className="field text-center text-base sm:text-left"
            />
          </label>
        </Reveal>

        {progress !== null && (
          <div className="mx-auto mt-4 flex max-w-sm items-center gap-3">
            <div
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-sand/70"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Upload progress"
            >
              <div
                className="h-full rounded-full bg-sage transition-[width] duration-200"
                style={{ width: progress + "%" }}
              />
            </div>
            {stage && <span className="shrink-0 text-xs text-taupe">{stage}</span>}
            <button
              type="button"
              onClick={stop}
              className="press -mr-2 flex min-h-11 shrink-0 items-center px-2 text-[0.62rem] uppercase tracking-[0.2em] text-stone underline decoration-sand underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              Cancel
            </button>
          </div>
        )}

        <p aria-live="polite" className="mt-3 min-h-5 text-center text-sm text-wax">
          {error}
        </p>

        {!configured ? (
          <Reveal className="card mx-auto mt-6 max-w-xl px-6 py-8 text-center">
            <ImageSquare size={28} weight="light" className="mx-auto text-taupe" aria-hidden="true" />
            <p className="mt-4 text-sm leading-relaxed text-stone">
              Photo sharing isn&apos;t switched on yet. Add your Cloudinary <code>cloudName</code> and{" "}
              <code>uploadPreset</code> in <code>src/content/wedding.ts</code> — the steps are written above that block.
            </p>
          </Reveal>
        ) : (
          <Strip photos={visible} loading={loading} emptyLabel={gallery.emptyLabel} onOpen={setOpen} />
        )}

        {configured && visible.length > 0 && (
          /* This line is the only thing telling a guest the strip opens full
             screen, and at 0.62rem in taupe on near-white paper it was lost on
             a phone — the sage chip and the glass carry it at arm's length. It
             stays a <p>: it is an instruction, not a control, so it has no
             hover state and nothing to focus. */
          <div className="mt-6 flex justify-center">
            <p className="hint-sage">
              <MagnifyingGlassPlus size={15} weight="bold" aria-hidden="true" className="shrink-0" />
              {gallery.viewLabel}
            </p>
          </div>
        )}

        {/* Photos upload fine, but nobody can see anyone else's until this is ticked */}
        {configured && !listable && (
          <Reveal className="card mx-auto mt-6 max-w-xl px-6 py-6 text-center">
            <p className="text-sm leading-relaxed text-stone">
              Photos are uploading, but each guest can only see their own so far. Add{" "}
              <code>CLOUDINARY_API_KEY</code> and <code>CLOUDINARY_API_SECRET</code> to the deployment&apos;s
              environment variables (Cloudinary → Settings → API Keys), which lets the site read the shared gallery.
            </p>
          </Reveal>
        )}
      </div>

      <AnimatePresence>
        {open !== null && visible[open] && (
          <Lightbox photos={visible} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}

/* ── The strip ─────────────────────────────────────────────────────────────── */

function Strip({
  photos,
  loading,
  emptyLabel,
  onOpen,
}: {
  photos: GalleryPhoto[];
  loading: boolean;
  emptyLabel: string;
  onOpen: (i: number) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);
  const reduce = useReducedMotion();

  const sync = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 2);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    sync();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sync, photos.length]);

  const page = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  useDragScroll(track, reduce);

  return (
    <Reveal className="gal-frame relative mt-8 p-3 sm:p-4">
      <div ref={track} onScroll={sync} className="gal-track no-scrollbar" aria-label="Guest photos">
        {photos.length === 0
          ? Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="gal-card">
                <div className="aspect-square rounded-xl border border-dashed border-sand bg-linen/60" />
              </div>
            ))
          : photos.map((photo, i) => <Card key={photo.id} photo={photo} index={i} onOpen={onOpen} />)}
      </div>

      {photos.length === 0 && (
        <p className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
          {/* On a chip, so the line stays legible where it crosses a placeholder */}
          <span className="rounded-full bg-ivory/95 px-4 py-2 text-[0.68rem] uppercase tracking-[0.25em] text-taupe shadow-[0_6px_18px_-12px_rgba(18,20,19,0.5)]">
            {loading ? "Loading photos…" : emptyLabel}
          </span>
        </p>
      )}

      {photos.length > 0 && (
        <>
          <Arrow dir={-1} onClick={() => page(-1)} disabled={atStart} />
          <Arrow dir={1} onClick={() => page(1)} disabled={atEnd} />
        </>
      )}
    </Reveal>
  );
}

/** One photo card: fades and rises as it enters the strip, tap to open. */
function Card({ photo, index, onOpen }: { photo: GalleryPhoto; index: number; onOpen: (i: number) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      setShown(true);
      return;
    }
    // Watched against the strip itself, so cards animate in as they are scrolled
    // sideways into view, not only when the section first appears.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { root: el.closest(".gal-track"), threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  const delay = (index % 5) * 0.06;

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onOpen(index)}
      className="gal-card group rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : "translateY(14px) scale(0.97)",
        transition: reduce
          ? "none"
          : "opacity .6s var(--ease-luxe) " + delay + "s, transform .6s var(--ease-luxe) " + delay + "s",
      }}
      aria-label={photo.by ? "Photo by " + photo.by + " — view full size" : "View photo full size"}
    >
      <div className="overflow-hidden rounded-xl bg-linen">
        <div className="aspect-square overflow-hidden">
          {/* A plain img: Cloudinary already serves a sized, f_auto/q_auto file,
              so putting Next's optimiser in front of it would only re-encode it
              (and next/image would need this host in next.config's
              remotePatterns, which it is not in). The srcSet is what keeps a
              phone off the 640px crop it does not need — see srcSetFor. No
              aspect is passed: THUMB is a c_fill square, so the box edge is the
              file's real width and the descriptor needs no correcting. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.thumb}
            srcSet={srcSetFor(photo.thumb, [240, 360, 480, 640])}
            sizes="(max-width: 40rem) 45vw, (max-width: 64rem) 31vw, 19vw"
            alt={photo.by ? "Photo shared by " + photo.by : "Photo shared by a guest"}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </div>
        <span className="block truncate bg-linen/80 px-2 py-1.5 text-center text-[0.6rem] uppercase tracking-[0.18em] text-taupe">
          {photo.by || "A guest"}
        </span>
      </div>
    </button>
  );
}

function Arrow({ dir, onClick, disabled }: { dir: 1 | -1; onClick: () => void; disabled: boolean }) {
  const Caret = dir === 1 ? CaretRight : CaretLeft;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === 1 ? "Next photos" : "Previous photos"}
      className={`press absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-sand bg-ivory text-ink shadow-[0_8px_20px_-12px_rgba(18,20,19,0.45)] transition-[opacity,scale] sm:flex ${
        dir === 1 ? "-right-4" : "-left-4"
      } ${disabled ? "pointer-events-none opacity-0" : "opacity-100 hover:border-stone"}`}
    >
      <Caret size={16} weight="light" aria-hidden="true" />
    </button>
  );
}

/* ── Full-size view ────────────────────────────────────────────────────────── */

function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: GalleryPhoto[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const photo = photos[index];

  // Hold the page still behind the photo (the same lock the envelope uses)
  useEffect(() => {
    document.documentElement.classList.add("scroll-locked");
    return () => document.documentElement.classList.remove("scroll-locked");
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % photos.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, photos.length, onClose, onIndex]);

  return (
    <motion.div
      // A solid backdrop, not a blurred one: a full-screen backdrop-filter is
      // one of the surest ways to drop frames on a mid-range Android.
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/92 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Photo"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <motion.img
        key={photo.id}
        src={photo.full}
        /* The rungs stop at MAX_EDGE, not at FULL's 1800: every photo here was
           shrunk to MAX_EDGE on the way out of the phone, and c_limit will not
           upscale, so an 1800 rung would be handed back the 1600 file under a
           descriptor claiming 1800 — the same false promise this call is here
           to put right, and a wasted rung besides. */
        srcSet={
          photo.width && photo.height
            ? srcSetFor(photo.full, [720, 1080, 1360, MAX_EDGE], photo.width / photo.height)
            : undefined
        }
        sizes="100vw"
        alt={photo.by ? "Photo shared by " + photo.by : "Photo shared by a guest"}
        className="max-h-[82dvh] max-w-full rounded-xl object-contain shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]"
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      />

      <p className="absolute inset-x-0 bottom-6 text-center text-[0.62rem] uppercase tracking-[0.25em] text-ivory/70">
        {photo.by ? "Shared by " + photo.by : "Shared by a guest"}
        {photos.length > 1 ? " · " + (index + 1) + " / " + photos.length : ""}
      </p>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="press absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-12 w-12 items-center justify-center rounded-full bg-ivory/15 text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
      >
        <X size={18} weight="light" aria-hidden="true" />
      </button>

      {photos.length > 1 && (
        <>
          <StepButton side="left" onClick={() => onIndex((index - 1 + photos.length) % photos.length)} />
          <StepButton side="right" onClick={() => onIndex((index + 1) % photos.length)} />
        </>
      )}
    </motion.div>
  );
}

function StepButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Caret = side === "right" ? CaretRight : CaretLeft;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={side === "right" ? "Next photo" : "Previous photo"}
      // Shown on phones too: there is no keyboard there, and closing the photo
      // to open the next one was the only way through the wall.
      className={`press absolute top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/15 text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory ${
        side === "right" ? "right-2 sm:right-4" : "left-2 sm:left-4"
      }`}
    >
      <Caret size={20} weight="light" aria-hidden="true" />
    </button>
  );
}

/* ── Behaviour ─────────────────────────────────────────────────────────────── */

/**
 * Drag the strip with a mouse or trackpad, and let it glide to a stop.
 * The glide is a requestAnimationFrame loop over the track's scrollLeft, with
 * friction applied each frame. Touch devices keep their own native momentum, so
 * this only runs for a real pointer drag.
 */
function useDragScroll(ref: React.RefObject<HTMLDivElement | null>, reduce: boolean | null) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;

    let dragging = false;
    let startX = 0;
    let startLeft = 0;
    let velocity = 0;
    let lastX = 0;
    let lastT = 0;
    let raf = 0;

    const down = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      cancelAnimationFrame(raf);
      dragging = true;
      startX = lastX = e.clientX;
      startLeft = el.scrollLeft;
      velocity = 0;
      lastT = performance.now();
      el.classList.add("is-dragging");
    };

    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      velocity = (lastX - e.clientX) / dt; // px per ms, positive = moving right
      lastX = e.clientX;
      lastT = now;
      el.scrollLeft = startLeft - (e.clientX - startX);
    };

    const up = () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("is-dragging");

      let v = velocity * 16; // px per frame
      const glide = () => {
        v *= 0.94;
        el.scrollLeft += v;
        if (Math.abs(v) > 0.4) raf = requestAnimationFrame(glide);
      };
      if (Math.abs(v) > 0.4) raf = requestAnimationFrame(glide);
    };

    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [ref, reduce]);
}

/**
 * Shrinks a photo to MAX_EDGE on its longest side before it is uploaded, so a
 * guest on mobile data waits seconds rather than minutes. If anything about the
 * decode fails, the original file is uploaded untouched.
 */
async function shrink(file: File): Promise<Blob | File> {
  try {
    // imageOrientation: a phone writes a portrait photo as landscape pixels with
    // an EXIF rotation beside them, and a bitmap decoded without this lands in
    // the gallery on its side.
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1) {
      bitmap.close();
      return file;
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    // Only if it actually helped: a small photo re-encoded can come out larger
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/**
 * POST with upload progress — fetch cannot report it, XMLHttpRequest can.
 * `register` hands the request back so a guest can cancel it, and the timeout
 * makes sure a connection that simply stops answering ends by itself.
 */
function post(
  url: string,
  body: FormData,
  onProgress: (pct: number) => void,
  register: (xhr: XMLHttpRequest) => void,
) {
  return new Promise<{ public_id: string; format: string; version: number; width?: number; height?: number }>(
    (resolve, reject) => {
      const xhr = new XMLHttpRequest();
      register(xhr);
      xhr.open("POST", url);
      xhr.timeout = UPLOAD_TIMEOUT_MS;
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress((e.loaded / e.total) * 100);
      };
      xhr.onload = () => {
        try {
          const json = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) resolve(json);
          else reject(new Error(json?.error?.message || "Upload failed (" + xhr.status + ")"));
        } catch {
          reject(new Error("Upload failed (" + xhr.status + ")"));
        }
      };
      xhr.onerror = () => reject(new Error("Upload failed — please check your connection."));
      xhr.ontimeout = () => reject(new Error("timeout"));
      xhr.onabort = () => reject(new Error("aborted"));
      xhr.send(body);
    },
  );
}
