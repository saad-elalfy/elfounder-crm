import { prisma } from "@/lib/prisma";
import {
  PAYMENT_METHOD_LABELS,
  STATUS_COLORS,
  formatCurrency,
  formatDate,
  computePaymentStatus,
} from "@/lib/utils";
import { PaymentsClient } from "./payments-client";

export default async function PaymentsPage() {
  const [invoices, clients] = await Promise.all([
    prisma.invoice.findMany({ orderBy: { created_at: "desc" } }),
    prisma.client.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  const totalCollected = invoices.reduce((s, i) => s + Number(i.paid_amount), 0);
  const totalOutstanding = invoices.reduce((s, i) => s + Number(i.remaining), 0);
  const overdueCount = invoices.filter(
    (i) => Number(i.remaining) > 0 && i.due_date && i.due_date < new Date()
  ).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
        <p className="text-slate-500 text-sm mt-1">{invoices.length} invoices</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm border-l-4 border-l-green-500">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Collected</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(totalCollected)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm border-l-4 border-l-yellow-500">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Outstanding</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(totalOutstanding)}</p>
        </div>
        <div className={`bg-white rounded-xl border border-slate-200 p-4 shadow-sm ${overdueCount > 0 ? "border-l-4 border-l-red-500" : ""}`}>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Overdue</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{overdueCount}</p>
        </div>
      </div>

      <PaymentsClient
        invoices={invoices.map((i) => ({
          ...i,
          total_amount: Number(i.total_amount),
          paid_amount: Number(i.paid_amount),
          remaining: Number(i.remaining),
          created_at: i.created_at.toISOString(),
          due_date: i.due_date?.toISOString() ?? null,
          paymentStatus: computePaymentStatus(Number(i.remaining), i.due_date),
        }))}
        clients={clients}
        methodLabels={PAYMENT_METHOD_LABELS}
        statusColors={STATUS_COLORS}
        formatCurrency={formatCurrency}
        formatDate={formatDate}
      />
    </div>
  );
}
