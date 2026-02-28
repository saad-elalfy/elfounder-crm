"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/modal";
import { Badge } from "@/components/badge";
import { createInvoice, updateInvoice, deleteInvoice } from "@/app/actions/invoices";
import type { PaymentMethod } from "@prisma/client";

const PAYMENT_METHODS: PaymentMethod[] = ["CASH", "BANK_TRANSFER", "CARD", "INSTAPAY", "OTHER"];

type SerializedInvoice = {
  id: string;
  created_at: string;
  client_id: string | null;
  client_name: string;
  total_amount: number;
  paid_amount: number;
  remaining: number;
  due_date: string | null;
  payment_method: PaymentMethod | null;
  notes: string | null;
  paymentStatus: "PAID" | "OVERDUE" | "PARTIAL";
};

interface Props {
  invoices: SerializedInvoice[];
  clients: { id: string; name: string }[];
  methodLabels: Record<string, string>;
  statusColors: Record<string, string>;
  formatCurrency: (v: number | null | undefined) => string;
  formatDate: (d: string | null | undefined) => string;
}

function InvoiceForm({
  initial,
  clients,
  onSubmit,
  onCancel,
  loading,
  error,
}: {
  initial?: Partial<SerializedInvoice>;
  clients: { id: string; name: string }[];
  onSubmit: (data: Record<string, string>) => void;
  onCancel: () => void;
  loading: boolean;
  error: string | null;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const data: Record<string, string> = {};
        fd.forEach((v, k) => { data[k] = v as string; });
        onSubmit(data);
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Client (optional link)</label>
          <select name="client_id" defaultValue={initial?.client_id ?? ""} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">None</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Client Name *</label>
          <input name="client_name" defaultValue={initial?.client_name ?? ""} required className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Total Amount *</label>
          <input name="total_amount" type="number" min="0" step="any" defaultValue={initial?.total_amount ?? ""} required className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Paid Amount</label>
          <input name="paid_amount" type="number" min="0" step="any" defaultValue={initial?.paid_amount ?? 0} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Due Date</label>
          <input name="due_date" type="date" defaultValue={initial?.due_date?.split("T")[0] ?? ""} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Payment Method</label>
          <select name="payment_method" defaultValue={initial?.payment_method ?? ""} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">None</option>
            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m.replace(/_/g, " ")}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
          <textarea name="notes" defaultValue={initial?.notes ?? ""} rows={3} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {loading ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onCancel} className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Cancel</button>
      </div>
    </form>
  );
}

export function PaymentsClient({ invoices: initialInvoices, clients, methodLabels, formatCurrency, formatDate }: Props) {
  const [invoices, setInvoices] = useState(initialInvoices);
  const [modal, setModal] = useState<"create" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<SerializedInvoice | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = invoices.filter(
    (i) => filterStatus === "ALL" || i.paymentStatus === filterStatus
  );

  function closeModal() { setModal(null); setSelected(null); setError(null); }

  function handleCreate(data: Record<string, string>) {
    setError(null);
    startTransition(async () => {
      const res = await createInvoice(data as Parameters<typeof createInvoice>[0]);
      if (res?.error) { setError(res.error); return; }
      window.location.reload();
    });
  }

  function handleEdit(data: Record<string, string>) {
    if (!selected) return;
    setError(null);
    startTransition(async () => {
      const res = await updateInvoice(selected.id, data as Parameters<typeof createInvoice>[0]);
      if (res?.error) { setError(res.error); return; }
      window.location.reload();
    });
  }

  function handleDelete() {
    if (!selected) return;
    startTransition(async () => {
      await deleteInvoice(selected.id);
      setInvoices((prev) => prev.filter((i) => i.id !== selected.id));
      closeModal();
    });
  }

  return (
    <>
      <div className="flex gap-3 mb-4">
        <div className="flex gap-1 bg-white border border-slate-200 rounded-lg p-1">
          {["ALL", "PAID", "PARTIAL", "OVERDUE"].map((s) => (
            <button key={s} onClick={() => setFilterStatus(s)} className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${filterStatus === s ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-900"}`}>
              {s === "ALL" ? "All" : s}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <button onClick={() => { setSelected(null); setError(null); setModal("create"); }} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap">
          + Add Invoice
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Client</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Total</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Paid</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Remaining</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Due</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Method</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400 text-sm">No invoices found</td></tr>
            )}
            {filtered.map((inv) => (
              <tr key={inv.id} className={`border-b border-slate-50 hover:bg-slate-50/60 transition-colors ${inv.paymentStatus === "OVERDUE" ? "bg-red-50/30" : ""}`}>
                <td className="px-4 py-3 font-medium text-slate-900">{inv.client_name}</td>
                <td className="px-4 py-3 text-right font-mono text-slate-900">{formatCurrency(inv.total_amount)}</td>
                <td className="px-4 py-3 text-right font-mono text-green-700">{formatCurrency(inv.paid_amount)}</td>
                <td className="px-4 py-3 text-right font-mono text-slate-700">{formatCurrency(inv.remaining)}</td>
                <td className="px-4 py-3"><Badge value={inv.paymentStatus} /></td>
                <td className={`px-4 py-3 text-sm ${inv.paymentStatus === "OVERDUE" ? "text-red-600 font-medium" : "text-slate-600"}`}>{formatDate(inv.due_date)}</td>
                <td className="px-4 py-3 text-slate-600 text-xs">{inv.payment_method ? methodLabels[inv.payment_method] : "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => { setSelected(inv); setError(null); setModal("edit"); }} className="text-xs text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                    <button onClick={() => { setSelected(inv); setModal("delete"); }} className="text-xs text-red-500 hover:text-red-700 font-medium">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal === "create" && (
        <Modal title="Add Invoice" onClose={closeModal}>
          <InvoiceForm clients={clients} onSubmit={handleCreate} onCancel={closeModal} loading={isPending} error={error} />
        </Modal>
      )}
      {modal === "edit" && selected && (
        <Modal title="Edit Invoice" onClose={closeModal}>
          <InvoiceForm initial={selected} clients={clients} onSubmit={handleEdit} onCancel={closeModal} loading={isPending} error={error} />
        </Modal>
      )}
      {modal === "delete" && selected && (
        <Modal title="Delete Invoice" onClose={closeModal}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">Delete invoice for <strong>{selected.client_name}</strong>? This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={handleDelete} disabled={isPending} className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50 transition-colors">
                {isPending ? "Deleting..." : "Delete"}
              </button>
              <button onClick={closeModal} className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
