import type { Block, Memo, Section, Span, StoredMemo } from "@/data/memos";

function spansText(spans: Span[]) {
  return spans.map((s) => s.text).join("");
}

/** 블록마다 한 줄씩의 글. 목록은 한 줄로 합친다. */
function blockLines(blocks: Block[]): string[] {
  return blocks.map((b) => {
    switch (b.type) {
      case "heading":
      case "subheading":
        return b.text;
      case "paragraph":
        return spansText(b.spans);
      case "list":
        return b.items.map(spansText).join(", ");
    }
  });
}

export function previewOf(blocks: Block[]) {
  return blockLines(blocks).find((l) => l.trim() !== "")?.trim() ?? "";
}

export function charCount(blocks: Block[]) {
  return blockLines(blocks).join("").length;
}

function formatTime(d: Date) {
  const h = d.getHours();
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${mm}`;
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function dayLabel(d: Date, now: Date) {
  if (sameDay(d, now)) return "오늘";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(d, yesterday)) return "어제";
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

/** 검색에 쓰는 본문 글 전체 */
export function bodyText(blocks: Block[]) {
  return blockLines(blocks).join("\n");
}

function sectionOf(d: Date, now: Date): Section {
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOfDay(now) - startOfDay(d)) / 86_400_000);
  if (days <= 0) return "오늘";
  if (days === 1) return "어제";
  return days < 7 ? "이번 주" : "이전";
}

/** 저장된 메모를 화면에 보일 글자(날짜, 미리보기 등)가 채워진 Memo로 바꾼다. */
export function toDisplayMemo(s: StoredMemo, now = new Date()): Memo {
  const created = new Date(s.createdAt);
  const day = dayLabel(created, now);
  const time = formatTime(created);
  return {
    id: s.id,
    title: s.title,
    preview: previewOf(s.body),
    date: day,
    color: s.color,
    category: s.category,
    pinned: s.pinned,
    at: s.createdAt,
    section: sectionOf(created, now),
    createdAt: `${created.getMonth() + 1}월 ${created.getDate()}일 ${time}`,
    footer: `${charCount(s.body)}자 · ${day} ${time} 수정`,
    body: s.body,
  };
}
