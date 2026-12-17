import { asc, desc, eq, gte } from "drizzle-orm";
import {
  DEFAULT_LINKS,
  DEFAULT_PROFILE,
  type AnalyticsEventType,
  type AnalyticsOverview,
  type LeadRecord,
  type LeadStatus,
  type LinkActionType,
  type PublicLink,
  type PublicProfile,
} from "@/lib/data/defaults";
import { getDb, isDatabaseConfigured } from "./index";
import {
  analyticsEvents,
  leads,
  links,
  siteProfile,
  type LeadRow,
  type LinkRow,
  type SiteProfileRow,
} from "./schema";
import {
  buildAnalyticsOverview,
  demoUpdateLeadStatus,
  getDemoState,
} from "./demo-store";

function mapProfile(row: SiteProfileRow): PublicProfile {
  return {
    id: row.id,
    displayName: row.displayName,
    roleTitle: row.roleTitle,
    headline: row.headline,
    subheadline: row.subheadline,
    bio: row.bio,
    whatsappNumber: row.whatsappNumber,
    whatsappDefaultMessage: row.whatsappDefaultMessage,
    portraitUrl: row.portraitUrl,
    cityLabel: row.cityLabel,
  };
}

function mapLink(row: LinkRow): PublicLink {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    url: row.url,
    actionType: (row.actionType as LinkActionType) || "external",
    icon: row.icon,
    badge: row.badge,
    isFeatured: row.isFeatured,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
  };
}

function mapLead(row: LeadRow): LeadRecord {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    interest: row.interest,
    patientProfile: row.patientProfile,
    notes: row.notes,
    status: (row.status as LeadStatus) || "new",
    utmSource: row.utmSource,
    utmMedium: row.utmMedium,
    utmCampaign: row.utmCampaign,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getPublicPageData(): Promise<{
  profile: PublicProfile;
  links: PublicLink[];
  isDemoMode: boolean;
}> {
  if (!isDatabaseConfigured()) {
    const state = getDemoState();
    return {
      profile: state.profile,
      links: state.links
        .filter((item) => item.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      isDemoMode: true,
    };
  }

  try {
    const db = getDb();
    const [profileRow] = await db
      .select()
      .from(siteProfile)
      .where(eq(siteProfile.id, "default"))
      .limit(1);

    const activeLinks = await db
      .select()
      .from(links)
      .where(eq(links.isActive, true))
      .orderBy(asc(links.sortOrder));

    return {
      profile: profileRow ? mapProfile(profileRow) : DEFAULT_PROFILE,
      links: activeLinks.length > 0 ? activeLinks.map(mapLink) : DEFAULT_LINKS,
      isDemoMode: false,
    };
  } catch (err) {
    console.error("[repository] Falling back to defaults on getPublicPageData:", err);
    return {
      profile: DEFAULT_PROFILE,
      links: DEFAULT_LINKS,
      isDemoMode: true,
    };
  }
}

export async function getAdminProfile(): Promise<PublicProfile> {
  if (!isDatabaseConfigured()) return getDemoState().profile;

  const db = getDb();
  const [row] = await db
    .select()
    .from(siteProfile)
    .where(eq(siteProfile.id, "default"))
    .limit(1);

  return row ? mapProfile(row) : DEFAULT_PROFILE;
}

export async function updateProfile(
  input: Omit<PublicProfile, "id">
): Promise<PublicProfile> {
  if (!isDatabaseConfigured()) {
    const state = getDemoState();
    state.profile = { id: "default", ...input };
    return state.profile;
  }

  const db = getDb();
  const [updated] = await db
    .insert(siteProfile)
    .values({ id: "default", ...input, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: siteProfile.id,
      set: { ...input, updatedAt: new Date() },
    })
    .returning();

  return mapProfile(updated);
}

export async function getAllLinks(): Promise<PublicLink[]> {
  if (!isDatabaseConfigured()) {
    return [...getDemoState().links].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  const db = getDb();
  const rows = await db.select().from(links).orderBy(asc(links.sortOrder));
  return rows.map(mapLink);
}

export async function createLink(
  input: Omit<PublicLink, "id" | "sortOrder">
): Promise<PublicLink> {
  if (!isDatabaseConfigured()) {
    const state = getDemoState();
    const maxOrder = state.links.reduce((m, l) => Math.max(m, l.sortOrder), -1);
    const created: PublicLink = {
      ...input,
      id: crypto.randomUUID(),
      sortOrder: maxOrder + 1,
    };
    state.links.push(created);
    return created;
  }

  const db = getDb();
  const existing = await db.select({ sortOrder: links.sortOrder }).from(links);
  const maxOrder = existing.reduce((m, l) => Math.max(m, l.sortOrder), -1);
  const [created] = await db
    .insert(links)
    .values({ ...input, sortOrder: maxOrder + 1 })
    .returning();
  return mapLink(created);
}

export async function updateLink(
  id: string,
  patch: Partial<Omit<PublicLink, "id">>
): Promise<PublicLink | null> {
  if (!isDatabaseConfigured()) {
    const state = getDemoState();
    const target = state.links.find((item) => item.id === id);
    if (!target) return null;
    Object.assign(target, patch);
    return target;
  }

  const db = getDb();
  const [updated] = await db
    .update(links)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(links.id, id))
    .returning();
  return updated ? mapLink(updated) : null;
}

export async function deleteLink(id: string): Promise<boolean> {
  if (!isDatabaseConfigured()) {
    const state = getDemoState();
    const before = state.links.length;
    state.links = state.links.filter((item) => item.id !== id);
    return state.links.length < before;
  }

  const db = getDb();
  const deleted = await db.delete(links).where(eq(links.id, id)).returning();
  return deleted.length > 0;
}

export async function reorderLinks(orderedIds: string[]): Promise<PublicLink[]> {
  if (!isDatabaseConfigured()) {
    const state = getDemoState();
    orderedIds.forEach((id, idx) => {
      const target = state.links.find((item) => item.id === id);
      if (target) target.sortOrder = idx;
    });
    return [...state.links].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  const db = getDb();
  for (let i = 0; i < orderedIds.length; i++) {
    await db
      .update(links)
      .set({ sortOrder: i, updatedAt: new Date() })
      .where(eq(links.id, orderedIds[i]));
  }
  return getAllLinks();
}

export async function recordAnalyticsEvent(input: {
  eventType: AnalyticsEventType;
  linkId?: string | null;
  linkSlug?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  referrer?: string | null;
  deviceType: string;
  sessionHash?: string | null;
}): Promise<void> {
  if (!isDatabaseConfigured()) {
    getDemoState().events.push({
      eventType: input.eventType,
      linkId: input.linkId ?? null,
      linkSlug: input.linkSlug ?? null,
      utmSource: input.utmSource ?? null,
      deviceType: input.deviceType,
      createdAt: new Date(),
    });
    return;
  }

  try {
    const db = getDb();
    await db.insert(analyticsEvents).values({
      eventType: input.eventType,
      linkId: input.linkId ?? null,
      linkSlug: input.linkSlug ?? null,
      utmSource: input.utmSource ?? null,
      utmMedium: input.utmMedium ?? null,
      utmCampaign: input.utmCampaign ?? null,
      referrer: input.referrer ?? null,
      deviceType: input.deviceType,
      sessionHash: input.sessionHash ?? null,
    });
  } catch (err) {
    console.error("[repository] Failed to record analytics event:", err);
  }
}

export async function getAnalyticsOverview(): Promise<AnalyticsOverview> {
  if (!isDatabaseConfigured()) {
    const state = getDemoState();
    return buildAnalyticsOverview(state.links, state.events, state.leads.length);
  }

  const db = getDb();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);

  const [allLinks, recentEvents, allLeads] = await Promise.all([
    db.select({ slug: links.slug, title: links.title }).from(links),
    db
      .select({
        eventType: analyticsEvents.eventType,
        linkSlug: analyticsEvents.linkSlug,
        utmSource: analyticsEvents.utmSource,
        createdAt: analyticsEvents.createdAt,
      })
      .from(analyticsEvents)
      .where(gte(analyticsEvents.createdAt, cutoff)),
    db.select({ id: leads.id }).from(leads),
  ]);

  return buildAnalyticsOverview(allLinks, recentEvents, allLeads.length);
}

export async function createLead(input: {
  name: string;
  phone: string;
  interest: string;
  patientProfile: string;
  notes?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
}): Promise<LeadRecord> {
  if (!isDatabaseConfigured()) {
    const nowIso = new Date().toISOString();
    const record: LeadRecord = {
      id: crypto.randomUUID(),
      name: input.name,
      phone: input.phone,
      interest: input.interest,
      patientProfile: input.patientProfile,
      notes: input.notes ?? null,
      status: "new",
      utmSource: input.utmSource ?? null,
      utmMedium: input.utmMedium ?? null,
      utmCampaign: input.utmCampaign ?? null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    getDemoState().leads.unshift(record);
    return record;
  }

  const db = getDb();
  const [created] = await db
    .insert(leads)
    .values({
      name: input.name,
      phone: input.phone,
      interest: input.interest,
      patientProfile: input.patientProfile,
      notes: input.notes ?? null,
      utmSource: input.utmSource ?? null,
      utmMedium: input.utmMedium ?? null,
      utmCampaign: input.utmCampaign ?? null,
    })
    .returning();
  return mapLead(created);
}

export async function getLeads(): Promise<LeadRecord[]> {
  if (!isDatabaseConfigured()) {
    return [...getDemoState().leads];
  }
  const db = getDb();
  const rows = await db.select().from(leads).orderBy(desc(leads.createdAt));
  return rows.map(mapLead);
}

export async function updateLeadStatus(
  id: string,
  status: LeadStatus
): Promise<LeadRecord | null> {
  if (!isDatabaseConfigured()) {
    return demoUpdateLeadStatus(id, status);
  }
  const db = getDb();
  const [updated] = await db
    .update(leads)
    .set({ status, updatedAt: new Date() })
    .where(eq(leads.id, id))
    .returning();
  return updated ? mapLead(updated) : null;
}
