import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import { updateLeadStatus } from "@/lib/db/repository";

const statusSchema = z.object({
  status: z.enum(["new", "contacted", "scheduled", "archived"]),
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
    const parsed = statusSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Status inválido." }, { status: 400 });
    }

    const updated = await updateLeadStatus(id, parsed.data.status);
    if (!updated) {
      return NextResponse.json({ error: "Lead não encontrado." }, { status: 404 });
    }
    return NextResponse.json({ lead: updated });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar lead." }, { status: 500 });
  }
}
