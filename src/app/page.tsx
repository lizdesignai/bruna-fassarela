import { Suspense } from "react";
import { connection } from "next/server";
import { getPublicPageData } from "@/lib/db/repository";
import { LinkpageClient } from "@/components/linkpage/LinkpageClient";

async function LinkpageDataLoader() {
  await connection();
  const { profile, links } = await getPublicPageData();
  return <LinkpageClient profile={profile} links={links} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-espresso text-sand/70">
          <span className="text-xs font-light tracking-[0.24em] uppercase">
            Dra. Bruna Fassarela
          </span>
        </div>
      }
    >
      <LinkpageDataLoader />
    </Suspense>
  );
}
