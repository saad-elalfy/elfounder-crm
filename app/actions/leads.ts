"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { LeadStatus } from "@prisma/client";

const LeadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  service_interest: z.string().optional().nullable(),
  source: z.string().optional().nullable(),
  status: z.nativeEnum(LeadStatus).default("NEW"),
  follow_up_date: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type LeadFormData = z.infer<typeof LeadSchema>;

export async function createLead(data: unknown) {
  const parsed = LeadSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { follow_up_date, email, ...rest } = parsed.data;

  await prisma.lead.create({
    data: {
      ...rest,
      email: email || null,
      follow_up_date: follow_up_date ? new Date(follow_up_date) : null,
    },
  });

  revalidatePath("/leads");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateLead(id: string, data: unknown) {
  const parsed = LeadSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { follow_up_date, email, ...rest } = parsed.data;

  await prisma.lead.update({
    where: { id },
    data: {
      ...rest,
      email: email || null,
      follow_up_date: follow_up_date ? new Date(follow_up_date) : null,
    },
  });

  revalidatePath("/leads");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteLead(id: string) {
  await prisma.lead.delete({ where: { id } });
  revalidatePath("/leads");
  revalidatePath("/dashboard");
  return { success: true };
}
