import { NextResponse } from "next/server";
import { wedding } from "@/content/wedding";
import { cleanString, forwardToWebhook } from "@/lib/webhook";

export async function POST(request: Request) {
  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const attending = data.attending === true;
  const name = cleanString(data.name, 120);
  const invitedBy = cleanString(data.invitedBy, 120);
  const guests = attending ? Math.min(Math.max(Number(data.guests) || 1, 1), wedding.rsvp.maxGuests) : 0;
  // One full name per attendee, as the form collects them.
  const guestNames = attending && Array.isArray(data.guestNames)
    ? (data.guestNames as unknown[]).map((entry) => cleanString(entry, 120)).filter(Boolean).slice(0, guests)
    : [];
  const sessions = Array.isArray(data.sessions)
    ? wedding.rsvp.sessions.filter((session) => (data.sessions as unknown[]).includes(session))
    : [];

  if (!name) return NextResponse.json({ error: "Please tell us your name." }, { status: 400 });
  if (!invitedBy)
    return NextResponse.json({ error: "Please tell us who you received your invitation from." }, { status: 400 });

  try {
    await forwardToWebhook(process.env.RSVP_WEBHOOK_URL, "rsvp", {
      attending,
      name,
      invitedBy,
      guests,
      guestNames,
      sessions: attending ? sessions : [],
      phone: cleanString(data.phone, 40),
      email: cleanString(data.email, 200),
      dietary: cleanString(data.dietary),
      message: cleanString(data.message, 1000),
    });
  } catch (err) {
    console.error("[rsvp] forward failed", err);
    return NextResponse.json({ error: "We couldn't save your reply. Please try again." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
