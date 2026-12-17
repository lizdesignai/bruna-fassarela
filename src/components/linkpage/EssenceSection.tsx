"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { BRAND_PILLARS, SPECIALTIES } from "@/lib/data/defaults";
import { EditorialArrowRight } from "@/components/brand/EditorialArrow";

interface EssenceSectionProps {
  onOpenDrawer: (interest?: string) => void;
}

const PILLAR_ICONS = {
  cuidado: HeartHandshake,
  etica: ShieldCheck,
  individualidade: Sparkles,
} as const;

export function EssenceSection({ onOpenDrawer }: EssenceSectionProps) {
  const [activePillarId, setActivePillarId] = useState<string>(BRAND_PILLARS[0].id);
  const activePillar =
    BRAND_PILLARS.find((p) => p.id === activePillarId) ?? BRAND_PILLARS[0];

  return (
    <section className="relative bg-sand pb-18 text-espresso sm:pb-24">
      <div className="mx-auto max-w-[920px] px-5 sm:px-8">
        <div className="mx-auto mb-14 h-px w-full max-w-[620px] bg-bronze/25" />

        {/* Specialties Grid */}
        <div className="text-center">
          <h2 className="font-display text-2xl font-normal text-espresso sm:text-3xl">
            Sensibilidade para compreender, conhecimento para transformar
          </h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 md:gap-6">
          {SPECIALTIES.map((spec, idx) => (
            <motion.article
              key={spec.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: idx * 0.08 }}
              className="relative flex flex-col justify-between overflow-hidden rounded-tl-[22px] rounded-tr-[3px] rounded-br-[22px] rounded-bl-[3px] border border-cocoa/25 bg-sand-soft/85 p-6 shadow-[0_14px_34px_-22px_rgba(52,33,24,0.3)] sm:p-8"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[6px] rounded-tl-[16px] rounded-tr-[1px] rounded-br-[16px] rounded-bl-[1px] border border-bronze/15"
              />

              <div className="relative z-10">
                <div className="flex items-center gap-2.5">
                  <span className="h-px w-5 bg-bronze/60" />
                  <span className="text-[10px] font-normal tracking-[0.2em] text-cocoa uppercase">
                    {spec.tag}
                  </span>
                </div>
                <h3 className="font-display mt-4 text-2xl font-normal text-espresso">
                  {spec.title}
                </h3>
                <p className="mt-1 text-xs font-normal tracking-[0.04em] text-cocoa">
                  {spec.audience}
                </p>
                <p className="mt-3.5 text-sm leading-[1.7] font-light text-cocoa/90">
                  {spec.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenDrawer(spec.interestValue)}
                className="group relative z-10 mt-7 inline-flex cursor-pointer items-center gap-3 self-start rounded-tl-[12px] rounded-tr-[2px] rounded-br-[12px] rounded-bl-[2px] border border-cocoa/35 px-5 py-2.5 text-espresso transition-colors duration-300 hover:border-espresso hover:bg-espresso hover:text-sand"
              >
                <span className="font-display text-[13px] tracking-[0.12em] uppercase">
                  Solicitar avaliação
                </span>
                <EditorialArrowRight className="h-3 w-6 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </motion.article>
          ))}
        </div>

        {/* Interactive Brand Pillars Selector (Slide 4 architectural rule style) */}
        <div className="relative mx-auto mt-14 max-w-[680px] overflow-hidden rounded-tl-[24px] rounded-tr-[3px] rounded-br-[24px] rounded-bl-[3px] border border-cocoa/35 bg-espresso p-6 text-sand shadow-[0_24px_50px_-22px_rgba(35,21,15,0.65)] sm:p-9">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] rounded-tl-[18px] rounded-tr-[1px] rounded-br-[18px] rounded-bl-[1px] border border-sand/15"
          />

          <div className="relative z-10">
            <p className="text-center text-[10px] font-light tracking-[0.26em] text-sand/70 uppercase">
              O que a Dra. Bruna não abre mão
            </p>

            <div
              role="tablist"
              aria-label="Pilares de atendimento"
              className="mt-6 grid grid-cols-3 border-b border-sand/15"
            >
              {BRAND_PILLARS.map((pillar) => {
                const isSelected = pillar.id === activePillar.id;
                return (
                  <button
                    key={pillar.id}
                    role="tab"
                    aria-selected={isSelected}
                    type="button"
                    onClick={() => setActivePillarId(pillar.id)}
                    className={`relative cursor-pointer px-2 pb-3.5 text-center transition-colors ${
                      isSelected ? "text-sand" : "text-sand/55 hover:text-sand/85"
                    }`}
                  >
                    <span className="font-display text-base tracking-[0.06em] sm:text-lg">
                      {pillar.label}
                    </span>
                    {isSelected ? (
                      <motion.span
                        layoutId="pillar-underline"
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute right-3 bottom-0 left-3 h-[1.5px] bg-sand"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 min-h-[108px] text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePillar.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center"
                >
                  {(() => {
                    const Icon =
                      PILLAR_ICONS[activePillar.id as keyof typeof PILLAR_ICONS];
                    return <Icon className="h-5 w-5 text-sand/80" strokeWidth={1.3} />;
                  })()}
                  <p className="mt-2.5 text-xs font-light tracking-[0.16em] text-sand/70 uppercase">
                    {activePillar.summary}
                  </p>
                  <p className="mt-2 max-w-[46ch] text-sm leading-[1.7] font-light text-sand/90 sm:text-[15px]">
                    {activePillar.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
