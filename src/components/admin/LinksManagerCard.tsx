"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { LinkActionType, PublicLink } from "@/lib/data/defaults";

interface LinksManagerCardProps {
  links: PublicLink[];
  onLinksChanged: (links: PublicLink[]) => void;
}

function formatDisplayUrl(rawUrl: string): string {
  try {
    return decodeURIComponent(rawUrl);
  } catch {
    return rawUrl;
  }
}

const INPUT_CLASS =
  "w-full min-w-0 rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] border border-bronze/35 bg-sand/55 px-3.5 py-2.5 text-sm text-espresso placeholder:text-cocoa/45 focus:border-cocoa focus:outline-none";

const ICON_BTN_CLASS =
  "cursor-pointer rounded-tl-[8px] rounded-tr-[2px] rounded-br-[8px] rounded-bl-[2px] border border-bronze/25 p-1.5 text-cocoa transition-colors hover:border-cocoa/55 hover:bg-sand disabled:opacity-30";

export function LinksManagerCard({
  links,
  onLinksChanged,
}: LinksManagerCardProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    title: string;
    subtitle: string;
    url: string;
    actionType: LinkActionType;
    badge: string;
  }>({
    title: "",
    subtitle: "",
    url: "",
    actionType: "external",
    badge: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newType, setNewType] = useState<LinkActionType>("external");
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const startEdit = (link: PublicLink) => {
    setErrorMsg(null);
    setConfirmDeleteId(null);
    setEditingId(link.id);
    setEditForm({
      title: link.title,
      subtitle: link.subtitle,
      url: link.url,
      actionType: link.actionType,
      badge: link.badge ?? "",
    });
  };

  const handleSaveEdit = async (id: string) => {
    setErrorMsg(null);
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/links/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editForm.title.trim(),
          subtitle: editForm.subtitle.trim(),
          url: editForm.url.trim(),
          actionType: editForm.actionType,
          badge: editForm.badge.trim() || null,
        }),
      });
      const data = (await res.json()) as { link?: PublicLink; error?: string };
      if (!res.ok || !data.link) {
        setErrorMsg(data.error || "Não foi possível salvar a edição.");
        return;
      }
      onLinksChanged(links.map((item) => (item.id === id ? data.link! : item)));
      setEditingId(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handlePatchLink = async (id: string, patch: Partial<PublicLink>) => {
    setErrorMsg(null);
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
      setConfirmDeleteId(null);
    }
  };

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setCreating(true);
    try {
      const baseSlug =
        newTitle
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
          slug: `${baseSlug}-${Math.floor(Math.random() * 900 + 100)}`,
          title: newTitle.trim(),
          subtitle: newSubtitle.trim(),
          url: newType === "drawer_lead" && !newUrl.trim() ? "#pre-atendimento" : newUrl.trim(),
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

  return (
    <div className="min-w-0 space-y-5">
      <div className="overflow-hidden rounded-tl-[22px] rounded-tr-[3px] rounded-br-[22px] rounded-bl-[3px] border border-bronze/25 bg-sand-soft p-6 text-espresso">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-normal tracking-[0.18em] text-cocoa uppercase">
            Links Ativos na Página
          </h2>
          <span className="text-[11px] font-light text-cocoa/75">
            {links.length} {links.length === 1 ? "item" : "itens"}
          </span>
        </div>

        {errorMsg ? (
          <p className="mt-3 rounded-lg border border-cocoa/25 bg-cocoa/10 px-3 py-2 text-xs text-espresso">
            {errorMsg}
          </p>
        ) : null}

        <div className="mt-4 space-y-3">
          {links.map((link, idx) => {
            const isEditing = editingId === link.id;
            const isDeleting = confirmDeleteId === link.id;

            return (
              <div
                key={link.id}
                className="overflow-hidden rounded-tl-[16px] rounded-tr-[2px] rounded-br-[16px] rounded-bl-[2px] border border-bronze/25 bg-sand/60 p-4"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-normal text-espresso">
                        {link.title}
                      </span>
                      {link.badge ? (
                        <span className="rounded-tl-[6px] rounded-tr-[1px] rounded-br-[6px] rounded-bl-[1px] border border-bronze/35 px-2 py-0.5 text-[10px] tracking-[0.1em] text-cocoa uppercase">
                          {link.badge}
                        </span>
                      ) : null}
                      {!link.isActive ? (
                        <span className="bg-espresso/10 px-2 py-0.5 text-[10px] text-cocoa">
                          Pausado
                        </span>
                      ) : null}
                    </div>
                    <p
                      title={link.url}
                      className="mt-0.5 truncate text-xs font-light text-cocoa/80"
                    >
                      {formatDisplayUrl(link.url)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Mover para cima"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      className={ICON_BTN_CLASS}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Mover para baixo"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === links.length - 1}
                      className={ICON_BTN_CLASS}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Editar link"
                      onClick={() => (isEditing ? setEditingId(null) : startEdit(link))}
                      className={
                        isEditing
                          ? "cursor-pointer rounded-tl-[8px] rounded-tr-[2px] rounded-br-[8px] rounded-bl-[2px] border border-espresso bg-espresso p-1.5 text-sand"
                          : ICON_BTN_CLASS
                      }
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Destacar link"
                      onClick={() =>
                        handlePatchLink(link.id, { isFeatured: !link.isFeatured })
                      }
                      className={`cursor-pointer rounded-tl-[8px] rounded-tr-[2px] rounded-br-[8px] rounded-bl-[2px] border p-1.5 transition-colors ${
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
                      className="cursor-pointer rounded-tl-[8px] rounded-tr-[2px] rounded-br-[8px] rounded-bl-[2px] border border-bronze/25 px-2.5 py-1 text-[11px] text-espresso hover:bg-sand"
                    >
                      {link.isActive ? "Ativo" : "Ativar"}
                    </button>

                    {isDeleting ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(link.id)}
                          className="cursor-pointer rounded-tl-[8px] rounded-tr-[2px] rounded-br-[8px] rounded-bl-[2px] bg-espresso px-2.5 py-1 text-[11px] text-sand hover:bg-cocoa"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          aria-label="Cancelar exclusão"
                          onClick={() => setConfirmDeleteId(null)}
                          className={ICON_BTN_CLASS}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label="Remover link"
                        onClick={() => setConfirmDeleteId(link.id)}
                        className={ICON_BTN_CLASS}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="mt-4 space-y-3 border-t border-bronze/20 pt-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) =>
                          setEditForm((prev) => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="Título do botão"
                        className={INPUT_CLASS}
                      />
                      <input
                        type="text"
                        value={editForm.badge}
                        onChange={(e) =>
                          setEditForm((prev) => ({ ...prev, badge: e.target.value }))
                        }
                        placeholder="Selo (opcional)"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <input
                      type="text"
                      value={editForm.subtitle}
                      onChange={(e) =>
                        setEditForm((prev) => ({ ...prev, subtitle: e.target.value }))
                      }
                      placeholder="Subtítulo breve"
                      className={INPUT_CLASS}
                    />
                    <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
                      <input
                        type="text"
                        value={editForm.url}
                        onChange={(e) =>
                          setEditForm((prev) => ({ ...prev, url: e.target.value }))
                        }
                        placeholder="https://..."
                        className={INPUT_CLASS}
                      />
                      <select
                        value={editForm.actionType}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            actionType: e.target.value as LinkActionType,
                          }))
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="external">Link Externo</option>
                        <option value="whatsapp">WhatsApp</option>
                        <option value="drawer_lead">Pré-Atendimento</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => handleSaveEdit(link.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] bg-espresso px-4 py-2 text-xs text-sand hover:bg-cocoa disabled:opacity-60"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{savingEdit ? "Salvando..." : "Salvar"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="cursor-pointer rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] border border-bronze/30 px-4 py-2 text-xs text-cocoa hover:bg-sand"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add new link */}
      <form
        onSubmit={handleCreateLink}
        className="space-y-3 overflow-hidden rounded-tl-[22px] rounded-tr-[3px] rounded-br-[22px] rounded-bl-[3px] border border-bronze/25 bg-sand-soft p-6 text-espresso"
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
            className={INPUT_CLASS}
          />
          <select
            value={newType}
            onChange={(e) => {
              const next = e.target.value as LinkActionType;
              setNewType(next);
              if (next === "drawer_lead" && !newUrl) {
                setNewUrl("#pre-atendimento");
              }
            }}
            className={INPUT_CLASS}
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
          className={INPUT_CLASS}
        />
        <input
          type="text"
          required={newType !== "drawer_lead"}
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          placeholder="https://..."
          className={INPUT_CLASS}
        />
        <button
          type="submit"
          disabled={creating}
          className="inline-flex cursor-pointer items-center gap-2 rounded-tl-[12px] rounded-tr-[2px] rounded-br-[12px] rounded-bl-[2px] bg-espresso px-5 py-2.5 text-xs font-normal tracking-[0.1em] text-sand uppercase transition-colors hover:bg-cocoa disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{creating ? "Adicionando..." : "Adicionar Link"}</span>
        </button>
      </form>
    </div>
  );
}
