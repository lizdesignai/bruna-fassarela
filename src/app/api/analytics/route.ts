import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { recordAnalyticsEvent } from "@/lib/db/repository";

const analyticsSchema = z.object({
  eventType: z.enum(["page_view", "link_click", "drawer_open", "lead_submit"]),
  linkId: z.string().uuid().nullable().optional(),
  linkSlug: z.string().max(120).nullable().optional(),
  utmSource: z.string().max(120).nullable().optional(),
  utmMedium: z.string().max(120).nullable().optional(),
  utmCampaign: z.string().max(120).nullable().optional(),
  referrer: z.string().max(500).nullable().optional(),
});

function detectDevice(ua: string): string {
  const lower = ua.toLowerCase();
  if (/ipad|tablet/.test(lower)) return "tablet";
  if (/mobile|iphone|android/.test(lower)) return "mobile";
  return "desktop";
}

function anonymizeSession(req: NextRequest, ua: string): string {
  const day = new Date().toISOString().slice(0, 10);
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return crypto
    .createHash("sha256")
    .update(`${day}|${forwarded}|${ua}`)
    .digest("hex")
    .slice(0, 24);
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = analyticsSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload inválido." }, { status: 400 });
    }

    const ua = req.headers.get("user-agent") || "";
    const data = parsed.data;

    await recordAnalyticsEvent({
      eventType: data.eventType,
      linkId: data.linkId ?? null,
      linkSlug: data.linkSlug ?? null,
      utmSource: data.utmSource ?? null,
      utmMedium: data.utmMedium ?? null,
      utmCampaign: data.utmCampaign ?? null,
      referrer: data.referrer ?? null,
      deviceType: detectDevice(ua),
      sessionHash: anonymizeSession(req, ua),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao registrar evento." }, { status: 500 });
  }
}
