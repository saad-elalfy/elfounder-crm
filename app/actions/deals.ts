"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { DealStage } from "@prisma/client";
import { getProbabilityFromStage } from "@/lib/utils";

const DealSchema = z.object({
  client_name: z.string().min(1, "Client name is required"),
  lead_id: z.string().optional().nullable(),
  service_type: z.string().optional().nullable(),
  stage: z.nativeEnum(DealStage).default("NEW"),
  deal_value: z.coerce.number().positive().optional().nullable(),
  expected_close: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type DealFormData = z.infer<typeof DealSchema>;

export async function createDeal(data: unknown) {
  const parsed = DealSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { expected_close, stage, ...rest } = parsed.data;
  const probability = getProbabilityFromStage(stage);

  await prisma.deal.create({
    data: {
      ...rest,
      stage,
      probability,
      expected_close: expected_close ? new Date(expected_close) : null,
    },
  });

  revalidatePath("/deals");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateDeal(id: string, data: unknown) {
  const parsed = DealSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { expected_close, stage, ...rest } = parsed.data;
  const probability = getProbabilityFromStage(stage);

  await prisma.deal.update({
    where: { id },
    data: {
      ...rest,
      stage,
      probability,
      expected_close: expected_close ? new Date(expected_close) : null,
    },
  });

  revalidatePath("/deals");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteDeal(id: string) {
  await prisma.deal.delete({ where: { id } });
  revalidatePath("/deals");
  revalidatePath("/dashboard");
  return { success: true };
}
