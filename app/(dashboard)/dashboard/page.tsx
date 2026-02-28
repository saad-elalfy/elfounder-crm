import { prisma } from "@/lib/prisma";
import { formatCurrency, formatPercent } from "@/lib/utils";

async function getDashboardData() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalLeads,
    wonDeals,
    allDeals,
    activeClients,
    invoiceAggregates,
    overdueInvoices,
    overdueTasks,
    pipelineDeals,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.deal.count({ where: { stage: "WON" } }),
    prisma.deal.count(),
    prisma.client.count({ where: { status: "ACTIVE" } }),
    prisma.invoice.aggregate({
      _sum: { paid_amount: true, remaining: true },
    }),
    prisma.invoice.count({
      where: {
        remaining: { gt: 0 },
        due_date: { lt: today },
      },
    }),
    prisma.task.count({
      where: {
        status: { not: "DONE" },
        due_date: { lt: today },
      },
    }),
    prisma.deal.findMany({
      where: { stage: { not: "LOST" } },
      select: { deal_value: true, probability: true },
    }),
  ]);

  const winRate = allDeals > 0 ? wonDeals / allDeals : 0;

  const pipelineValue = pipelineDeals.reduce(
    (sum, d) => sum + Number(d.deal_value ?? 0),
    0
  );

  const weightedPipeline = pipelineDeals.reduce(
    (sum, d) => sum + Number(d.deal_value ?? 0) * Number(d.probability),
    0
  );

  return {
    totalLeads,
    wonDeals,
    allDeals,
    winRate,
    pipelineValue,
    weightedPipeline,
    activeClients,
    totalCollected: Number(invoiceAggregates._sum.paid_amount ?? 0),
    outstanding: Number(invoiceAggregates._sum.remaining ?? 0),
    overdueInvoices,
    overdueTasks,
  };
}

function KpiCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: "green" | "red" | "yellow" | "blue";
}) {
  const accentMap = {
    green: "border-l-4 border-l-green-500",
    red: "border-l-4 border-l-red-500",
    yellow: "border-l-4 border-l-yellow-500",
    blue: "border-l-4 border-l-blue-500",
  };

  return (
    <div
      className={`bg-white rounded-xl p-5 shadow-sm border border-slate-200 ${accent ? accentMap[accent] : ""}`}
    >
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Overview of your pipeline and business health
        </p>
      </div>

      <div className="space-y-6">
        <section>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
            Leads & Deals
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="Total Leads"
              value={data.totalLeads.toString()}
              accent="blue"
            />
            <KpiCard
              label="Won Deals"
              value={data.wonDeals.toString()}
              sub={`of ${data.allDeals} total`}
              accent="green"
            />
            <KpiCard
              label="Win Rate"
              value={formatPercent(data.winRate)}
              accent="green"
            />
            <KpiCard
              label="Active Clients"
              value={data.activeClients.toString()}
              accent="blue"
            />
          </div>
        </section>

        <section>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
            Pipeline
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <KpiCard
              label="Pipeline Value"
              value={formatCurrency(data.pipelineValue)}
              sub="Excluding Lost"
            />
            <KpiCard
              label="Weighted Pipeline"
              value={formatCurrency(data.weightedPipeline)}
              sub="Value × Probability"
              accent="yellow"
            />
          </div>
        </section>

        <section>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
            Payments
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="Total Collected"
              value={formatCurrency(data.totalCollected)}
              accent="green"
            />
            <KpiCard
              label="Outstanding"
              value={formatCurrency(data.outstanding)}
              accent="yellow"
            />
            <KpiCard
              label="Overdue Invoices"
              value={data.overdueInvoices.toString()}
              accent={data.overdueInvoices > 0 ? "red" : undefined}
            />
            <KpiCard
              label="Overdue Tasks"
              value={data.overdueTasks.toString()}
              accent={data.overdueTasks > 0 ? "red" : undefined}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
