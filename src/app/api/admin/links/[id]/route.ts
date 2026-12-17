import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import { deleteLink, updateLink } from "@/lib/db/repository";

const patchLinkSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  subtitle: z.string().trim().max(200).optional(),
  url: z.string().trim().min(1).max(500).optional(),
  actionType: z.enum(["drawer_lead", "whatsapp", "external"]).optional(),
  icon: z.string().trim().min(1).max(40).optional(),
  badge: z.string().trim().max(40).nullable().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;

  try {
    const raw = await req.json();
    const parsed = patchLinkSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Atualização inválida." },
        { status: 400 }
      );
    }

    const updated = await updateLink(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Link não encontrado." }, { status: 404 });
    }
    return NextResponse.json({ link: updated });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar link." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  const ok = await deleteLink(id);
  if (!ok) {
    return NextResponse.json({ error: "Link não encontrado." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
