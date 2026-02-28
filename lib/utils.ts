import { DealStage } from "@prisma/client";

export const STAGE_PROBABILITY: Record<DealStage, number> = {
  NEW: 0.1,
  CONTACTED: 0.2,
  QUALIFIED: 0.4,
  PROPOSAL_SENT: 0.6,
  NEGOTIATION: 0.7,
  WON: 1.0,
  LOST: 0.0,
  ON_HOLD: 0.3,
};

export function getProbabilityFromStage(stage: DealStage): number {
  return STAGE_PROBABILITY[stage];
}

export function computeWeightedValue(
  dealValue: number | null | undefined,
  probability: number
): number {
  if (!dealValue) return 0;
  return dealValue * probability;
}

export function computePaymentStatus(
  remaining: number,
  dueDate: Date | null | undefined
): "PAID" | "OVERDUE" | "PARTIAL" {
  if (remaining <= 0) return "PAID";
  if (dueDate && new Date(dueDate) < new Date()) return "OVERDUE";
  return "PARTIAL";
}

export function isTaskOverdue(
  dueDate: Date | null | undefined,
  status: string
): boolean {
  if (status === "DONE") return false;
  if (!dueDate) return false;
  return new Date(dueDate) < new Date();
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return "—";
  return new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export const LEAD_STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  PROPOSAL_SENT: "Proposal Sent",
  WON: "Won",
  LOST: "Lost",
  ON_HOLD: "On Hold",
};

export const DEAL_STAGE_LABELS: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  PROPOSAL_SENT: "Proposal Sent",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
  ON_HOLD: "On Hold",
};

export const TASK_STATUS_LABELS: Record<string, string> = {
  TODO: "To Do",
  DOING: "Doing",
  DONE: "Done",
  BLOCKED: "Blocked",
};

export const TASK_PRIORITY_LABELS: Record<string, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const CLIENT_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
  ON_HOLD: "On Hold",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: "Cash",
  BANK_TRANSFER: "Bank Transfer",
  CARD: "Card",
  INSTAPAY: "InstaPay",
  OTHER: "Other",
};

export const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-gray-100 text-gray-700",
  CONTACTED: "bg-blue-100 text-blue-700",
  QUALIFIED: "bg-yellow-100 text-yellow-700",
  PROPOSAL_SENT: "bg-purple-100 text-purple-700",
  NEGOTIATION: "bg-orange-100 text-orange-700",
  WON: "bg-green-100 text-green-700",
  LOST: "bg-red-100 text-red-700",
  ON_HOLD: "bg-gray-100 text-gray-600",
  TODO: "bg-gray-100 text-gray-700",
  DOING: "bg-blue-100 text-blue-700",
  DONE: "bg-green-100 text-green-700",
  BLOCKED: "bg-red-100 text-red-700",
  ACTIVE: "bg-green-100 text-green-700",
  COMPLETED: "bg-gray-100 text-gray-600",
  PAID: "bg-green-100 text-green-700",
  OVERDUE: "bg-red-100 text-red-700",
  PARTIAL: "bg-yellow-100 text-yellow-700",
  LOW: "bg-gray-100 text-gray-600",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};
