"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { PublicProfile } from "@/lib/data/defaults";
import { AtmosphericShader } from "@/components/graphics/AtmosphericShader";
import { BrandLogoSvg } from "@/components/brand/BrandLogoSvg";
import { BrandSymbolSvg } from "@/components/brand/BrandSymbolSvg";
import {
  EditorialArrowDown,
  EditorialArrowRight,
} from "@/components/brand/EditorialArrow";

interface HeroSectionProps {
  profile: PublicProfile;
  onOpenDrawer: (interest?: string) => void;
}

function HeroPlaqueCta({
  onClick,
  fullWidthMobile = true,
}: {
  onClick: () => void;
  fullWidthMobile?: boolean;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`group relative inline-flex cursor-pointer items-center justify-between gap-5 overflow-hidden rounded-tl-[16px] rounded-tr-[2px] rounded-br-[16px] rounded-bl-[2px] border border-sand/70 bg-sand px-6 py-4 text-espresso shadow-[0_20px_44px_-12px_rgba(12,6,3,0.85)] transition-colors duration-300 hover:bg-sand-soft ${
        fullWidthMobile ? "w-full md:w-auto" : "w-auto"
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[4px] rounded-tl-[12px] rounded-tr-[1px] rounded-br-[12px] rounded-bl-[1px] border border-espresso/25 transition-colors duration-300 group-hover:border-cocoa/60"
      />
      <span
        aria-hidden="true"
        className="card-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent opacity-0 group-hover:opacity-100"
      />
      <span className="font-display relative z-10 text-[13.5px] tracking-[0.14em] uppercase sm:text-[15px]">
        Agendar Avaliação Personalizada
      </span>
      <EditorialArrowRight className="relative z-10 h-3.5 w-7 shrink-0 text-cocoa transition-transform duration-300 group-hover:translate-x-1.5" />
    </motion.button>
  );
}

export function HeroSection({ profile, onOpenDrawer }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);

  return (
    <section
      ref={sectionRef}
      className="relative flex h-dvh min-h-[620px] max-h-[960px] flex-col justify-between overflow-hidden bg-espresso text-sand md:h-auto md:min-h-dvh md:max-h-none"
    >
      {/* Desktop WebGL Shader Base */}
      <div className="absolute inset-0">
        <AtmosphericShader />
      </div>

      {/* Mobile Full-Bleed Magazine Cover Portrait */}
      <div className="absolute inset-0 overflow-hidden md:hidden">
        {!imgError && profile.portraitUrl ? (
          <motion.div
            style={{ y: parallaxY }}
            className="h-[108%] w-full will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={profile.portraitUrl}
              alt={`${profile.displayName} — ${profile.roleTitle}`}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-[50%_18%]"
            />
          </motion.div>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-espresso">
            <BrandSymbolSvg className="h-28 w-28 text-sand/15" />
          </div>
        )}

        {/* Cinematic Espresso Multi-Stop Tonal Melt */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(35,21,15,0.68) 0%, rgba(35,21,15,0.12) 26%, rgba(35,21,15,0.22) 48%, rgba(52,33,24,0.92) 74%, #342118 100%)",
          }}
        />
        {/* Live WebGL light veil breathing softly over the cover */}
        <div className="pointer-events-none absolute inset-0 opacity-35 mix-blend-soft-light">
          <AtmosphericShader />
        </div>
      </div>

      <div className="mineral-grain pointer-events-none absolute inset-0" />

      {/* Couture Stationery Inset Frame (Slide 25 inspiration) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 z-10 rounded-tl-[26px] rounded-tr-[4px] rounded-br-[26px] rounded-bl-[4px] border border-sand/20 sm:inset-4 md:inset-5 md:rounded-tl-[32px] md:rounded-br-[32px]"
      />

      {/* Content Layer */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1120px] flex-1 flex-col justify-between px-6 pt-6 pb-2 sm:px-9 sm:pt-8 md:px-10 md:pt-9 md:pb-5">
        {/* Top Bar: Small Logo Top-Left */}
        <motion.header
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-between"
        >
          <div className="w-[126px] sm:w-[152px] md:w-[172px]">
            <BrandLogoSvg color="#e8d8c8" />
          </div>

          <div className="flex items-center gap-2.5 text-[10px] font-light tracking-[0.22em] text-sand/75 uppercase md:text-[11px]">
            <span className="h-px w-5 bg-sand/35" />
            <span className="md:hidden">2005</span>
            <span className="hidden md:inline">Enfermagem desde 2005</span>
          </div>
        </motion.header>

        {/* Mobile Lower-Third Editorial Cover + Desktop Asymmetric Spread */}
        <div className="mt-auto grid items-end gap-4 pb-1 md:my-auto md:grid-cols-[1.08fr_0.92fr] md:items-center md:gap-12 md:py-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-start text-left"
          >
            <h1 className="font-display text-[2.1rem] leading-[1.02] font-normal tracking-[-0.015em] text-sand sm:text-[2.65rem] md:text-[3.1rem] lg:text-[3.75rem]">
              {profile.headline.trim().toLowerCase() ===
              "para se olhar com outros olhos." ? (
                <>
                  Para se <span className="italic text-sand/95">olhar</span>
                  <br />
                  com outros <span className="italic text-sand/95">olhos</span>.
                </>
              ) : (
                profile.headline
              )}
            </h1>

            <span
              aria-hidden="true"
              className="my-3 h-px w-10 bg-sand/45 md:my-5 md:w-14"
            />

            <p className="max-w-[34ch] text-[13.5px] leading-[1.5] font-light text-sand/90 sm:max-w-[40ch] sm:text-[15px] md:text-base md:leading-[1.65]">
              {profile.bio}
            </p>

            <div className="mt-4 w-full sm:mt-6 md:mt-8 md:w-auto">
              <HeroPlaqueCta onClick={() => onOpenDrawer()} />
            </div>
          </motion.div>

          {/* Desktop Tall Architectural Arch Portrait */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.95, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:ml-auto md:block md:w-full md:max-w-[420px]"
          >
            <div className="relative h-[68vh] max-h-[600px] overflow-hidden rounded-t-[999px] rounded-b-[28px] border border-sand/25 bg-espresso-deep/60 p-2.5 shadow-[0_32px_70px_-24px_rgba(12,6,3,0.9)]">
              <div className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[20px] bg-cocoa/35">
                {!imgError && profile.portraitUrl ? (
                  <motion.div
                    style={{ y: parallaxY }}
                    className="h-[108%] w-full will-change-transform"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={profile.portraitUrl}
                      alt={`${profile.displayName} — ${profile.roleTitle}`}
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover object-[50%_18%]"
                    />
                  </motion.div>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-cocoa/50 to-espresso-deep">
                    <BrandSymbolSvg className="h-16 w-16 text-sand/85" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/50 via-transparent to-espresso/15"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-t-[999px] rounded-b-[14px] border border-sand/20"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Single Centered Downward Arrow */}
        <div className="flex justify-center pt-2 pb-1 md:pt-4">
          <motion.a
            href="#links-hub"
            aria-label="Ir para os links"
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            className="inline-flex items-center justify-center p-1 text-sand/75 transition-colors hover:text-sand"
          >
            <EditorialArrowDown className="h-7 w-4 md:h-9" />
          </motion.a>
        </div>
      </div>

      {/* Curved Architectural Transition into Sand */}
      <div className="relative z-20 h-5 w-full shrink-0 overflow-hidden sm:h-8" aria-hidden="true">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="h-full w-full text-sand"
          fill="currentColor"
        >
          <path d="M0,72 L0,36 C360,0 1080,0 1440,36 L1440,72 Z" />
        </svg>
      </div>
    </section>
  );
}
