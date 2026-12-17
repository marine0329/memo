"use client";

import { useState } from "react";
import { ButtonSecondary } from "@/components/ButtonSecondary";
import { LinkIcon } from "@/components/ButtonIcon";
import { Chip } from "@/components/Chip";
import { Icon } from "@/components/Icon";
import { MemoItem } from "@/components/MemoItem";
import { SearchInput } from "@/components/SearchInput";
import { SortMenu, type SortKey } from "@/components/SortMenu";
import {
  categories,
  sections,
  type Category,
  type Memo,
} from "@/data/memos";
import { bodyText, toDisplayMemo } from "@/lib/memoFormat";
import { useStoredMemos } from "@/lib/memoStore";

const PAGE_SIZE = 20;

function sortMemos(list: Memo[], sort: SortKey) {
  const sorted = [...list];
  if (sort === "title") return sorted.sort((a, b) => a.title.localeCompare(b.title, "ko"));
  return sorted.sort((a, b) => (sort === "latest" ? b.at - a.at : a.at - b.at));
}

export function AllScreen() {
  const { memos: storedList, error } = useStoredMemos();
  const stored = storedList ?? [];
  const [category, setCategory] = useState<Category>("전체");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("latest");
  const [page, setPage] = useState({ key: "", count: PAGE_SIZE });

  // 검색어와 분류로 걸러 낸다
  const q = query.trim().toLowerCase();
  const matched = sortMemos(
    stored.map((m) => toDisplayMemo(m)).filter(
      (m) =>
        (category === "전체" || m.category === category) &&
        (!q || `${m.title}\n${bodyText(m.body)}`.toLowerCase().includes(q)),
    ),
    sort,
  );

  // 조건이 바뀌면 20개부터 다시 보여 준다
  const key = `${category}|${q}|${sort}`;
  const count = page.key === key ? page.count : PAGE_SIZE;
  const visible = matched.slice(0, count);
  const remaining = matched.length - visible.length;

  // 최신순·오래된순은 날짜 묶음으로, 제목순은 묶음 없이 보여 준다
  const orderedSections = sort === "oldest" ? [...sections].reverse() : sections;
  const groups =
    sort === "title"
      ? [{ label: null, items: visible }]
      : orderedSections
          .map((s) => ({ label: s as string | null, items: visible.filter((m) => m.section === s) }))
          .filter((g) => g.items.length > 0);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-space-16 px-space-16 pb-space-34 pt-space-48">
      <header className="flex items-center">
        <LinkIcon href="/" aria-label="뒤로가기">
          <Icon name="chevron-left" size={24} />
        </LinkIcon>
        <div className="flex flex-1 items-baseline gap-space-8 px-space-4">
          <h1 className="text-title-lg text-text-primary">전체 메모</h1>
          <span className="text-caption-md text-text-muted">{storedList ? stored.length : ""}</span>
        </div>
        <SortMenu value={sort} onChange={setSort} />
      </header>

      <SearchInput value={query} onChange={setQuery} />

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

      {groups.length === 0 ? (
        <p className="py-space-48 text-center text-body-md text-text-muted">찾는 메모가 없어요</p>
      ) : (
        <div className="-mt-space-8 flex flex-col gap-space-12">
          {groups.map((g) => (
            <section key={g.label ?? "all"}>
              {g.label && (
                // 스크롤해도 화면 위쪽에 붙어 있는 날짜 머리글
                <h2 className="sticky top-0 z-10 bg-surface-page px-space-8 pb-space-8 pt-space-8 text-caption-md text-text-muted">
                  {g.label}
                </h2>
              )}
              <div className="flex flex-col overflow-hidden rounded-xl bg-surface-card py-space-8">
                {g.items.map((m) => (
                  <MemoItem key={m.id} {...m} from="all" />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {remaining > 0 && (
        <ButtonSecondary
          label={`메모 ${Math.min(PAGE_SIZE, remaining)}개 더 보기`}
          onClick={() => setPage({ key, count: count + PAGE_SIZE })}
        />
      )}
    </div>
  );
}
