import { prisma } from "@/lib/prisma";
import {
  LEAD_STATUS_LABELS,
  STATUS_COLORS,
  formatDate,
} from "@/lib/utils";
import { LeadsClient } from "./leads-client";

export default async function LeadsPage() {
  const leads = await prisma.lead.findMany({
    orderBy: { created_at: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
          <p className="text-slate-500 text-sm mt-1">{leads.length} total</p>
        </div>
      </div>
      <LeadsClient
        leads={leads.map((l) => ({
          ...l,
          created_at: l.created_at.toISOString(),
          follow_up_date: l.follow_up_date?.toISOString() ?? null,
        }))}
        statusLabels={LEAD_STATUS_LABELS}
        statusColors={STATUS_COLORS}
        formatDate={formatDate}
      />
    </div>
  );
}
