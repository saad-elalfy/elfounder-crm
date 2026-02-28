"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ClientStatus } from "@prisma/client";

const ClientSchema = z.object({
  name: z.string().min(1, "Name is required"),
  service_type: z.string().optional().nullable(),
  contract_value: z.coerce.number().positive().optional().nullable(),
  start_date: z.string().optional().nullable(),
  status: z.nativeEnum(ClientStatus).default("ACTIVE"),
  notes: z.string().optional().nullable(),
});

export type ClientFormData = z.infer<typeof ClientSchema>;

export async function createClient(data: unknown) {
  const parsed = ClientSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { start_date, ...rest } = parsed.data;

  await prisma.client.create({
    data: {
      ...rest,
      start_date: start_date ? new Date(start_date) : null,
    },
  });

  revalidatePath("/clients");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateClient(id: string, data: unknown) {
  const parsed = ClientSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { start_date, ...rest } = parsed.data;

  await prisma.client.update({
    where: { id },
    data: {
      ...rest,
      start_date: start_date ? new Date(start_date) : null,
    },
  });

  revalidatePath("/clients");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteClient(id: string) {
  await prisma.client.delete({ where: { id } });
  revalidatePath("/clients");
  revalidatePath("/dashboard");
  return { success: true };
}
