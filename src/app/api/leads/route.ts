import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { buildWhatsAppUrl } from "@/lib/data/defaults";
import {
  createLead,
  getAdminProfile,
  recordAnalyticsEvent,
} from "@/lib/db/repository";

const leadSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(120),
  phone: z
    .string()
    .trim()
    .min(8, "Informe um WhatsApp válido.")
    .max(30),
  interest: z.string().trim().min(2).max(120),
  patientProfile: z.enum(["adulto", "infantil", "geral"]).default("adulto"),
  notes: z.string().trim().max(500).nullable().optional(),
  utmSource: z.string().max(120).nullable().optional(),
  utmMedium: z.string().max(120).nullable().optional(),
  utmCampaign: z.string().max(120).nullable().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = leadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados inválidos." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const [lead, profile] = await Promise.all([
      createLead({
        name: input.name,
        phone: input.phone,
        interest: input.interest,
        patientProfile: input.patientProfile,
        notes: input.notes ?? null,
        utmSource: input.utmSource ?? null,
        utmMedium: input.utmMedium ?? null,
        utmCampaign: input.utmCampaign ?? null,
      }),
      getAdminProfile(),
    ]);

    const ua = req.headers.get("user-agent") || "";
    const deviceType = /mobile|iphone|android/i.test(ua) ? "mobile" : "desktop";

    await recordAnalyticsEvent({
      eventType: "lead_submit",
      linkSlug: "pre-atendimento",
      utmSource: input.utmSource ?? null,
      utmMedium: input.utmMedium ?? null,
      utmCampaign: input.utmCampaign ?? null,
      deviceType,
    });

    const lines = [
      `Olá, Dra. Bruna! Meu nome é ${input.name}.`,
      `Tenho interesse em: ${input.interest}.`,
      input.notes ? `Observação: ${input.notes}` : null,
      "Vim pela sua linkpage e gostaria de agendar uma avaliação personalizada.",
    ].filter(Boolean);

    const whatsappUrl = buildWhatsAppUrl(profile.whatsappNumber, lines.join(" "));

    return NextResponse.json({
      ok: true,
      leadId: lead.id,
      whatsappUrl,
    });
  } catch (err) {
    console.error("[api/leads] Error saving lead:", err);
    return NextResponse.json(
      { error: "Não foi possível registrar seu pré-atendimento." },
      { status: 500 }
    );
  }
}
