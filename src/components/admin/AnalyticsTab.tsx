"use client";

import { BarChart3, Eye, MousePointerClick, TrendingUp, Users } from "lucide-react";
import type { AnalyticsOverview } from "@/lib/data/defaults";

export function AnalyticsTab({ overview }: { overview: AnalyticsOverview }) {
  const maxLinkClicks = Math.max(
    1,
    ...overview.clicksByLink.map((item) => item.clicks)
  );
  const maxDayActivity = Math.max(
    1,
    ...overview.dailySeries.map((day) => day.views + day.clicks)
  );

  const kpis = [
    { label: "Visitas (30d)", value: overview.totalViews, icon: Eye },
    { label: "Cliques em Links", value: overview.totalClicks, icon: MousePointerClick },
    { label: "Pré-Atendimentos", value: overview.totalLeads, icon: Users },
    {
      label: "Conversão",
      value: `${overview.conversionRate}%`,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-[20px] border border-bronze/25 bg-sand-soft p-5 text-espresso"
            >
              <div className="flex items-center justify-between text-cocoa/75">
                <span className="text-[11px] font-normal tracking-[0.12em] uppercase">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4" strokeWidth={1.4} />
              </div>
              <p className="font-display mt-3 text-3xl font-normal text-espresso">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Clicks per link */}
        <div className="rounded-[22px] border border-bronze/25 bg-sand-soft p-6 text-espresso">
          <div className="flex items-center gap-2 text-cocoa">
            <BarChart3 className="h-4 w-4" strokeWidth={1.4} />
            <h2 className="text-xs font-normal tracking-[0.18em] uppercase">
              Cliques por Link
            </h2>
          </div>

          <div className="mt-5 space-y-4">
            {overview.clicksByLink.length === 0 ? (
              <p className="text-sm font-light text-cocoa/75">
                Nenhum link cadastrado ainda.
              </p>
            ) : (
              overview.clicksByLink.map((item) => {
                const widthPct = Math.round((item.clicks / maxLinkClicks) * 100);
                return (
                  <div key={item.slug}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="truncate pr-3 font-normal text-espresso">
                        {item.title}
                      </span>
                      <span className="shrink-0 text-xs font-normal text-cocoa">
                        {item.clicks} cliques
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand">
                      <div
                        className="h-full rounded-full bg-cocoa transition-all"
                        style={{ width: `${Math.max(4, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Traffic sources & 14-day trend */}
        <div className="space-y-6">
          <div className="rounded-[22px] border border-bronze/25 bg-sand-soft p-6 text-espresso">
            <h2 className="text-xs font-normal tracking-[0.18em] text-cocoa uppercase">
              Origens de Acesso (UTMs)
            </h2>
            <div className="mt-4 space-y-2.5">
              {overview.topSources.length === 0 ? (
                <p className="text-sm font-light text-cocoa/75">
                  Os acessos via Instagram Bio e UTMs aparecerão aqui.
                </p>
              ) : (
                overview.topSources.map((src) => (
                  <div
                    key={src.source}
                    className="flex items-center justify-between rounded-xl border border-bronze/15 bg-sand/50 px-3.5 py-2 text-sm"
                  >
                    <span className="font-normal text-espresso">{src.source}</span>
                    <span className="text-xs text-cocoa">{src.count} visitas</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-[22px] border border-bronze/25 bg-sand-soft p-6 text-espresso">
            <h2 className="text-xs font-normal tracking-[0.18em] text-cocoa uppercase">
              Atividade dos Últimos 14 Dias
            </h2>
            <div className="mt-5 flex h-28 items-end gap-1.5">
              {overview.dailySeries.map((day) => {
                const total = day.views + day.clicks;
                const heightPct = Math.round((total / maxDayActivity) * 100);
                return (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.views} visitas · ${day.clicks} cliques · ${day.leads} leads`}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <div className="flex h-20 w-full items-end">
                      <div
                        className="w-full rounded-t-md bg-cocoa/80 transition-all hover:bg-espresso"
                        style={{ height: `${Math.max(8, heightPct)}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-cocoa/70">
                      {day.date.slice(8)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
