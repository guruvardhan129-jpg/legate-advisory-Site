import { and, desc, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { enquiries } from "@/db/schema";
import { isOwner } from "@/app/inbox-owner";
import { meetingInstant, validMeeting } from "@/app/meeting";
import { enquiryServiceNames, canonicalService } from "@/app/services";

export const dynamic = "force-dynamic";

const payload = z.object({
  name: z.string().trim().min(1).max(100).regex(/^[^\r\n]+$/),
  email: z.string().trim().email().max(254).toLowerCase(),
  service: z.enum(enquiryServiceNames).transform(canonicalService),
  message: z.string().trim().min(5).max(2000),
  meeting: z.object({ date: z.string().length(10), time: z.string().length(5) }).strict().optional(),
  website: z.literal("").optional(),
}).strict();
const action = z.object({ id: z.string().uuid(), handled: z.boolean() }).strict();
const respond = (body: object, status = 200) => Response.json(body, {
  status, headers: { "Cache-Control": "private, no-store" },
});
const denied = () => respond({ error: "Only the site owner can view enquiries." }, 403);
const unavailable = () => respond({ error: "The inbox is temporarily unavailable. Please try again." }, 503);

async function jsonBody(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site" ||
      request.headers.get("content-type")?.split(";")[0].trim() !== "application/json" ||
      Number(request.headers.get("content-length")) > 16000) return null;
  const raw = await request.text();
  if (raw.length > 16000) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export async function POST(request: Request) {
  try {
    const parsed = payload.safeParse(await jsonBody(request));
    if (!parsed.success) return respond({ error: "Check your name, email and message. Your message needs at least five characters." }, 400);
    const { name, email, service, message, meeting } = parsed.data;
    if (meeting && !validMeeting(meeting.date, meeting.time)) {
      return respond({ error: "Choose a future meeting time from Monday to Friday, in India Standard Time." }, 400);
    }
    const meetingAt = meeting ? meetingInstant(meeting.date, meeting.time) / 1000 : null;
    const db = getDb();
    const since = Math.floor(Date.now() / 1000) - 600;
    const recent = await db.select({ meetingAt: enquiries.meetingAt, message: enquiries.message, service: enquiries.service, name: enquiries.name })
      .from(enquiries).where(and(eq(enquiries.email, email), gt(enquiries.created, since))).limit(5);
    if (recent.some(r => r.message === message && canonicalService(r.service) === service && r.name === name && r.meetingAt === meetingAt)) return respond({ ok: true });
    if (recent.length >= 5) return respond({ error: "Please wait ten minutes before sending another enquiry." }, 429);
    await db.insert(enquiries).values({ id: crypto.randomUUID(), name, email, service, message, meetingAt });
    return respond({ ok: true }, 201);
  } catch { return unavailable(); }
}

export async function GET(request: Request) {
  try {
    if (!(await isOwner())) return denied();
    const params = new URL(request.url).searchParams;
    const offset = Number(params.get("offset") || 0);
    if (!Number.isSafeInteger(offset) || offset < 0) return respond({ error: "Invalid page." }, 400);
    const rows = await getDb().select().from(enquiries).orderBy(desc(enquiries.created), desc(enquiries.id)).limit(31).offset(offset);
    return respond({ rows: rows.slice(0, 30), more: rows.length > 30 });
  } catch { return unavailable(); }
}

export async function PATCH(request: Request) {
  try {
    if (!(await isOwner())) return denied();
    const parsed = action.safeParse(await jsonBody(request));
    if (!parsed.success) return respond({ error: "Invalid action." }, 400);
    const { id, handled } = parsed.data;
    await getDb().update(enquiries).set({ handled }).where(eq(enquiries.id, id));
    return respond({ ok: true });
  } catch { return unavailable(); }
}
