"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PaymentMethod } from "@prisma/client";

const InvoiceSchema = z.object({
  client_name: z.string().min(1, "Client name is required"),
  client_id: z.string().optional().nullable(),
  total_amount: z.coerce.number().positive("Total amount must be positive"),
  paid_amount: z.coerce.number().min(0).default(0),
  due_date: z.string().optional().nullable(),
  payment_method: z.nativeEnum(PaymentMethod).optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type InvoiceFormData = z.infer<typeof InvoiceSchema>;

export async function createInvoice(data: unknown) {
  const parsed = InvoiceSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { due_date, total_amount, paid_amount, ...rest } = parsed.data;
  const remaining = total_amount - (paid_amount ?? 0);

  await prisma.invoice.create({
    data: {
      ...rest,
      total_amount,
      paid_amount: paid_amount ?? 0,
      remaining,
      due_date: due_date ? new Date(due_date) : null,
    },
  });

  revalidatePath("/payments");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateInvoice(id: string, data: unknown) {
  const parsed = InvoiceSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { due_date, total_amount, paid_amount, ...rest } = parsed.data;
  const remaining = total_amount - (paid_amount ?? 0);

  await prisma.invoice.update({
    where: { id },
    data: {
      ...rest,
      total_amount,
      paid_amount: paid_amount ?? 0,
      remaining,
      due_date: due_date ? new Date(due_date) : null,
    },
  });

  revalidatePath("/payments");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteInvoice(id: string) {
  await prisma.invoice.delete({ where: { id } });
  revalidatePath("/payments");
  revalidatePath("/dashboard");
  return { success: true };
}
