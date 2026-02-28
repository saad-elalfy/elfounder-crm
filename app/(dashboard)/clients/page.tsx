import { prisma } from "@/lib/prisma";
import {
  CLIENT_STATUS_LABELS,
  STATUS_COLORS,
  formatCurrency,
  formatDate,
} from "@/lib/utils";
import { ClientsClient } from "./clients-client";

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    orderBy: { created_at: "desc" },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Clients</h1>
        <p className="text-slate-500 text-sm mt-1">{clients.length} total</p>
      </div>
      <ClientsClient
        clients={clients.map((c) => ({
          ...c,
          contract_value: c.contract_value ? Number(c.contract_value) : null,
          created_at: c.created_at.toISOString(),
          start_date: c.start_date?.toISOString() ?? null,
        }))}
        statusLabels={CLIENT_STATUS_LABELS}
        statusColors={STATUS_COLORS}
        formatCurrency={formatCurrency}
        formatDate={formatDate}
      />
    </div>
  );
}
