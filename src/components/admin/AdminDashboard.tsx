"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Database, ExternalLink, LogOut, RefreshCw } from "lucide-react";
import type {
  AnalyticsOverview,
  LeadRecord,
  PublicLink,
  PublicProfile,
} from "@/lib/data/defaults";
import { BrandSymbolSvg } from "@/components/brand/BrandSymbolSvg";
import { AnalyticsTab } from "./AnalyticsTab";
import { LinksProfileTab } from "./LinksProfileTab";
import { LeadsTab } from "./LeadsTab";

interface AdminDashboardProps {
  isDemoMode: boolean;
  initialOverview: AnalyticsOverview;
  initialLinks: PublicLink[];
  initialProfile: PublicProfile;
  initialLeads: LeadRecord[];
}

type AdminTab = "analytics" | "links" | "leads";

const HEADER_BTN_CLASS =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-tl-[10px] rounded-tr-[2px] rounded-br-[10px] rounded-bl-[2px] border border-sand/25 px-3.5 py-2 text-xs font-light tracking-[0.06em] text-sand/85 transition-colors hover:border-sand/60 hover:bg-sand/10 hover:text-sand";

export function AdminDashboard({
  isDemoMode,
  initialOverview,
  initialLinks,
  initialProfile,
  initialLeads,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [overview, setOverview] = useState<AnalyticsOverview>(initialOverview);
  const [links, setLinks] = useState<PublicLink[]>(initialLinks);
  const [profile, setProfile] = useState<PublicProfile>(initialProfile);
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const [ovRes, linksRes, leadsRes] = await Promise.all([
        fetch("/api/admin/overview"),
        fetch("/api/admin/links"),
        fetch("/api/admin/leads"),
      ]);
      if (ovRes.ok) {
        const ovData = (await ovRes.json()) as { overview: AnalyticsOverview };
        setOverview(ovData.overview);
      }
      if (linksRes.ok) {
        const linksData = (await linksRes.json()) as { links: PublicLink[] };
        setLinks(linksData.links);
      }
      if (leadsRes.ok) {
        const leadsData = (await leadsRes.json()) as { leads: LeadRecord[] };
        setLeads(leadsData.leads);
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-dvh bg-espresso text-sand">
      <header className="border-b border-sand/15 bg-espresso-deep/70">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <BrandSymbolSvg className="h-7 w-7 text-sand" />
            <div>
              <p className="text-[10px] font-light tracking-[0.22em] text-sand/65 uppercase">
                Painel Administrativo
              </p>
              <h1 className="font-display text-xl text-sand">
                {profile.displayName}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className={HEADER_BTN_CLASS}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                strokeWidth={1.4}
              />
              <span>Atualizar</span>
            </button>
            <Link href="/" target="_blank" className={HEADER_BTN_CLASS}>
              <span>Ver Linkpage</span>
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.4} />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className={HEADER_BTN_CLASS}
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.4} />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-5 py-8 sm:px-8">
        {isDemoMode ? (
          <div className="mb-6 flex items-start gap-3 rounded-tl-[16px] rounded-tr-[2px] rounded-br-[16px] rounded-bl-[2px] border border-sand/20 bg-cocoa/35 px-4 py-3.5 text-xs leading-relaxed text-sand/90">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-sand" strokeWidth={1.5} />
            <div>
              <strong className="font-normal text-sand">
                Modo Demonstração Resiliente ativo:
              </strong>{" "}
              para persistir dados no Neon PostgreSQL, adicione sua{" "}
              <code className="rounded bg-espresso-deep px-1.5 py-0.5">DATABASE_URL</code>{" "}
              no <code className="rounded bg-espresso-deep px-1.5 py-0.5">.env.local</code>{" "}
              e execute{" "}
              <code className="rounded bg-espresso-deep px-1.5 py-0.5">
                npm run db:push
              </code>{" "}
              e{" "}
              <code className="rounded bg-espresso-deep px-1.5 py-0.5">
                npm run db:seed
              </code>
              .
            </div>
          </div>
        ) : null}

        {/* Architectural Hairline Tab Bar */}
        <div
          role="tablist"
          aria-label="Seções administrativas"
          className="mb-8 flex flex-wrap gap-6 border-b border-sand/15"
        >
          {(
            [
              ["analytics", "Visão Geral & Analytics"],
              ["links", "Links & Perfil"],
              ["leads", `Pré-Atendimentos (${leads.length})`],
            ] as const
          ).map(([id, label]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative cursor-pointer pb-3 text-xs tracking-[0.12em] uppercase transition-colors sm:text-[13px] ${
                  active ? "text-sand font-normal" : "text-sand/60 hover:text-sand/90 font-light"
                }`}
              >
                {label}
                {active ? (
                  <span className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-sand" />
                ) : null}
              </button>
            );
          })}
        </div>

        {activeTab === "analytics" ? <AnalyticsTab overview={overview} /> : null}

        {activeTab === "links" ? (
          <LinksProfileTab
            links={links}
            profile={profile}
            onLinksChanged={setLinks}
            onProfileChanged={setProfile}
          />
        ) : null}

        {activeTab === "leads" ? (
          <LeadsTab
            leads={leads}
            whatsappNumber={profile.whatsappNumber}
            onStatusChanged={(updated) =>
              setLeads((prev) =>
                prev.map((item) => (item.id === updated.id ? updated : item))
              )
            }
          />
        ) : null}
      </main>
    </div>
  );
}
