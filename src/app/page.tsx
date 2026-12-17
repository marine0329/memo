"use client";

import { useState } from "react";
import { ButtonPrimaryLink } from "@/components/ButtonPrimary";
import { CardHeader } from "@/components/CardHeader";
import { Chip } from "@/components/Chip";
import { MemoItem } from "@/components/MemoItem";
import { categories, type Category } from "@/data/memos";
import { toDisplayMemo } from "@/lib/memoFormat";
import { useStoredMemos } from "@/lib/memoStore";

export default function Home() {
  const [category, setCategory] = useState<Category>("전체");
  const { memos, error } = useStoredMemos();
  const stored = memos ?? [];

  // 최신순으로 보여 준다
  const all = [...stored].sort((a, b) => b.createdAt - a.createdAt).map((m) => toDisplayMemo(m));

  const visible = all.filter((m) => category === "전체" || m.category === category);
  const pinned = visible.filter((m) => m.pinned);
  const recent = visible.filter((m) => !m.pinned);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-space-16 pt-space-64">
      <main className="flex flex-1 flex-col gap-space-16">
        <header className="flex flex-col gap-space-8 px-space-8">
          <p className="text-caption-md text-text-secondary">10월 30일 금요일</p>
          <h1 className="text-heading-xl text-text-primary">
            오늘까지 메모를
            <br />
            <span className="text-primary">{memos ? `${memos.length}개` : "…"}</span> 남겼어요
          </h1>
        </header>

        <div className="flex gap-space-8 overflow-x-auto px-space-4">
          {categories.map((c) => (
            <Chip key={c} label={c} selected={c === category} onClick={() => setCategory(c)} />
          ))}
        </div>

        {error && (
          <p role="status" className="px-space-8 text-caption-sm text-label-pink">
            저장한 메모를 불러오지 못했어요.
          </p>
        )}

        {memos && all.length === 0 && !error && (
          <p className="py-space-48 text-center text-body-md text-text-muted">아직 남긴 메모가 없어요</p>
        )}

        {pinned.length > 0 && (
          <section className="flex flex-col overflow-hidden rounded-xl bg-surface-card py-space-8">
            <CardHeader title="고정한 메모" pin />
            {pinned.map((m) => (
              <MemoItem key={m.id} {...m} />
            ))}
          </section>
        )}

        {recent.length > 0 && (
          <section className="flex flex-col overflow-hidden rounded-xl bg-surface-card py-space-8">
            <CardHeader title="최근 메모" action />
            {recent.map((m) => (
              <MemoItem key={m.id} {...m} />
            ))}
          </section>
        )}
      </main>

      <div className="sticky bottom-0 bg-surface-page pb-space-34 pt-space-16">
        <ButtonPrimaryLink href="/write" label="새 메모 쓰기" icon />
      </div>
    </div>
  );
}
