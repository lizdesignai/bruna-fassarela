"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicLink, PublicProfile } from "@/lib/data/defaults";
import { BrandPreloader } from "@/components/preloader/BrandPreloader";
import { HeroSection } from "./HeroSection";
import { LinksHubSection } from "./LinksHubSection";
import { EssenceSection } from "./EssenceSection";
import { BrandFooter } from "./BrandFooter";
import { PreConsultationDrawer } from "./PreConsultationDrawer";

interface LinkpageClientProps {
  profile: PublicProfile;
  links: PublicLink[];
}

function readUtmParams() {
  if (typeof window === "undefined") {
    return { utmSource: null, utmMedium: null, utmCampaign: null };
  }
  const sp = new URLSearchParams(window.location.search);
  return {
    utmSource: sp.get("utm_source"),
    utmMedium: sp.get("utm_medium"),
    utmCampaign: sp.get("utm_campaign"),
  };
}

function sendAnalytics(payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const blob = new Blob([body], { type: "application/json" });
    if (navigator.sendBeacon("/api/analytics", blob)) return;
  }
  fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

export function LinkpageClient({ profile, links }: LinkpageClientProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerInterest, setDrawerInterest] = useState<string | undefined>(undefined);
  const trackedViewRef = useRef(false);

  useEffect(() => {
    if (!trackedViewRef.current) {
      trackedViewRef.current = true;
      sendAnalytics({
        eventType: "page_view",
        ...readUtmParams(),
        referrer: document.referrer || null,
      });
    }
  }, []);

  const handleOpenDrawer = useCallback((interest?: string) => {
    setDrawerInterest(interest);
    setDrawerOpen(true);
    sendAnalytics({
      eventType: "drawer_open",
      linkSlug: interest || "avaliacao-geral",
      ...readUtmParams(),
    });
  }, []);

  const handleTrackClick = useCallback((link: PublicLink) => {
    sendAnalytics({
      eventType: "link_click",
      linkId: link.id,
      linkSlug: link.slug,
      ...readUtmParams(),
    });
  }, []);

  return (
    <>
      <BrandPreloader />
      <main className="flex min-h-dvh flex-col">
        <HeroSection profile={profile} onOpenDrawer={handleOpenDrawer} />
        <LinksHubSection
          links={links}
          onTrackClick={handleTrackClick}
          onOpenDrawer={handleOpenDrawer}
        />
        <EssenceSection onOpenDrawer={handleOpenDrawer} />
        <BrandFooter profile={profile} />
      </main>
      <PreConsultationDrawer
        key={`${drawerOpen}-${drawerInterest ?? "general"}`}
        isOpen={drawerOpen}
        initialInterest={drawerInterest}
        getUtmParams={readUtmParams}
        onClose={() => setDrawerOpen(false)}
      />
    </>
  );
}
