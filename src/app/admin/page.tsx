import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import {
  getAdminProfile,
  getAllLinks,
  getAnalyticsOverview,
  getLeads,
} from "@/lib/db/repository";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

async function AdminLoader() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [overview, links, profile, leads] = await Promise.all([
    getAnalyticsOverview(),
    getAllLinks(),
    getAdminProfile(),
    getLeads(),
  ]);

  return (
    <AdminDashboard
      isDemoMode={!isDatabaseConfigured()}
      initialOverview={overview}
      initialLinks={links}
      initialProfile={profile}
      initialLeads={leads}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-espresso text-sand/75">
          <span className="text-xs font-light tracking-[0.2em] uppercase">
            Carregando painel...
          </span>
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
