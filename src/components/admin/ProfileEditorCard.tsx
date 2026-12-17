"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { PublicProfile } from "@/lib/data/defaults";

interface ProfileEditorCardProps {
  profile: PublicProfile;
  onProfileChanged: (profile: PublicProfile) => void;
}

const INPUT_CLASS =
  "mt-1 w-full min-w-0 rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] border border-bronze/35 bg-sand/55 px-3.5 py-2 text-sm text-espresso focus:border-cocoa focus:outline-none";

export function ProfileEditorCard({
  profile,
  onProfileChanged,
}: ProfileEditorCardProps) {
  const [profileForm, setProfileForm] = useState<PublicProfile>(profile);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: profileForm.displayName,
          roleTitle: profileForm.roleTitle,
          headline: profileForm.headline,
          subheadline: profileForm.subheadline,
          bio: profileForm.bio,
          whatsappNumber: profileForm.whatsappNumber,
          whatsappDefaultMessage: profileForm.whatsappDefaultMessage,
          portraitUrl: profileForm.portraitUrl,
          cityLabel: profileForm.cityLabel,
        }),
      });
      const data = (await res.json()) as {
        profile?: PublicProfile;
        error?: string;
      };
      if (!res.ok || !data.profile) {
        setErrorMsg(data.error || "Erro ao salvar perfil.");
        return;
      }
      onProfileChanged(data.profile);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <form
      onSubmit={handleSaveProfile}
      className="min-w-0 h-fit space-y-3.5 overflow-hidden rounded-tl-[22px] rounded-tr-[3px] rounded-br-[22px] rounded-bl-[3px] border border-bronze/25 bg-sand-soft p-6 text-espresso"
    >
      <h2 className="text-xs font-normal tracking-[0.18em] text-cocoa uppercase">
        Perfil & Contato
      </h2>

      {(
        [
          ["displayName", "Nome de exibição"],
          ["roleTitle", "Especialidade / Cargo"],
          ["headline", "Frase principal (Hero)"],
          ["subheadline", "Assinatura do rodapé"],
          ["whatsappNumber", "WhatsApp (somente dígitos com 55)"],
          ["portraitUrl", "Caminho da foto (/img/bruna-portrait.jpg)"],
        ] as const
      ).map(([field, label]) => (
        <div key={field}>
          <label className="block text-[11px] tracking-[0.08em] text-cocoa uppercase">
            {label}
          </label>
          <input
            type="text"
            required
            value={profileForm[field]}
            onChange={(e) =>
              setProfileForm((prev) => ({ ...prev, [field]: e.target.value }))
            }
            className={INPUT_CLASS}
          />
        </div>
      ))}

      <div>
        <label className="block text-[11px] tracking-[0.08em] text-cocoa uppercase">
          Apresentação (Hero)
        </label>
        <textarea
          rows={3}
          required
          value={profileForm.bio}
          onChange={(e) =>
            setProfileForm((prev) => ({ ...prev, bio: e.target.value }))
          }
          className={`${INPUT_CLASS} resize-none`}
        />
      </div>

      <div>
        <label className="block text-[11px] tracking-[0.08em] text-cocoa uppercase">
          Mensagem padrão do WhatsApp
        </label>
        <textarea
          rows={2}
          required
          value={profileForm.whatsappDefaultMessage}
          onChange={(e) =>
            setProfileForm((prev) => ({
              ...prev,
              whatsappDefaultMessage: e.target.value,
            }))
          }
          className={`${INPUT_CLASS} resize-none`}
        />
      </div>

      {errorMsg ? (
        <p className="rounded-lg bg-cocoa/10 px-3 py-2 text-xs text-espresso">
          {errorMsg}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={savingProfile}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-tl-[12px] rounded-tr-[2px] rounded-br-[12px] rounded-bl-[2px] bg-espresso px-5 py-3 text-xs font-normal tracking-[0.1em] text-sand uppercase transition-colors hover:bg-cocoa disabled:opacity-60"
      >
        {profileSaved ? <Check className="h-3.5 w-3.5" /> : null}
        <span>
          {savingProfile
            ? "Salvando..."
            : profileSaved
              ? "Alterações Salvas"
              : "Salvar Perfil"}
        </span>
      </button>
    </form>
  );
}
