import Link from "next/link";
import { BrandSymbolSvg } from "@/components/brand/BrandSymbolSvg";
import { buildWhatsAppUrl, type PublicProfile } from "@/lib/data/defaults";

export function BrandFooter({ profile }: { profile: PublicProfile }) {
  const quickWa = buildWhatsAppUrl(
    profile.whatsappNumber,
    profile.whatsappDefaultMessage
  );

  const linkClass =
    "rounded-tl-[8px] rounded-tr-[2px] rounded-br-[8px] rounded-bl-[2px] border border-sand/20 px-3.5 py-1.5 text-[11px] font-light tracking-[0.16em] text-sand/80 uppercase transition-colors hover:border-sand/60 hover:bg-sand/10 hover:text-sand";

  return (
    <footer className="relative overflow-hidden bg-espresso text-sand">
      {/* Curved top transition from Sand */}
      <div className="relative h-8 w-full overflow-hidden sm:h-12" aria-hidden="true">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="h-full w-full text-sand"
          fill="currentColor"
        >
          <path d="M0,0 L0,36 C360,72 1080,72 1440,36 L1440,0 Z" />
        </svg>
      </div>

      <div className="mineral-grain pointer-events-none absolute inset-0" />

      <div className="relative z-10 mx-auto max-w-[780px] px-6 pt-12 pb-12 text-center sm:pt-16">
        <BrandSymbolSvg className="mx-auto h-11 w-11 text-sand/85" />

        <p className="font-display mx-auto mt-6 max-w-[26ch] text-2xl leading-[1.2] font-normal text-sand sm:text-3xl">
          {profile.subheadline}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={quickWa}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            WhatsApp
          </a>
          <a
            href="https://www.instagram.com/dra.brunafassarela/"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Instagram
          </a>
          <a
            href="https://share.google/rsXOseJg4Vwl0v5Ec"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Localização
          </a>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-sand/12 pt-6 text-[11px] font-light tracking-[0.14em] text-sand/60 uppercase sm:flex-row">
          <span>© 2026 {profile.displayName}</span>
          <Link
            href="/admin"
            className="text-sand/55 transition-colors hover:text-sand/90"
          >
            Área da Clínica
          </Link>
        </div>
      </div>
    </footer>
  );
}
