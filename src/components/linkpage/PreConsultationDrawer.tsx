"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Loader2, X } from "lucide-react";
import { INTEREST_OPTIONS } from "@/lib/data/defaults";
import { BrandSymbolSvg } from "@/components/brand/BrandSymbolSvg";
import { EditorialArrowRight } from "@/components/brand/EditorialArrow";

interface UtmParams {
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
}

interface PreConsultationDrawerProps {
  isOpen: boolean;
  initialInterest?: string;
  getUtmParams: () => UtmParams;
  onClose: () => void;
}

function formatBrPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function PreConsultationDrawer({
  isOpen,
  initialInterest,
  getUtmParams,
  onClose,
}: PreConsultationDrawerProps) {
  const [step, setStep] = useState<1 | 2 | 3>(() => (initialInterest ? 2 : 1));
  const [interest, setInterest] = useState<string>(
    () => initialInterest || INTEREST_OPTIONS[0].value
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string>("");

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const selectedOption =
    INTEREST_OPTIONS.find((opt) => opt.value === interest) ?? INTEREST_OPTIONS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg("Por favor, informe seu nome completo.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setErrorMsg("Informe um WhatsApp com DDD válido.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          interest: selectedOption.value,
          patientProfile: selectedOption.patientProfile,
          notes: notes.trim() || null,
          ...getUtmParams(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        whatsappUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.whatsappUrl) {
        setErrorMsg(data.error || "Não foi possível enviar. Tente novamente.");
        return;
      }
      setWhatsappUrl(data.whatsappUrl);
      setStep(3);
    } catch {
      setErrorMsg("Erro de conexão. Tente novamente em instantes.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setStep(1);
    setErrorMsg(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={resetAndClose}
            className="fixed inset-0 bg-espresso-deep/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[500px] overflow-hidden rounded-tl-[24px] rounded-tr-[3px] rounded-br-[24px] rounded-bl-[3px] border border-bronze/35 bg-sand text-espresso shadow-[0_28px_70px_-15px_rgba(15,8,4,0.85)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-bronze/20 bg-espresso px-6 py-4 text-sand">
              <div className="flex items-center gap-2.5">
                <BrandSymbolSvg className="h-5 w-5 text-sand/90" />
                <div>
                  <p className="text-[10px] font-light tracking-[0.22em] text-sand/70 uppercase">
                    Pré-Atendimento · Passo {step} de 3
                  </p>
                  <h3 id="drawer-title" className="font-display text-lg font-normal">
                    Avaliação Personalizada
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Fechar janela"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-tl-[8px] rounded-tr-[2px] rounded-br-[8px] rounded-bl-[2px] border border-sand/25 text-sand/80 transition-colors hover:border-sand/60 hover:text-sand"
              >
                <X className="h-4 w-4" strokeWidth={1.4} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              {step === 1 ? (
                <div>
                  <p className="text-sm leading-relaxed font-light text-cocoa">
                    Todo cuidado começa pela escuta. Como a Dra. Bruna pode te ajudar hoje?
                  </p>

                  <div className="mt-4 flex flex-col gap-2.5">
                    {INTEREST_OPTIONS.map((opt, idx) => {
                      const active = interest === opt.value;
                      const num = String(idx + 1).padStart(2, "0");
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setInterest(opt.value);
                            setStep(2);
                          }}
                          className={`group relative flex cursor-pointer items-center justify-between rounded-tl-[14px] rounded-tr-[2px] rounded-br-[14px] rounded-bl-[2px] border px-4 py-3.5 text-left transition-all ${
                            active
                              ? "border-espresso bg-espresso text-sand shadow-sm"
                              : "border-cocoa/25 bg-sand-soft hover:border-cocoa/60"
                          }`}
                        >
                          <div className="flex items-start gap-3 pr-3">
                            <span
                              className={`font-display mt-0.5 text-xs italic ${
                                active ? "text-sand/70" : "text-bronze"
                              }`}
                            >
                              {num}
                            </span>
                            <div>
                              <p className="font-display text-base font-normal">
                                {opt.label}
                              </p>
                              <p
                                className={`mt-0.5 text-xs font-light ${
                                  active ? "text-sand/80" : "text-cocoa/80"
                                }`}
                              >
                                {opt.hint}
                              </p>
                            </div>
                          </div>
                          <EditorialArrowRight
                            className={`h-3 w-6 shrink-0 transition-transform group-hover:translate-x-1 ${
                              active ? "text-sand" : "text-cocoa"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-normal tracking-[0.08em] text-cocoa uppercase hover:text-espresso"
                  >
                    <span>← {selectedOption.label}</span>
                  </button>

                  <div>
                    <label
                      htmlFor="lead-name"
                      className="block text-xs font-normal tracking-[0.08em] text-cocoa uppercase"
                    >
                      Seu nome
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Como prefere ser chamada(o)?"
                      className="mt-1.5 w-full rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] border border-bronze/35 bg-sand-soft px-4 py-3 text-sm text-espresso placeholder:text-cocoa/45 focus:border-cocoa focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-phone"
                      className="block text-xs font-normal tracking-[0.08em] text-cocoa uppercase"
                    >
                      WhatsApp com DDD
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      required
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => setPhone(formatBrPhone(e.target.value))}
                      placeholder="(75) 99999-9999"
                      className="mt-1.5 w-full rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] border border-bronze/35 bg-sand-soft px-4 py-3 text-sm text-espresso placeholder:text-cocoa/45 focus:border-cocoa focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-notes"
                      className="block text-xs font-normal tracking-[0.08em] text-cocoa uppercase"
                    >
                      Observação (opcional)
                    </label>
                    <textarea
                      id="lead-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        selectedOption.patientProfile === "infantil"
                          ? "Ex.: Idade da criança (a partir de 7 anos) ou melhor turno"
                          : "Ex.: Melhor horário ou alguma dúvida específica"
                      }
                      className="mt-1.5 w-full resize-none rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] border border-bronze/35 bg-sand-soft px-4 py-2.5 text-sm text-espresso placeholder:text-cocoa/45 focus:border-cocoa focus:outline-none"
                    />
                  </div>

                  {errorMsg ? (
                    <p className="rounded-xl bg-cocoa/10 px-3.5 py-2 text-xs text-espresso">
                      {errorMsg}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="group relative inline-flex w-full cursor-pointer items-center justify-between gap-3 rounded-tl-[14px] rounded-tr-[2px] rounded-br-[14px] rounded-bl-[2px] border border-espresso bg-espresso px-6 py-3.5 text-sand transition-colors hover:bg-cocoa disabled:opacity-60"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[4px] rounded-tl-[10px] rounded-tr-[1px] rounded-br-[10px] rounded-bl-[1px] border border-sand/20"
                    />
                    {submitting ? (
                      <span className="relative z-10 flex w-full items-center justify-center gap-2 text-sm">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Registrando...</span>
                      </span>
                    ) : (
                      <>
                        <span className="font-display relative z-10 text-sm tracking-[0.1em] uppercase">
                          Confirmar e ir para o WhatsApp
                        </span>
                        <EditorialArrowRight className="relative z-10 h-3.5 w-6 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>
              ) : null}

              {step === 3 ? (
                <div className="py-3 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-tl-[12px] rounded-tr-[2px] rounded-br-[12px] rounded-bl-[2px] border border-bronze/30 bg-sand-soft text-cocoa">
                    <CheckCircle2 className="h-6 w-6" strokeWidth={1.35} />
                  </div>
                  <h4 className="font-display mt-4 text-2xl text-espresso">
                    Pré-atendimento registrado
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed font-light text-cocoa">
                    Obrigado, <strong className="font-normal text-espresso">{name}</strong>.
                    Sua mensagem personalizada já está pronta para conversar com a Dra. Bruna.
                  </p>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative mt-6 inline-flex w-full items-center justify-between gap-3 rounded-tl-[14px] rounded-tr-[2px] rounded-br-[14px] rounded-bl-[2px] border border-espresso bg-espresso px-6 py-3.5 text-sand shadow-lg transition-colors hover:bg-cocoa"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[4px] rounded-tl-[10px] rounded-tr-[1px] rounded-br-[10px] rounded-bl-[1px] border border-sand/20"
                    />
                    <span className="font-display relative z-10 text-sm tracking-[0.1em] uppercase">
                      Abrir conversa no WhatsApp
                    </span>
                    <EditorialArrowRight className="relative z-10 h-3.5 w-6 transition-transform group-hover:translate-x-1" />
                  </a>

                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="mt-4 cursor-pointer text-xs font-light tracking-[0.16em] text-cocoa/80 uppercase hover:text-espresso"
                  >
                    Voltar à página
                  </button>
                </div>
              ) : null}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
