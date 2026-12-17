import {
  DEFAULT_LINKS,
  DEFAULT_PROFILE,
  type AnalyticsEventType,
  type AnalyticsOverview,
  type LeadRecord,
  type LeadStatus,
  type PublicLink,
  type PublicProfile,
} from "@/lib/data/defaults";

interface DemoEvent {
  eventType: AnalyticsEventType;
  linkId: string | null;
  linkSlug: string | null;
  utmSource: string | null;
  deviceType: string;
  createdAt: Date;
}

interface DemoState {
  profile: PublicProfile;
  links: PublicLink[];
  events: DemoEvent[];
  leads: LeadRecord[];
}

const globalForDemo = globalThis as unknown as {
  __bfDemoState?: DemoState;
};

function createInitialState(): DemoState {
  return {
    profile: { ...DEFAULT_PROFILE },
    links: DEFAULT_LINKS.map((item) => ({ ...item })),
    events: [],
    leads: [],
  };
}

export function getDemoState(): DemoState {
  if (!globalForDemo.__bfDemoState) {
    globalForDemo.__bfDemoState = createInitialState();
  }
  return globalForDemo.__bfDemoState;
}

export function buildAnalyticsOverview(
  links: Array<{ slug: string; title: string }>,
  events: Array<{
    eventType: string;
    linkSlug: string | null;
    utmSource: string | null;
    createdAt: Date;
  }>,
  totalLeadsCount: number
): AnalyticsOverview {
  let totalViews = 0;
  let totalClicks = 0;
  let totalDrawerOpens = 0;

  const clickMap = new Map<string, number>();
  const sourceMap = new Map<string, number>();
  const dayMap = new Map<string, { views: number; clicks: number; leads: number }>();

  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayMap.set(key, { views: 0, clicks: 0, leads: 0 });
  }

  for (const ev of events) {
    const dayKey = ev.createdAt.toISOString().slice(0, 10);
    const dayBucket = dayMap.get(dayKey);

    if (ev.eventType === "page_view") {
      totalViews += 1;
      if (dayBucket) dayBucket.views += 1;
      const src = ev.utmSource?.trim() || "Direto / Bio";
      sourceMap.set(src, (sourceMap.get(src) ?? 0) + 1);
    } else if (ev.eventType === "link_click") {
      totalClicks += 1;
      if (dayBucket) dayBucket.clicks += 1;
      if (ev.linkSlug) {
        clickMap.set(ev.linkSlug, (clickMap.get(ev.linkSlug) ?? 0) + 1);
      }
    } else if (ev.eventType === "drawer_open") {
      totalDrawerOpens += 1;
    } else if (ev.eventType === "lead_submit") {
      if (dayBucket) dayBucket.leads += 1;
    }
  }

  const clicksByLink = links
    .map((l) => ({
      slug: l.slug,
      title: l.title,
      clicks: clickMap.get(l.slug) ?? 0,
    }))
    .sort((a, b) => b.clicks - a.clicks);

  const topSources = Array.from(sourceMap.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const dailySeries = Array.from(dayMap.entries()).map(([date, counts]) => ({
    date,
    ...counts,
  }));

  const conversionRate =
    totalViews > 0 ? Number(((totalLeadsCount / totalViews) * 100).toFixed(1)) : 0;

  return {
    totalViews,
    totalClicks,
    totalDrawerOpens,
    totalLeads: totalLeadsCount,
    conversionRate,
    clicksByLink,
    topSources,
    dailySeries,
  };
}

export function demoUpdateLeadStatus(id: string, status: LeadStatus): LeadRecord | null {
  const state = getDemoState();
  const target = state.leads.find((lead) => lead.id === id);
  if (!target) return null;
  target.status = status;
  target.updatedAt = new Date().toISOString();
  return target;
}
