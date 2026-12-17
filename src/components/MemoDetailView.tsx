"use client";

import { notFound, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/Badge";
import { ButtonIcon, LinkIcon } from "@/components/ButtonIcon";
import { ButtonPrimaryLink } from "@/components/ButtonPrimary";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Icon } from "@/components/Icon";
import { MoreMenu } from "@/components/MoreMenu";
import type { Block, Span, StoredMemo } from "@/data/memos";
import { toDisplayMemo } from "@/lib/memoFormat";
import { deleteMemo, setMemoPinned, useStoredMemo } from "@/lib/memoStore";

function Spans({ spans }: { spans: Span[] }) {
  return spans.map((s, i) =>
    s.bold ? (
      <strong key={i} className="font-bold text-text-primary">
        {s.text}
      </strong>
    ) : (
      <span key={i}>{s.text}</span>
    ),
  );
}

function renderBlock(block: Block, i: number) {
  switch (block.type) {
    case "heading":
      return (
        <h2 key={i} className="text-title-lg text-text-primary">
          {block.text}
        </h2>
      );
    case "subheading":
      return (
        <h3 key={i} className="text-title-md text-text-primary">
          {block.text}
        </h3>
      );
    case "paragraph":
      return (
        <p key={i} className="text-body-md text-text-secondary">
          <Spans spans={block.spans} />
        </p>
      );
    case "list":
      return (
        <ul key={i} className="flex flex-col gap-space-4">
          {block.items.map((item, j) => (
            <li key={j} className="flex gap-space-8 text-body-md text-text-secondary">
              <span aria-hidden="true">•</span>
              <span className="min-w-0 flex-1">
                <Spans spans={item} />
              </span>
            </li>
          ))}
        </ul>
      );
  }
}

export function MemoDetailView({ id }: { id: number }) {
  // 전체 보기에서 열었으면 뒤로가기도 전체 보기로 돌아간다
  const backHref = useSearchParams().get("from") === "all" ? "/all" : "/";
  const { memo: stored, loading, error } = useStoredMemo(id);

  if (!stored) {
    if (loading) return null; // 아직 불러오는 중
    if (error) {
      return (
        <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-space-16 px-space-16 pt-space-48">
          <LinkIcon href={backHref} aria-label="뒤로가기">
            <Icon name="chevron-left" size={24} />
          </LinkIcon>
          <p role="alert" className="py-space-48 text-center text-body-md text-text-muted">
            메모를 불러오지 못했어요
          </p>
        </div>
      );
    }
    notFound();
  }

  return <MemoDetail key={stored.id} stored={stored} backHref={backHref} />;
}

function MemoDetail({ stored, backHref }: { stored: StoredMemo; backHref: string }) {
  const router = useRouter();
  const memo = toDisplayMemo(stored);
  const [pinned, setPinned] = useState(stored.pinned);
  const [pinBusy, setPinBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState("");

  const togglePin = async () => {
    if (pinBusy) return;
    const next = !pinned;
    setPinBusy(true);
    setNotice("");
    setPinned(next); // 먼저 바꿔 보여 주고, 저장에 실패하면 되돌린다
    const ok = await setMemoPinned(stored.id, next);
    if (!ok) {
      setPinned(!next);
      setNotice("고정을 바꾸지 못했어요. 잠시 뒤에 다시 해 주세요.");
    }
    setPinBusy(false);
  };

  const remove = async () => {
    if (deleting) return;
    setDeleting(true);
    const ok = await deleteMemo(stored.id);
    if (!ok) {
      setDeleting(false);
      setConfirming(false);
      setNotice("삭제하지 못했어요. 잠시 뒤에 다시 해 주세요.");
      return;
    }
    router.replace(backHref);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-space-16 pt-space-48">
      <header className="flex items-center justify-between">
        <LinkIcon href={backHref} aria-label="뒤로가기">
          <Icon name="chevron-left" size={24} />
        </LinkIcon>
        <div className="flex">
          <ButtonIcon
            aria-label={pinned ? "고정 해제" : "고정"}
            aria-pressed={pinned}
            active={pinned}
            disabled={pinBusy}
            onClick={togglePin}
          >
            <Icon name="pin-lg" size={24} />
          </ButtonIcon>
          <ButtonIcon aria-label="공유">
            <Icon name="share" size={24} />
          </ButtonIcon>
          <MoreMenu
            onDelete={() => {
              setNotice("");
              setConfirming(true);
            }}
          />
        </div>
      </header>

      <main className="mt-space-16 flex flex-1 flex-col">
        <article className="flex flex-col gap-space-12 rounded-xl bg-surface-card px-space-20 py-space-24">
          <div className="flex items-center gap-space-8">
            <Badge label={memo.category} color={memo.color} />
            <span className="text-caption-sm text-text-muted">{memo.createdAt}</span>
          </div>
          <h1 className="text-heading-lg text-text-primary">{memo.title}</h1>
          <hr className="h-px border-0 bg-border-default" />
          <div className="flex flex-col gap-space-12">{memo.body.map(renderBlock)}</div>
          <p className="text-caption-sm text-text-muted">{memo.footer}</p>
        </article>
      </main>

      <div className="sticky bottom-0 bg-surface-page pb-space-34 pt-space-16">
        {notice && (
          <p role="alert" className="pb-space-8 text-center text-caption-sm text-label-pink">
            {notice}
          </p>
        )}
        <ButtonPrimaryLink href={`/memo/${stored.id}/edit`} label="수정하기" />
      </div>

      {confirming && (
        <ConfirmDialog
          title="이 메모를 삭제할까요?"
          message="삭제하면 되돌릴 수 없어요."
          confirmLabel="삭제하기"
          busy={deleting}
          onConfirm={remove}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}
