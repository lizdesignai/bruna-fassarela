import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import { createLink, getAllLinks, reorderLinks } from "@/lib/db/repository";

const createLinkSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug deve conter apenas letras minúsculas, números e hífens."),
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(200).default(""),
  url: z.string().trim().min(1).max(500),
  actionType: z.enum(["drawer_lead", "whatsapp", "external"]).default("external"),
  icon: z.string().trim().min(1).max(40).default("arrow-up-right"),
  badge: z.string().trim().max(40).nullable().optional(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const items = await getAllLinks();
  return NextResponse.json({ links: items });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const raw = await req.json();
    const parsed = createLinkSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Link inválido." },
        { status: 400 }
      );
    }

    const created = await createLink({
      ...parsed.data,
      badge: parsed.data.badge ?? null,
    });
    return NextResponse.json({ link: created }, { status: 201 });
  } catch (err) {
    console.error("[api/admin/links] Create failed:", err);
    return NextResponse.json({ error: "Não foi possível criar o link." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const raw = await req.json();
    const parsed = reorderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Lista de IDs inválida." }, { status: 400 });
    }

    const items = await reorderLinks(parsed.data.orderedIds);
    return NextResponse.json({ links: items });
  } catch {
    return NextResponse.json({ error: "Erro ao reordenar links." }, { status: 500 });
  }
}
