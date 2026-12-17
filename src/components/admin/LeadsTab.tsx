"use client";

import { useState } from "react";
import { Download, MessageCircle } from "lucide-react";
import {
  buildWhatsAppUrl,
  type LeadRecord,
  type LeadStatus,
} from "@/lib/data/defaults";

interface LeadsTabProps {
  leads: LeadRecord[];
  whatsappNumber: string;
  onStatusChanged: (updated: LeadRecord) => void;
}

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "Novo",
  contacted: "Em contato",
  scheduled: "Agendado",
  archived: "Arquivado",
};

export function LeadsTab({
  leads,
  whatsappNumber,
  onStatusChanged,
}: LeadsTabProps) {
  const [filter, setFilter] = useState<"all" | LeadStatus>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const visible =
    filter === "all" ? leads : leads.filter((lead) => lead.status === filter);

  const handleStatusChange = async (id: string, status: LeadStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = (await res.json()) as { lead: LeadRecord };
        onStatusChanged(data.lead);
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["all", "new", "contacted", "scheduled", "archived"] as const).map(
            (key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`cursor-pointer rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] px-3.5 py-1.5 text-xs tracking-[0.06em] transition-colors ${
                  filter === key
                    ? "bg-sand text-espresso font-normal"
                    : "border border-sand/20 text-sand/80 hover:border-sand/45"
                }`}
              >
                {key === "all" ? `Todos (${leads.length})` : STATUS_LABELS[key]}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          onClick={async () => {
            const res = await fetch("/api/admin/leads?format=csv");
            if (!res.ok) return;
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "leads-bruna-fassarela.csv";
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] border border-sand/25 px-4 py-2 text-xs font-normal tracking-[0.08em] text-sand uppercase transition-colors hover:border-sand/60"
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Exportar CSV</span>
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-tl-[20px] rounded-tr-[3px] rounded-br-[20px] rounded-bl-[3px] border border-bronze/25 bg-sand-soft p-8 text-center text-espresso">
          <p className="font-display text-xl">Nenhum pré-atendimento encontrado</p>
          <p className="mt-1 text-sm font-light text-cocoa">
            Quando pacientes preencherem o formulário guiado na linkpage, eles aparecerão aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((lead) => {
            const replyMsg = `Olá, ${lead.name}! Aqui é da equipe da Dra. Bruna Fassarela. Recebemos seu interesse em ${lead.interest} e gostaríamos de dar sequência ao seu atendimento.`;
            const waUrl = buildWhatsAppUrl(lead.phone || whatsappNumber, replyMsg);

            return (
              <div
                key={lead.id}
                className="flex flex-col justify-between gap-4 overflow-hidden rounded-tl-[18px] rounded-tr-[3px] rounded-br-[18px] rounded-bl-[3px] border border-bronze/25 bg-sand-soft p-5 text-espresso sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-base font-normal text-espresso">
                      {lead.name}
                    </h3>
                    <span className="rounded-tl-[6px] rounded-tr-[1px] rounded-br-[6px] rounded-bl-[1px] border border-bronze/30 px-2.5 py-0.5 text-[11px] text-cocoa">
                      {lead.interest}
                    </span>
                    {lead.utmSource ? (
                      <span className="border border-bronze/25 px-2 py-0.5 text-[10px] text-cocoa/75">
                        via {lead.utmSource}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs font-light text-cocoa">
                    WhatsApp: <strong className="font-normal">{lead.phone}</strong> ·{" "}
                    {new Date(lead.createdAt).toLocaleString("pt-BR")}
                  </p>
                  {lead.notes ? (
                    <p className="break-words text-xs italic text-cocoa/85">
                      “{lead.notes}”
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  <select
                    aria-label={`Status de ${lead.name}`}
                    disabled={updatingId === lead.id}
                    value={lead.status}
                    onChange={(e) =>
                      handleStatusChange(lead.id, e.target.value as LeadStatus)
                    }
                    className="rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] border border-bronze/30 bg-sand px-3.5 py-2 text-xs text-espresso focus:outline-none"
                  >
                    {(Object.keys(STATUS_LABELS) as LeadStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>

                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] bg-espresso px-4 py-2 text-xs font-normal text-sand transition-colors hover:bg-cocoa"
                  >
                    <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
