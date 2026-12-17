import {
  pgTable,
  text,
  boolean,
  integer,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const siteProfile = pgTable("site_profile", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  roleTitle: text("role_title").notNull(),
  headline: text("headline").notNull(),
  subheadline: text("subheadline").notNull(),
  bio: text("bio").notNull(),
  whatsappNumber: text("whatsapp_number").notNull(),
  whatsappDefaultMessage: text("whatsapp_default_message").notNull(),
  portraitUrl: text("portrait_url").notNull(),
  cityLabel: text("city_label").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const links = pgTable("links", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  url: text("url").notNull(),
  actionType: text("action_type").notNull().default("external"),
  icon: text("icon").notNull().default("arrow-up-right"),
  badge: text("badge"),
  isFeatured: boolean("is_featured").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const analyticsEvents = pgTable("analytics_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventType: text("event_type").notNull(),
  linkId: uuid("link_id").references(() => links.id, { onDelete: "set null" }),
  linkSlug: text("link_slug"),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  referrer: text("referrer"),
  deviceType: text("device_type").notNull().default("mobile"),
  sessionHash: text("session_hash"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const leads = pgTable("leads", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  interest: text("interest").notNull(),
  patientProfile: text("patient_profile").notNull().default("adulto"),
  notes: text("notes"),
  status: text("status").notNull().default("new"),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type SiteProfileRow = typeof siteProfile.$inferSelect;
export type LinkRow = typeof links.$inferSelect;
export type AnalyticsEventRow = typeof analyticsEvents.$inferSelect;
export type LeadRow = typeof leads.$inferSelect;
