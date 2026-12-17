import type { MemoColor } from "@/data/memos";

const colors: Record<MemoColor, string> = {
  blue: "bg-label-blue-soft text-label-blue",
  green: "bg-label-green-soft text-label-green",
  orange: "bg-label-orange-soft text-label-orange",
  pink: "bg-label-pink-soft text-label-pink",
};

type BadgeProps = {
  label: string;
  color: MemoColor;
};

export function Badge({ label, color }: BadgeProps) {
  return (
    <span
      className={`flex h-[26px] items-center rounded-full px-space-8 text-caption-sm ${colors[color]}`}
    >
      {label}
    </span>
  );
}
