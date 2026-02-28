import { STATUS_COLORS } from "@/lib/utils";

interface BadgeProps {
  value: string;
  label?: string;
}

export function Badge({ value, label }: BadgeProps) {
  const colorClass = STATUS_COLORS[value] ?? "bg-gray-100 text-gray-700";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colorClass}`}
    >
      {label ?? value}
    </span>
  );
}
