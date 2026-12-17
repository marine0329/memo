import Link from "next/link";
import type { MemoColor } from "@/data/memos";
import { Icon } from "./Icon";

const tile: Record<MemoColor, string> = {
  blue: "bg-label-blue-soft text-label-blue",
  green: "bg-label-green-soft text-label-green",
  orange: "bg-label-orange-soft text-label-orange",
  pink: "bg-label-pink-soft text-label-pink",
};

type MemoItemProps = {
  id: number;
  title: string;
  preview: string;
  date: string;
  color: MemoColor;
  /** 어느 화면에서 열었는지. 상세 화면의 뒤로가기가 그리로 돌아간다. */
  from?: "all";
};

export function MemoItem({ id, title, preview, date, color, from }: MemoItemProps) {
  return (
    <Link
      href={from ? `/memo/${id}?from=${from}` : `/memo/${id}`}
      className="flex h-[72px] w-full items-center gap-space-16 px-space-20 py-space-12 text-left"
    >
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-sm ${tile[color]}`}
      >
        <Icon name="note" size={22} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-space-4">
        <span className="text-title-md text-text-primary">{title}</span>
        <span className="truncate text-body-sm text-text-secondary">{preview}</span>
      </span>
      <span className="shrink-0 text-caption-sm text-text-muted">{date}</span>
    </Link>
  );
}
