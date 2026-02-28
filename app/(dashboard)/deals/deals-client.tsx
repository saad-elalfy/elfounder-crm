"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/modal";
import { Badge } from "@/components/badge";
import { createDeal, updateDeal, deleteDeal } from "@/app/actions/deals";
import type { DealStage } from "@prisma/client";

const DEAL_STAGES: DealStage[] = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL_SENT",
  "NEGOTIATION",
  "WON",
  "LOST",
  "ON_HOLD",
];

type SerializedDeal = {
  id: string;
  created_at: string;
  lead_id: string | null;
  client_name: string;
  service_type: string | null;
  stage: DealStage;
  deal_value: number | null;
  probability: number;
  expected_close: string | null;
  notes: string | null;
};

interface Props {
  deals: SerializedDeal[];
  stageLabels: Record<string, string>;
  statusColors: Record<string, string>;
  formatCurrency: (v: number | null | undefined) => string;
  formatDate: (d: string | null | undefined) => string;
  formatPercent: (v: number) => string;
}

function DealForm({
  initial,
  onSubmit,
  onCancel,
  loading,
  error,
}: {
  initial?: Partial<SerializedDeal>;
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
        fd.forEach((v, k) => {
          data[k] = v as string;
        });
        onSubmit(data);
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Client Name *
          </label>
          <input
            name="client_name"
            defaultValue={initial?.client_name ?? ""}
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Service Type
          </label>
          <input
            name="service_type"
            defaultValue={initial?.service_type ?? ""}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Stage
          </label>
          <select
            name="stage"
            defaultValue={initial?.stage ?? "NEW"}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {DEAL_STAGES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Deal Value (EGP)
          </label>
          <input
            name="deal_value"
            type="number"
            min="0"
            step="any"
            defaultValue={initial?.deal_value ?? ""}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Expected Close
          </label>
          <input
            name="expected_close"
            type="date"
            defaultValue={initial?.expected_close?.split("T")[0] ?? ""}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Notes
          </label>
          <textarea
            name="notes"
            defaultValue={initial?.notes ?? ""}
            rows={3}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
      </div>
      <p className="text-xs text-slate-400">
        Probability is auto-calculated from stage.
      </p>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export function DealsClient({
  deals: initialDeals,
  stageLabels,
  formatCurrency,
  formatDate,
  formatPercent,
}: Props) {
  const [deals, setDeals] = useState(initialDeals);
  const [modal, setModal] = useState<"create" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<SerializedDeal | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = deals.filter(
    (d) =>
      d.client_name.toLowerCase().includes(search.toLowerCase()) ||
      d.service_type?.toLowerCase().includes(search.toLowerCase())
  );

  function closeModal() {
    setModal(null);
    setSelected(null);
    setError(null);
  }

  function handleCreate(data: Record<string, string>) {
    setError(null);
    startTransition(async () => {
      const res = await createDeal(data as Parameters<typeof createDeal>[0]);
      if (res?.error) { setError(res.error); return; }
      window.location.reload();
    });
  }

  function handleEdit(data: Record<string, string>) {
    if (!selected) return;
    setError(null);
    startTransition(async () => {
      const res = await updateDeal(selected.id, data as Parameters<typeof createDeal>[0]);
      if (res?.error) { setError(res.error); return; }
      window.location.reload();
    });
  }

  function handleDelete() {
    if (!selected) return;
    startTransition(async () => {
      await deleteDeal(selected.id);
      setDeals((prev) => prev.filter((d) => d.id !== selected.id));
      closeModal();
    });
  }

  return (
    <>
      <div className="flex gap-3 mb-4">
        <input
          type="search"
          placeholder="Search deals..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={() => { setSelected(null); setError(null); setModal("create"); }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          + Add Deal
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Client</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Service</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Stage</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Value</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Weighted</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Close</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-400 text-sm">
                  No deals found
                </td>
              </tr>
            )}
            {filtered.map((deal) => (
              <tr key={deal.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-900">{deal.client_name}</td>
                <td className="px-4 py-3 text-slate-600">{deal.service_type ?? "—"}</td>
                <td className="px-4 py-3">
                  <Badge value={deal.stage} label={stageLabels[deal.stage]} />
                </td>
                <td className="px-4 py-3 text-right text-slate-900 font-mono">
                  {formatCurrency(deal.deal_value)}
                </td>
                <td className="px-4 py-3 text-right text-slate-600 font-mono">
                  {deal.deal_value
                    ? formatCurrency(deal.deal_value * deal.probability)
                    : "—"}
                </td>
                <td className="px-4 py-3 text-slate-600">{formatDate(deal.expected_close)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => { setSelected(deal); setError(null); setModal("edit"); }} className="text-xs text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                    <button onClick={() => { setSelected(deal); setModal("delete"); }} className="text-xs text-red-500 hover:text-red-700 font-medium">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal === "create" && (
        <Modal title="Add Deal" onClose={closeModal}>
          <DealForm onSubmit={handleCreate} onCancel={closeModal} loading={isPending} error={error} />
        </Modal>
      )}
      {modal === "edit" && selected && (
        <Modal title="Edit Deal" onClose={closeModal}>
          <DealForm initial={selected} onSubmit={handleEdit} onCancel={closeModal} loading={isPending} error={error} />
        </Modal>
      )}
      {modal === "delete" && selected && (
        <Modal title="Delete Deal" onClose={closeModal}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Delete deal with <strong>{selected.client_name}</strong>? This cannot be undone.
            </p>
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
