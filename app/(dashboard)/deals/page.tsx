import { prisma } from "@/lib/prisma";
import {
  DEAL_STAGE_LABELS,
  STATUS_COLORS,
  formatCurrency,
  formatDate,
  formatPercent,
} from "@/lib/utils";
import { DealsClient } from "./deals-client";

export default async function DealsPage() {
  const deals = await prisma.deal.findMany({
    orderBy: { created_at: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Deals</h1>
          <p className="text-slate-500 text-sm mt-1">{deals.length} total</p>
        </div>
      </div>
      <DealsClient
        deals={deals.map((d) => ({
          ...d,
          deal_value: d.deal_value ? Number(d.deal_value) : null,
          probability: Number(d.probability),
          created_at: d.created_at.toISOString(),
          expected_close: d.expected_close?.toISOString() ?? null,
        }))}
        stageLabels={DEAL_STAGE_LABELS}
        statusColors={STATUS_COLORS}
        formatCurrency={formatCurrency}
        formatDate={formatDate}
        formatPercent={formatPercent}
      />
    </div>
  );
}
