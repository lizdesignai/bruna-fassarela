try {
  process.loadEnvFile(".env.local");
} catch {
  // Ignore when .env.local is absent
}

import { DEFAULT_LINKS, DEFAULT_PROFILE } from "../data/defaults";
import { getDb, isDatabaseConfigured } from "./index";
import { links, siteProfile } from "./schema";

async function seed() {
  if (!isDatabaseConfigured()) {
    console.error("DATABASE_URL is missing. Set it in .env.local before running db:seed.");
    process.exit(1);
  }

  const db = getDb();

  await db
    .insert(siteProfile)
    .values({
      id: DEFAULT_PROFILE.id,
      displayName: DEFAULT_PROFILE.displayName,
      roleTitle: DEFAULT_PROFILE.roleTitle,
      headline: DEFAULT_PROFILE.headline,
      subheadline: DEFAULT_PROFILE.subheadline,
      bio: DEFAULT_PROFILE.bio,
      whatsappNumber: DEFAULT_PROFILE.whatsappNumber,
      whatsappDefaultMessage: DEFAULT_PROFILE.whatsappDefaultMessage,
      portraitUrl: DEFAULT_PROFILE.portraitUrl,
      cityLabel: DEFAULT_PROFILE.cityLabel,
    })
    .onConflictDoNothing({ target: siteProfile.id });

  for (const link of DEFAULT_LINKS) {
    await db
      .insert(links)
      .values({
        slug: link.slug,
        title: link.title,
        subtitle: link.subtitle,
        url: link.url,
        actionType: link.actionType,
        icon: link.icon,
        badge: link.badge,
        isFeatured: link.isFeatured,
        isActive: link.isActive,
        sortOrder: link.sortOrder,
      })
      .onConflictDoNothing({ target: links.slug });
  }

  console.log("Seed completed successfully for Dra. Bruna Fassarela.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
