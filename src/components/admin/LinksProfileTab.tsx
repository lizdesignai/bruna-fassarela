"use client";

import type { PublicLink, PublicProfile } from "@/lib/data/defaults";
import { LinksManagerCard } from "./LinksManagerCard";
import { ProfileEditorCard } from "./ProfileEditorCard";

interface LinksProfileTabProps {
  links: PublicLink[];
  profile: PublicProfile;
  onLinksChanged: (links: PublicLink[]) => void;
  onProfileChanged: (profile: PublicProfile) => void;
}

export function LinksProfileTab({
  links,
  profile,
  onLinksChanged,
  onProfileChanged,
}: LinksProfileTabProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
      <LinksManagerCard links={links} onLinksChanged={onLinksChanged} />
      <ProfileEditorCard
        profile={profile}
        onProfileChanged={onProfileChanged}
      />
    </div>
  );
}
