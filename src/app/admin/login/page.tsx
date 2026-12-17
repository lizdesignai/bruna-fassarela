"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { BrandSymbolSvg } from "@/components/brand/BrandSymbolSvg";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Não foi possível entrar.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-espresso px-5 py-12 text-sand">
      <div className="w-full max-w-[400px] rounded-[28px] border border-sand/15 bg-espresso-deep/80 p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <BrandSymbolSvg className="h-10 w-10 text-sand/90" />
          <p className="mt-4 text-[10px] font-light tracking-[0.24em] text-sand/65 uppercase">
            Área da Clínica
          </p>
          <h1 className="font-display mt-1 text-2xl font-normal text-sand">
            Dra. Bruna Fassarela
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-[11px] font-light tracking-[0.16em] text-sand/75 uppercase"
            >
              Senha de acesso
            </label>
            <div className="relative mt-2">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sand/45"
                strokeWidth={1.4}
              />
              <input
                id="admin-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full rounded-[14px] border border-sand/20 bg-espresso py-3 pr-4 pl-10 text-sm text-sand placeholder:text-sand/35 focus:border-sand/60 focus:outline-none"
              />
            </div>
          </div>

          {error ? (
            <p className="rounded-xl border border-sand/15 bg-cocoa/40 px-3.5 py-2 text-xs text-sand">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-sand px-6 py-3 text-sm font-normal tracking-[0.06em] text-espresso transition-colors hover:bg-sand-soft disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{loading ? "Entrando..." : "Acessar Painel"}</span>
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-light text-sand/65 transition-colors hover:text-sand"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Voltar para a linkpage</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
