"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/modal";
import { Badge } from "@/components/badge";
import { createClient, updateClient, deleteClient } from "@/app/actions/clients";
import type { ClientStatus } from "@prisma/client";

const CLIENT_STATUSES: ClientStatus[] = ["ACTIVE", "COMPLETED", "ON_HOLD"];

type SerializedClient = {
  id: string;
  created_at: string;
  name: string;
  service_type: string | null;
  contract_value: number | null;
  start_date: string | null;
  status: ClientStatus;
  notes: string | null;
};

interface Props {
  clients: SerializedClient[];
  statusLabels: Record<string, string>;
  statusColors: Record<string, string>;
  formatCurrency: (v: number | null | undefined) => string;
  formatDate: (d: string | null | undefined) => string;
}

function ClientForm({
  initial,
  onSubmit,
  onCancel,
  loading,
  error,
}: {
  initial?: Partial<SerializedClient>;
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
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Name *</label>
          <input name="name" defaultValue={initial?.name ?? ""} required className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Service Type</label>
          <input name="service_type" defaultValue={initial?.service_type ?? ""} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Contract Value (EGP)</label>
          <input name="contract_value" type="number" min="0" step="any" defaultValue={initial?.contract_value ?? ""} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Start Date</label>
          <input name="start_date" type="date" defaultValue={initial?.start_date?.split("T")[0] ?? ""} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
          <select name="status" defaultValue={initial?.status ?? "ACTIVE"} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            {CLIENT_STATUSES.map((s) => (
              <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
            ))}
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

export function ClientsClient({ clients: initialClients, statusLabels, formatCurrency, formatDate }: Props) {
  const [clients, setClients] = useState(initialClients);
  const [modal, setModal] = useState<"create" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<SerializedClient | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = clients.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.service_type?.toLowerCase().includes(search.toLowerCase())
  );

  function closeModal() { setModal(null); setSelected(null); setError(null); }

  function handleCreate(data: Record<string, string>) {
    setError(null);
    startTransition(async () => {
      const res = await createClient(data as Parameters<typeof createClient>[0]);
      if (res?.error) { setError(res.error); return; }
      window.location.reload();
    });
  }

  function handleEdit(data: Record<string, string>) {
    if (!selected) return;
    setError(null);
    startTransition(async () => {
      const res = await updateClient(selected.id, data as Parameters<typeof createClient>[0]);
      if (res?.error) { setError(res.error); return; }
      window.location.reload();
    });
  }

  function handleDelete() {
    if (!selected) return;
    startTransition(async () => {
      await deleteClient(selected.id);
      setClients((prev) => prev.filter((c) => c.id !== selected.id));
      closeModal();
    });
  }

  return (
    <>
      <div className="flex gap-3 mb-4">
        <input type="search" placeholder="Search clients..." value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button onClick={() => { setSelected(null); setError(null); setModal("create"); }} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap">
          + Add Client
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Name</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Service</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Contract</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Start Date</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400 text-sm">No clients found</td></tr>
            )}
            {filtered.map((client) => (
              <tr key={client.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-900">{client.name}</td>
                <td className="px-4 py-3 text-slate-600">{client.service_type ?? "—"}</td>
                <td className="px-4 py-3 text-right font-mono text-slate-900">{formatCurrency(client.contract_value)}</td>
                <td className="px-4 py-3 text-slate-600">{formatDate(client.start_date)}</td>
                <td className="px-4 py-3"><Badge value={client.status} label={statusLabels[client.status]} /></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => { setSelected(client); setError(null); setModal("edit"); }} className="text-xs text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                    <button onClick={() => { setSelected(client); setModal("delete"); }} className="text-xs text-red-500 hover:text-red-700 font-medium">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal === "create" && (
        <Modal title="Add Client" onClose={closeModal}>
          <ClientForm onSubmit={handleCreate} onCancel={closeModal} loading={isPending} error={error} />
        </Modal>
      )}
      {modal === "edit" && selected && (
        <Modal title="Edit Client" onClose={closeModal}>
          <ClientForm initial={selected} onSubmit={handleEdit} onCancel={closeModal} loading={isPending} error={error} />
        </Modal>
      )}
      {modal === "delete" && selected && (
        <Modal title="Delete Client" onClose={closeModal}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">Delete <strong>{selected.name}</strong>? This cannot be undone.</p>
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
