"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/modal";
import { Badge } from "@/components/badge";
import { createLead, updateLead, deleteLead } from "@/app/actions/leads";
import type { Lead, LeadStatus } from "@prisma/client";

const LEAD_STATUSES: LeadStatus[] = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL_SENT",
  "WON",
  "LOST",
  "ON_HOLD",
];

type SerializedLead = Omit<Lead, "created_at" | "follow_up_date"> & {
  created_at: string;
  follow_up_date: string | null;
};

interface Props {
  leads: SerializedLead[];
  statusLabels: Record<string, string>;
  statusColors: Record<string, string>;
  formatDate: (d: string | null | undefined) => string;
}

function LeadForm({
  initial,
  onSubmit,
  onCancel,
  loading,
  error,
}: {
  initial?: Partial<SerializedLead>;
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
            Name *
          </label>
          <input
            name="name"
            defaultValue={initial?.name ?? ""}
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Phone
          </label>
          <input
            name="phone"
            defaultValue={initial?.phone ?? ""}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Email
          </label>
          <input
            name="email"
            type="email"
            defaultValue={initial?.email ?? ""}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Service Interest
          </label>
          <input
            name="service_interest"
            defaultValue={initial?.service_interest ?? ""}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Source
          </label>
          <input
            name="source"
            defaultValue={initial?.source ?? ""}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Status
          </label>
          <select
            name="status"
            defaultValue={initial?.status ?? "NEW"}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Follow-up Date
          </label>
          <input
            name="follow_up_date"
            type="date"
            defaultValue={initial?.follow_up_date?.split("T")[0] ?? ""}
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

export function LeadsClient({
  leads: initialLeads,
  statusLabels,
  formatDate,
}: Props) {
  const [leads, setLeads] = useState(initialLeads);
  const [modal, setModal] = useState<"create" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<SerializedLead | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = leads.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.phone?.includes(search) ||
      l.email?.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() {
    setSelected(null);
    setError(null);
    setModal("create");
  }

  function openEdit(lead: SerializedLead) {
    setSelected(lead);
    setError(null);
    setModal("edit");
  }

  function openDelete(lead: SerializedLead) {
    setSelected(lead);
    setModal("delete");
  }

  function closeModal() {
    setModal(null);
    setSelected(null);
    setError(null);
  }

  function handleCreate(data: Record<string, string>) {
    setError(null);
    startTransition(async () => {
      const res = await createLead(data as unknown as Parameters<typeof createLead>[0]);
      if (res?.error) {
        setError(res.error);
        return;
      }
      // Optimistic: re-fetch is handled by revalidatePath + router.refresh
      window.location.reload();
    });
  }

  function handleEdit(data: Record<string, string>) {
    if (!selected) return;
    setError(null);
    startTransition(async () => {
      const res = await updateLead(
        selected.id,
        data as unknown as Parameters<typeof createLead>[0]
      );
      if (res?.error) {
        setError(res.error);
        return;
      }
      window.location.reload();
    });
  }

  function handleDelete() {
    if (!selected) return;
    startTransition(async () => {
      await deleteLead(selected.id);
      setLeads((prev) => prev.filter((l) => l.id !== selected.id));
      closeModal();
    });
  }

  return (
    <>
      <div className="flex gap-3 mb-4">
        <input
          type="search"
          placeholder="Search leads..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={openCreate}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          + Add Lead
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Name
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Phone
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Service
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Source
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Status
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Follow-up
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-slate-400 text-sm"
                >
                  No leads found
                </td>
              </tr>
            )}
            {filtered.map((lead) => (
              <tr
                key={lead.id}
                className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors"
              >
                <td className="px-4 py-3 font-medium text-slate-900">
                  {lead.name}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {lead.phone ?? "—"}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {lead.service_interest ?? "—"}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {lead.source ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    value={lead.status}
                    label={statusLabels[lead.status]}
                  />
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {formatDate(lead.follow_up_date)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => openEdit(lead)}
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => openDelete(lead)}
                      className="text-xs text-red-500 hover:text-red-700 font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal === "create" && (
        <Modal title="Add Lead" onClose={closeModal}>
          <LeadForm
            onSubmit={handleCreate}
            onCancel={closeModal}
            loading={isPending}
            error={error}
          />
        </Modal>
      )}

      {modal === "edit" && selected && (
        <Modal title="Edit Lead" onClose={closeModal}>
          <LeadForm
            initial={selected}
            onSubmit={handleEdit}
            onCancel={closeModal}
            loading={isPending}
            error={error}
          />
        </Modal>
      )}

      {modal === "delete" && selected && (
        <Modal title="Delete Lead" onClose={closeModal}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Are you sure you want to delete{" "}
              <strong>{selected.name}</strong>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                disabled={isPending}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {isPending ? "Deleting..." : "Delete"}
              </button>
              <button
                onClick={closeModal}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
