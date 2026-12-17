import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  clearAdminSessionCookie,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "@/lib/auth/session";

const loginSchema = z.object({
  password: z.string().min(1, "Informe a senha."),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Senha obrigatória." }, { status: 400 });
    }

    if (!verifyAdminPassword(parsed.data.password)) {
      return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
    }

    await setAdminSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/auth] Login error:", err);
    return NextResponse.json(
      { error: "Erro de configuração de autenticação." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
