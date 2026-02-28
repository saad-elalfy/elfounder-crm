"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { TaskStatus, TaskPriority } from "@prisma/client";

const TaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  related_type: z.enum(["LEAD", "DEAL", "CLIENT"]).optional().nullable(),
  related_id: z.string().optional().nullable(),
  due_date: z.string().optional().nullable(),
  status: z.nativeEnum(TaskStatus).default("TODO"),
  priority: z.nativeEnum(TaskPriority).default("MEDIUM"),
  notes: z.string().optional().nullable(),
});

export type TaskFormData = z.infer<typeof TaskSchema>;

export async function createTask(data: unknown) {
  const parsed = TaskSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { due_date, ...rest } = parsed.data;

  await prisma.task.create({
    data: {
      ...rest,
      due_date: due_date ? new Date(due_date) : null,
    },
  });

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateTask(id: string, data: unknown) {
  const parsed = TaskSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { due_date, ...rest } = parsed.data;

  await prisma.task.update({
    where: { id },
    data: {
      ...rest,
      due_date: due_date ? new Date(due_date) : null,
    },
  });

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteTask(id: string) {
  await prisma.task.delete({ where: { id } });
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  return { success: true };
}
