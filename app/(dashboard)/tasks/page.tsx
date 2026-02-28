import { prisma } from "@/lib/prisma";
import {
  TASK_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
  STATUS_COLORS,
  formatDate,
  isTaskOverdue,
} from "@/lib/utils";
import { TasksClient } from "./tasks-client";

export default async function TasksPage() {
  const tasks = await prisma.task.findMany({
    orderBy: [{ due_date: "asc" }, { created_at: "desc" }],
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
        <p className="text-slate-500 text-sm mt-1">{tasks.length} total</p>
      </div>
      <TasksClient
        tasks={tasks.map((t) => ({
          ...t,
          created_at: t.created_at.toISOString(),
          due_date: t.due_date?.toISOString() ?? null,
          isOverdue: isTaskOverdue(t.due_date, t.status),
        }))}
        statusLabels={TASK_STATUS_LABELS}
        priorityLabels={TASK_PRIORITY_LABELS}
        statusColors={STATUS_COLORS}
        formatDate={formatDate}
      />
    </div>
  );
}
