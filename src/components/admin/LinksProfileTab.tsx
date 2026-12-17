"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Plus, Star, Trash2 } from "lucide-react";
import type { LinkActionType, PublicLink, PublicProfile } from "@/lib/data/defaults";

interface LinksProfileTabProps {
  links: PublicLink[];
  profile: PublicProfile;
  onLinksChanged: (links: PublicLink[]) => void;
  onProfileChanged: (profile: PublicProfile) => void;
}

export function LinksProfileTab({
  links,
  profile,
  onLinksChanged,
  onProfileChanged,
}: LinksProfileTabProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newType, setNewType] = useState<LinkActionType>("external");
  const [creating, setCreating] = useState(false);

  const [profileForm, setProfileForm] = useState<PublicProfile>(profile);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setCreating(true);
    try {
      const slug = newTitle
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
        .slice(0, 50) || `link-${Date.now()}`;

      const res = await fetch("/api/admin/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: `${slug}-${Math.floor(Math.random() * 900 + 100)}`,
          title: newTitle.trim(),
          subtitle: newSubtitle.trim(),
          url: newUrl.trim(),
          actionType: newType,
          icon: newType === "whatsapp" ? "message-circle" : "arrow-up-right",
        }),
      });
      const data = (await res.json()) as { link?: PublicLink; error?: string };
      if (!res.ok || !data.link) {
        setErrorMsg(data.error || "Não foi possível criar o link.");
        return;
      }
      onLinksChanged([...links, data.link]);
      setNewTitle("");
      setNewSubtitle("");
      setNewUrl("");
    } finally {
      setCreating(false);
    }
  };

  const handlePatchLink = async (id: string, patch: Partial<PublicLink>) => {
    const res = await fetch(`/api/admin/links/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { link: PublicLink };
      onLinksChanged(links.map((item) => (item.id === id ? data.link : item)));
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= links.length) return;
    const reordered = [...links];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const optimistic = reordered.map((item, idx) => ({ ...item, sortOrder: idx }));
    onLinksChanged(optimistic);

    await fetch("/api/admin/links", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: optimistic.map((item) => item.id) }),
    });
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/links/${id}`, { method: "DELETE" });
    if (res.ok) {
      onLinksChanged(links.filter((item) => item.id !== id));
    }
  };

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
      const data = (await res.json()) as { profile?: PublicProfile; error?: string };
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
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      {/* Links Manager */}
      <div className="space-y-5">
        <div className="rounded-[22px] border border-bronze/25 bg-sand-soft p-6 text-espresso">
          <h2 className="text-xs font-normal tracking-[0.18em] text-cocoa uppercase">
            Links Ativos na Página
          </h2>

          <div className="mt-4 space-y-3">
            {links.map((link, idx) => (
              <div
                key={link.id}
                className="flex flex-col justify-between gap-3 rounded-[16px] border border-bronze/20 bg-sand/60 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-normal text-espresso">
                      {link.title}
                    </span>
                    {!link.isActive ? (
                      <span className="rounded-full bg-espresso/10 px-2 py-0.5 text-[10px] text-cocoa">
                        Pausado
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-xs font-light text-cocoa/80">
                    {link.url}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Mover para cima"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0}
                    className="cursor-pointer rounded-full border border-bronze/25 p-1.5 text-cocoa hover:bg-sand disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Mover para baixo"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === links.length - 1}
                    className="cursor-pointer rounded-full border border-bronze/25 p-1.5 text-cocoa hover:bg-sand disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Destacar link"
                    onClick={() =>
                      handlePatchLink(link.id, { isFeatured: !link.isFeatured })
                    }
                    className={`cursor-pointer rounded-full border p-1.5 ${
                      link.isFeatured
                        ? "border-cocoa bg-cocoa text-sand"
                        : "border-bronze/25 text-cocoa hover:bg-sand"
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handlePatchLink(link.id, { isActive: !link.isActive })
                    }
                    className="cursor-pointer rounded-full border border-bronze/25 px-2.5 py-1 text-[11px] text-espresso hover:bg-sand"
                  >
                    {link.isActive ? "Ativo" : "Ativar"}
                  </button>
                  <button
                    type="button"
                    aria-label="Remover link"
                    onClick={() => handleDelete(link.id)}
                    className="cursor-pointer rounded-full border border-bronze/25 p-1.5 text-cocoa hover:bg-cocoa hover:text-sand"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add new link */}
        <form
          onSubmit={handleCreateLink}
          className="rounded-[22px] border border-bronze/25 bg-sand-soft p-6 text-espresso space-y-3"
        >
          <h3 className="text-xs font-normal tracking-[0.18em] text-cocoa uppercase">
            Adicionar Novo Link
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Título do botão"
              className="rounded-xl border border-bronze/30 bg-sand/50 px-3.5 py-2.5 text-sm text-espresso focus:outline-none"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as LinkActionType)}
              className="rounded-xl border border-bronze/30 bg-sand/50 px-3.5 py-2.5 text-sm text-espresso focus:outline-none"
            >
              <option value="external">Link Externo</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="drawer_lead">Abrir Pré-Atendimento</option>
            </select>
          </div>
          <input
            type="text"
            value={newSubtitle}
            onChange={(e) => setNewSubtitle(e.target.value)}
            placeholder="Subtítulo breve (opcional)"
            className="w-full rounded-xl border border-bronze/30 bg-sand/50 px-3.5 py-2.5 text-sm text-espresso focus:outline-none"
          />
          <input
            type="text"
            required
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-bronze/30 bg-sand/50 px-3.5 py-2.5 text-sm text-espresso focus:outline-none"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-xs font-normal tracking-[0.08em] text-sand uppercase hover:bg-cocoa disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{creating ? "Adicionando..." : "Adicionar Link"}</span>
          </button>
        </form>
      </div>

      {/* Profile Editor */}
      <form
        onSubmit={handleSaveProfile}
        className="h-fit rounded-[22px] border border-bronze/25 bg-sand-soft p-6 text-espresso space-y-3.5"
      >
        <h2 className="text-xs font-normal tracking-[0.18em] text-cocoa uppercase">
          Perfil & Contato
        </h2>

        {(
          [
            ["displayName", "Nome de exibição"],
            ["roleTitle", "Especialidade / Cargo"],
            ["headline", "Frase principal"],
            ["subheadline", "Assinatura do rodapé"],
            ["whatsappNumber", "WhatsApp (somente dígitos com 55)"],
            ["portraitUrl", "Caminho da foto (/img/bruna-portrait.jpg)"],
            ["cityLabel", "Selo abaixo da foto"],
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
              className="mt-1 w-full rounded-xl border border-bronze/30 bg-sand/50 px-3.5 py-2 text-sm text-espresso focus:outline-none"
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
            className="mt-1 w-full resize-none rounded-xl border border-bronze/30 bg-sand/50 px-3.5 py-2 text-sm text-espresso focus:outline-none"
          />
        </div>

        {errorMsg ? (
          <p className="rounded-xl bg-cocoa/10 px-3 py-2 text-xs text-espresso">
            {errorMsg}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={savingProfile}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-espresso px-5 py-3 text-xs font-normal tracking-[0.1em] text-sand uppercase hover:bg-cocoa disabled:opacity-60"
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
    </div>
  );
}
