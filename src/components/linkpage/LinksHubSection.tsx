"use client";

import { motion } from "motion/react";
import type { PublicLink } from "@/lib/data/defaults";
import { BrandPatternBg, BrandSymbolSvg } from "@/components/brand/BrandSymbolSvg";
import { EditorialArrowRight } from "@/components/brand/EditorialArrow";

interface LinksHubSectionProps {
  links: PublicLink[];
  onTrackClick: (link: PublicLink) => void;
  onOpenDrawer: (interest?: string) => void;
}

export function LinksHubSection({
  links,
  onTrackClick,
  onOpenDrawer,
}: LinksHubSectionProps) {
  return (
    <section
      id="links-hub"
      className="relative overflow-hidden bg-sand pt-6 pb-14 text-espresso sm:pt-10 sm:pb-18"
    >
      <BrandPatternBg className="absolute inset-0 h-full w-full" />

      <div className="relative z-10 mx-auto max-w-[620px] px-5 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="font-display text-2xl font-normal text-espresso sm:text-3xl">
            Escolha como deseja começar
          </h2>
          <div className="mt-3 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-bronze/40" />
            <BrandSymbolSvg className="h-3.5 w-3.5 text-bronze/75" />
            <span className="h-px w-10 bg-bronze/40" />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {links.map((link, index) => {
            const isDrawer = link.actionType === "drawer_lead";
            const ordinal = String(index + 1).padStart(2, "0");

            const cardClasses = link.isFeatured
              ? "group relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-tl-[20px] rounded-tr-[3px] rounded-br-[20px] rounded-bl-[3px] border border-cocoa bg-espresso px-6 py-5 text-left text-sand shadow-[0_22px_45px_-20px_rgba(35,21,15,0.75)] transition-colors duration-300 hover:bg-espresso-deep"
              : "group relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-tl-[16px] rounded-tr-[2px] rounded-br-[16px] rounded-bl-[2px] border border-cocoa/25 bg-sand-soft/80 px-5 py-4.5 text-left text-espresso shadow-[0_12px_30px_-22px_rgba(52,33,24,0.35)] backdrop-blur-sm transition-all duration-300 hover:border-cocoa/60 hover:bg-sand-soft";

            const content = (
              <>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-[5px] transition-colors duration-300 ${
                    link.isFeatured
                      ? "rounded-tl-[15px] rounded-tr-[1px] rounded-br-[15px] rounded-bl-[1px] border border-sand/20 group-hover:border-sand/40"
                      : "rounded-tl-[12px] rounded-tr-[1px] rounded-br-[12px] rounded-bl-[1px] border border-bronze/0 group-hover:border-bronze/35"
                  }`}
                />

                {!link.isFeatured ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 bottom-3 left-0 w-[2.5px] origin-center scale-y-0 bg-cocoa transition-transform duration-300 group-hover:scale-y-100"
                  />
                ) : (
                  <BrandSymbolSvg
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 -bottom-4 h-24 w-24 text-sand/[0.05] transition-transform duration-500 group-hover:scale-105"
                  />
                )}

                <span
                  aria-hidden="true"
                  className="card-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100"
                />

                <div className="relative z-10 flex min-w-0 items-center gap-4">
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`font-display text-sm italic tracking-[0.06em] ${
                        link.isFeatured ? "text-sand/65" : "text-bronze"
                      }`}
                    >
                      {ordinal}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-7 w-px ${
                        link.isFeatured ? "bg-sand/20" : "bg-bronze/25"
                      }`}
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`font-display text-[18px] leading-snug tracking-[0.01em] sm:text-[20px] ${
                          link.isFeatured ? "text-sand" : "text-espresso"
                        }`}
                      >
                        {link.title}
                      </span>
                      {link.badge ? (
                        <span
                          className={`rounded-tl-[6px] rounded-tr-[1px] rounded-br-[6px] rounded-bl-[1px] border px-2 py-0.5 text-[9.5px] tracking-[0.16em] uppercase ${
                            link.isFeatured
                              ? "border-sand/30 text-sand/90"
                              : "border-bronze/35 text-cocoa"
                          }`}
                        >
                          {link.badge}
                        </span>
                      ) : null}
                    </div>
                    {link.subtitle ? (
                      <p
                        className={`mt-0.5 text-xs leading-relaxed font-light sm:text-[13px] ${
                          link.isFeatured ? "text-sand/75" : "text-cocoa/85"
                        }`}
                      >
                        {link.subtitle}
                      </p>
                    ) : null}
                  </div>
                </div>

                <EditorialArrowRight
                  className={`relative z-10 h-3.5 w-7 shrink-0 transition-transform duration-300 group-hover:translate-x-1.5 ${
                    link.isFeatured ? "text-sand/85" : "text-cocoa/80"
                  }`}
                />
              </>
            );

            return (
              <motion.div
                key={link.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {isDrawer ? (
                  <button
                    type="button"
                    onClick={() => {
                      onTrackClick(link);
                      onOpenDrawer();
                    }}
                    className={`${cardClasses} cursor-pointer`}
                  >
                    {content}
                  </button>
                ) : (
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onTrackClick(link)}
                    className={cardClasses}
                  >
                    {content}
                  </a>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
