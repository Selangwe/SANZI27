"use client";

import { Check, WhatsappLogo, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { wedding } from "@/content/wedding";
import { readLocal, writeLocal } from "@/lib/storage";
import { waLink } from "@/lib/whatsapp";
import { Reveal } from "../ui/Reveal";
import { Section } from "../ui/Section";
import { SectionHeading } from "../ui/SectionHeading";

type Choice = "accept" | "decline";
type Saved = { choice: Choice; name: string; whatsappUrl?: string };
const STORAGE_KEY = "wedding-rsvp";
const fade = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
};

export function Rsvp() {
  const { rsvp } = wedding;
  const [choice, setChoice] = useState<Choice | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [name, setName] = useState("");
  // One field per attendee: the list is resized by the guest-count select, and
  // entry 0 mirrors the full name above until the guest edits it themselves.
  const [guestNames, setGuestNames] = useState<string[]>([""]);
  const [firstNameEdited, setFirstNameEdited] = useState(false);
  const reduce = useReducedMotion();
  const guests = guestNames.length;

  function changeGuests(count: number) {
    setGuestNames((prev) => Array.from({ length: count }, (_, i) => prev[i] ?? ""));
  }

  function changeName(value: string) {
    setName(value);
    if (!firstNameEdited) setGuestNames((prev) => [value, ...prev.slice(1)]);
  }

  function changeGuestName(index: number, value: string) {
    if (index === 0) setFirstNameEdited(true);
    setGuestNames((prev) => prev.map((entry, i) => (i === index ? value : entry)));
  }

  useEffect(() => setSaved(readLocal<Saved>(STORAGE_KEY)), []);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!choice) return;
    const form = new FormData(e.currentTarget);
    const names = guestNames.map((entry) => entry.trim());

    // required + pattern already stop empty and blank-only fields in the
    // browser; this is the same guard for anything that gets past them.
    if (choice === "accept" && names.some((entry) => !entry)) return;

    const payload = {
      attending: choice === "accept",
      name: String(form.get("name") ?? "").trim(),
      invitedBy: String(form.get("invitedBy") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      guests,
      guestNames: choice === "accept" ? names : [],
      sessions: form.getAll("sessions").map(String),
      dietary: String(form.get("dietary") ?? "").trim(),
      message: String(form.get("message") ?? "").trim(),
    };

    // Open WhatsApp straight from the tap (opening it after an await gets blocked as a pop-up).
    const whatsappUrl = whatsappLink(payload);
    const tab = window.open(whatsappUrl, "_blank", "noopener");
    if (!tab) window.location.href = whatsappUrl;

    // Still log the reply on the server and webhook, without holding the guest up.
    fetch("/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});

    const next = { choice, name: payload.name, whatsappUrl };
    writeLocal(STORAGE_KEY, next);
    setSaved(next);
  }

  return (
    <Section id="rsvp" className="bg-linen/60">
      <SectionHeading eyebrow={rsvp.eyebrow} title={rsvp.heading} subtitle={rsvp.subtitle} />
      {rsvp.replyBy && (
        <Reveal className="mt-4 text-center">
          <p className="font-display text-lg italic text-stone">{rsvp.replyBy}</p>
        </Reveal>
      )}

      <Reveal delay={0.1} className="mx-auto mt-12 max-w-md">
        <AnimatePresence mode="wait">
          {saved ? (
            <motion.div key="done" {...fade} className="card px-6 py-12 text-center">
              <p className="names break-words text-4xl text-ink sm:text-5xl">Thank you{saved.name ? `, ${saved.name.split(" ")[0]}` : ""}</p>
              <p className="mt-4 font-display text-lg italic text-stone">
                {saved.choice === "accept" ? rsvp.thankYouAccept : rsvp.thankYouDecline}
              </p>
              {saved.whatsappUrl && (
                <a
                  href={saved.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline mt-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  <WhatsappLogo size={16} weight="light" aria-hidden="true" />
                  Open WhatsApp again
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setSaved(null);
                  setChoice(null);
                }}
                className="mt-6 inline-flex min-h-11 items-center justify-center px-4 text-[0.68rem] uppercase tracking-[0.25em] text-stone underline decoration-sand underline-offset-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                Change my reply
              </button>
            </motion.div>
          ) : (
            <motion.div key="form" {...fade}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ChoiceButton icon="check" active={choice === "accept"} onClick={() => setChoice("accept")}>
                  {rsvp.acceptLabel}
                </ChoiceButton>
                <ChoiceButton icon="cross" active={choice === "decline"} onClick={() => setChoice("decline")}>
                  {rsvp.declineLabel}
                </ChoiceButton>
              </div>

              <AnimatePresence initial={false}>
                {choice && (
                  <motion.form
                    key="fields"
                    onSubmit={submit}
                    // A height animation is not a transform, so MotionConfig's
                    // reducedMotion leaves it running — it is dropped here instead.
                    initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: reduce ? 0.3 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className={reduce ? undefined : "overflow-hidden"}
                  >
                    <div className="space-y-4 pt-8">
                      {/* Every control carries text-base: under 16px, Safari zooms the
                          whole page the moment a guest taps into a field. */}
                      <Field label="Full name">
                        <input
                          name="name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => changeName(e.target.value)}
                          autoComplete="name"
                          autoCapitalize="words"
                          enterKeyHint="next"
                          maxLength={120}
                          className="field text-base"
                          placeholder="Your name"
                        />
                      </Field>
                      <Field label="Who did you receive your invitation from?">
                        <input
                          name="invitedBy"
                          type="text"
                          required
                          autoCapitalize="words"
                          enterKeyHint="next"
                          maxLength={120}
                          className="field text-base"
                          placeholder="The name of whoever invited you"
                        />
                      </Field>
                      <Field label="Phone or WhatsApp (optional)">
                        {/* type=tel brings up the keypad rather than the alphabet */}
                        <input
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          autoCorrect="off"
                          enterKeyHint="next"
                          maxLength={25}
                          className="field text-base"
                          placeholder="+237 6 00 00 00 00"
                        />
                      </Field>
                      <Field label="Email (optional)">
                        <input
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          enterKeyHint="next"
                          maxLength={200}
                          className="field text-base"
                          placeholder="you@example.com"
                        />
                      </Field>
                      {choice === "accept" && (
                        <>
                          <Field label="Number of guests">
                            <select
                              name="guests"
                              className="field font-sans text-base"
                              value={guests}
                              onChange={(e) => changeGuests(Number(e.target.value))}
                            >
                              {Array.from({ length: rsvp.maxGuests }, (_, i) => (
                                <option key={i + 1} value={i + 1}>
                                  {i + 1}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <fieldset className="block">
                            <legend className="mb-1.5 block text-[0.7rem] uppercase tracking-[0.2em] text-stone">
                              Guest names
                            </legend>
                            <p className="mb-3 font-display text-sm italic text-stone">
                              {guests === 1
                                ? "Please give the full name of the guest attending."
                                : `Please give the full name of each of the ${guests} guests attending, yourself included.`}
                            </p>
                            <div className="space-y-4">
                              {guestNames.map((entry, i) => (
                                <Field key={i} label={`Guest ${i + 1} – Full name`}>
                                  <input
                                    name="guestNames"
                                    type="text"
                                    required
                                    // A name that is only spaces clears required
                                    // but is still no name at all.
                                    pattern={String.raw`.*\S.*`}
                                    title="Please enter this guest's full name."
                                    value={entry}
                                    onChange={(e) => changeGuestName(i, e.target.value)}
                                    autoComplete="off"
                                    autoCapitalize="words"
                                    enterKeyHint={i === guests - 1 ? "done" : "next"}
                                    maxLength={120}
                                    className="field text-base"
                                    placeholder={`Guest ${i + 1} full name`}
                                  />
                                </Field>
                              ))}
                            </div>
                          </fieldset>
                          {rsvp.sessions.length > 0 && (
                            <fieldset className="block">
                              <legend className="mb-1.5 block text-[0.7rem] uppercase tracking-[0.2em] text-stone">
                                {rsvp.sessionsLabel}
                              </legend>
                              <div className="space-y-2">
                                {rsvp.sessions.map((session) => (
                                  <label
                                    key={session}
                                    className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-sand bg-ivory px-4 font-sans text-base text-ink transition-colors duration-200 hover:border-stone has-[:focus-visible]:border-sage"
                                  >
                                    <input
                                      type="checkbox"
                                      name="sessions"
                                      value={session}
                                      className="size-4 shrink-0 accent-cocoa focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                                    />
                                    {session}
                                  </label>
                                ))}
                              </div>
                            </fieldset>
                          )}
                          <Field label="Dietary requirements">
                            <input
                              name="dietary"
                              type="text"
                              autoCapitalize="sentences"
                              enterKeyHint="next"
                              maxLength={200}
                              className="field text-base"
                              placeholder="Allergies, vegetarian…"
                            />
                          </Field>
                        </>
                      )}
                      <Field label="A note for the couple (optional)">
                        <textarea
                          name="message"
                          rows={3}
                          autoCapitalize="sentences"
                          maxLength={1000}
                          className="field resize-none font-sans text-base"
                        />
                      </Field>
                      <button
                        type="submit"
                        className="btn btn-solid w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        <WhatsappLogo size={17} weight="light" aria-hidden="true" />
                        {rsvp.submitLabel}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </Reveal>
    </Section>
  );
}

function ChoiceButton({
  icon,
  active,
  onClick,
  children,
}: {
  icon: "check" | "cross";
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex min-h-16 items-center justify-center gap-3 rounded-lg border px-4 font-sans text-[0.68rem] font-medium uppercase tracking-[0.2em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] ${
        active
          ? "border-cocoa bg-cocoa text-ivory shadow-[0_8px_20px_-10px_rgba(18,20,19,0.45)]"
          : "border-sand bg-ivory text-ink hover:border-stone"
      }`}
    >
      {icon === "check" ? (
        <Check size={16} weight="light" className={active ? "" : "text-gold"} />
      ) : (
        <X size={16} weight="light" className={active ? "" : "text-gold"} />
      )}
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.7rem] uppercase tracking-[0.2em] text-stone">{label}</span>
      {children}
    </label>
  );
}

/** A wa.me link to the couple's number with the reply written out as the message. */
function whatsappLink(r: {
  attending: boolean;
  name: string;
  invitedBy: string;
  phone: string;
  email: string;
  guests: number;
  guestNames: string[];
  sessions: string[];
  dietary: string;
  message: string;
}) {
  const { rsvp, couple } = wedding;
  return waLink(rsvp.whatsapp, [
    `RSVP · ${couple.weddingName}\n`,
    `Name: ${r.name}`,
    r.invitedBy && `Invited by: ${r.invitedBy}`,
    `Reply: ${r.attending ? rsvp.acceptLabel : rsvp.declineLabel}`,
    r.attending && `Guests: ${r.guests}`,
    r.attending &&
      r.guestNames.length > 0 &&
      r.guestNames.map((guestName, i) => `  ${i + 1}. ${guestName}`).join("\n"),
    r.attending && r.sessions.length > 0 && `Sessions: ${r.sessions.join(", ")}`,
    r.attending && r.dietary && `Dietary: ${r.dietary}`,
    r.phone && `Phone: ${r.phone}`,
    r.email && `Email: ${r.email}`,
    r.message && `\nNote: ${r.message}`,
  ]);
}
