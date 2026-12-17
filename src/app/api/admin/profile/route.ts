import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import { getAdminProfile, updateProfile } from "@/lib/db/repository";

const profilePatchSchema = z.object({
  displayName: z.string().trim().min(2).max(120),
  roleTitle: z.string().trim().min(2).max(120),
  headline: z.string().trim().min(2).max(180),
  subheadline: z.string().trim().min(2).max(180),
  bio: z.string().trim().min(10).max(600),
  whatsappNumber: z.string().trim().min(10).max(24),
  whatsappDefaultMessage: z.string().trim().min(5).max(300),
  portraitUrl: z.string().trim().min(1).max(300),
  cityLabel: z.string().trim().min(2).max(120),
});

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const profile = await getAdminProfile();
  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const raw = await req.json();
    const parsed = profilePatchSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados inválidos." },
        { status: 400 }
      );
    }

    const updated = await updateProfile(parsed.data);
    return NextResponse.json({ profile: updated });
  } catch {
    return NextResponse.json(
      { error: "Erro ao atualizar perfil." },
      { status: 500 }
    );
  }
}
