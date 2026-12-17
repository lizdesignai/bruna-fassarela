import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import { getLeads } from "@/lib/db/repository";

function escapeCsvCell(value: string | null | undefined): string {
  const raw = value ?? "";
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const items = await getLeads();
  const format = req.nextUrl.searchParams.get("format");

  if (format === "csv") {
    const headers = [
      "ID",
      "Nome",
      "WhatsApp",
      "Interesse",
      "Perfil",
      "Observacoes",
      "Status",
      "UTM Source",
      "Data",
    ];
    const rows = items.map((lead) =>
      [
        lead.id,
        lead.name,
        lead.phone,
        lead.interest,
        lead.patientProfile,
        lead.notes,
        lead.status,
        lead.utmSource,
        lead.createdAt,
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="leads-bruna-fassarela.csv"',
      },
    });
  }

  return NextResponse.json({ leads: items });
}
