"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/modal";
import { Badge } from "@/components/badge";
import { createTask, updateTask, deleteTask } from "@/app/actions/tasks";
import type { TaskStatus, TaskPriority } from "@prisma/client";

const TASK_STATUSES: TaskStatus[] = ["TODO", "DOING", "DONE", "BLOCKED"];
const TASK_PRIORITIES: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const RELATED_TYPES = ["LEAD", "DEAL", "CLIENT"];

type SerializedTask = {
  id: string;
  created_at: string;
  related_type: string | null;
  related_id: string | null;
  title: string;
  due_date: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  notes: string | null;
  isOverdue: boolean;
};

interface Props {
  tasks: SerializedTask[];
  statusLabels: Record<string, string>;
  priorityLabels: Record<string, string>;
  statusColors: Record<string, string>;
  formatDate: (d: string | null | undefined) => string;
}

function TaskForm({
  initial,
  onSubmit,
  onCancel,
  loading,
  error,
}: {
  initial?: Partial<SerializedTask>;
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
          <label className="block text-xs font-medium text-slate-600 mb-1">Title *</label>
          <input name="title" defaultValue={initial?.title ?? ""} required className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
          <select name="status" defaultValue={initial?.status ?? "TODO"} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            {TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Priority</label>
          <select name="priority" defaultValue={initial?.priority ?? "MEDIUM"} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            {TASK_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Due Date</label>
          <input name="due_date" type="date" defaultValue={initial?.due_date?.split("T")[0] ?? ""} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Related To</label>
          <select name="related_type" defaultValue={initial?.related_type ?? ""} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">None</option>
            {RELATED_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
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

export function TasksClient({ tasks: initialTasks, statusLabels, priorityLabels, formatDate }: Props) {
  const [tasks, setTasks] = useState(initialTasks);
  const [modal, setModal] = useState<"create" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<SerializedTask | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = tasks.filter(
    (t) => filterStatus === "ALL" || t.status === filterStatus
  );

  function closeModal() { setModal(null); setSelected(null); setError(null); }

  function handleCreate(data: Record<string, string>) {
    setError(null);
    startTransition(async () => {
      const res = await createTask(data as Parameters<typeof createTask>[0]);
      if (res?.error) { setError(res.error); return; }
      window.location.reload();
    });
  }

  function handleEdit(data: Record<string, string>) {
    if (!selected) return;
    setError(null);
    startTransition(async () => {
      const res = await updateTask(selected.id, data as Parameters<typeof createTask>[0]);
      if (res?.error) { setError(res.error); return; }
      window.location.reload();
    });
  }

  function handleDelete() {
    if (!selected) return;
    startTransition(async () => {
      await deleteTask(selected.id);
      setTasks((prev) => prev.filter((t) => t.id !== selected.id));
      closeModal();
    });
  }

  return (
    <>
      <div className="flex gap-3 mb-4">
        <div className="flex gap-1 bg-white border border-slate-200 rounded-lg p-1">
          {["ALL", ...TASK_STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${filterStatus === s ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-900"}`}
            >
              {s === "ALL" ? "All" : statusLabels[s] ?? s}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <button onClick={() => { setSelected(null); setError(null); setModal("create"); }} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap">
          + Add Task
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Title</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Priority</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Related</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Due</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400 text-sm">No tasks found</td></tr>
            )}
            {filtered.map((task) => (
              <tr key={task.id} className={`border-b border-slate-50 hover:bg-slate-50/60 transition-colors ${task.isOverdue ? "bg-red-50/30" : ""}`}>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {task.title}
                  {task.isOverdue && <span className="ml-2 text-xs text-red-500 font-normal">overdue</span>}
                </td>
                <td className="px-4 py-3"><Badge value={task.priority} label={priorityLabels[task.priority]} /></td>
                <td className="px-4 py-3"><Badge value={task.status} label={statusLabels[task.status]} /></td>
                <td className="px-4 py-3 text-slate-600 text-xs">{task.related_type ?? "—"}</td>
                <td className={`px-4 py-3 text-sm ${task.isOverdue ? "text-red-600 font-medium" : "text-slate-600"}`}>
                  {formatDate(task.due_date)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => { setSelected(task); setError(null); setModal("edit"); }} className="text-xs text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                    <button onClick={() => { setSelected(task); setModal("delete"); }} className="text-xs text-red-500 hover:text-red-700 font-medium">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal === "create" && (
        <Modal title="Add Task" onClose={closeModal}>
          <TaskForm onSubmit={handleCreate} onCancel={closeModal} loading={isPending} error={error} />
        </Modal>
      )}
      {modal === "edit" && selected && (
        <Modal title="Edit Task" onClose={closeModal}>
          <TaskForm initial={selected} onSubmit={handleEdit} onCancel={closeModal} loading={isPending} error={error} />
        </Modal>
      )}
      {modal === "delete" && selected && (
        <Modal title="Delete Task" onClose={closeModal}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">Delete <strong>{selected.title}</strong>? This cannot be undone.</p>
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
