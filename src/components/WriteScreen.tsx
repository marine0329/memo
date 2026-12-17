"use client";

import { notFound, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LinkIcon } from "@/components/ButtonIcon";
import { ButtonPrimary } from "@/components/ButtonPrimary";
import { Chip } from "@/components/Chip";
import { Icon } from "@/components/Icon";
import { InputField } from "@/components/InputField";
import { LabelDot } from "@/components/LabelDot";
import { RichEditor, type RichEditorHandle } from "@/components/RichEditor";
import { memoCategories, memoColors, type StoredMemo } from "@/data/memos";
import {
  clearDraft,
  loadDraft,
  saveDraft,
  saveMemo,
  updateMemo,
  useStoredMemo,
} from "@/lib/memoStore";

const noop = () => () => {};

/** 브라우저에서 그려진 뒤에만 true. 저장된 글(작성 중이던 내용)은 브라우저에서만 읽을 수 있다. */
function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** editId가 있으면 그 메모를 고치는 화면, 없으면 새 메모 쓰는 화면 */
export function WriteScreen({ editId }: { editId?: number }) {
  const hydrated = useHydrated();
  if (!hydrated) return <WriteShell />;
  return editId === undefined ? <WriteForm /> : <EditLoader id={editId} />;
}

/** 고칠 메모를 Supabase에서 불러온 뒤에 폼을 보여 준다 */
function EditLoader({ id }: { id: number }) {
  const { memo, loading, error } = useStoredMemo(id);
  if (loading) return <WriteShell />;
  if (error) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-space-16 px-space-16 pt-space-48">
        <LinkIcon href={`/memo/${id}`} aria-label="뒤로가기">
          <Icon name="chevron-left" size={24} />
        </LinkIcon>
        <p role="alert" className="py-space-48 text-center text-body-md text-text-muted">
          메모를 불러오지 못했어요
        </p>
      </div>
    );
  }
  if (!memo) notFound();
  return <WriteForm key={memo.id} memo={memo} />;
}

function WriteShell() {
  return <div className="mx-auto min-h-dvh w-full max-w-[430px]" />;
}

function WriteForm({ memo }: { memo?: StoredMemo }) {
  const router = useRouter();
  // 고치는 중이면 그 메모로, 새로 쓰는 중이면 작성 중이던 글이 있을 때 이어서 쓴다 (처음 한 번만 읽는다)
  const [draft] = useState(() => (memo ? null : loadDraft()));
  const initial = memo ?? draft;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [category, setCategory] = useState<StoredMemo["category"]>(initial?.category ?? "개인");
  const [color, setColor] = useState(initial?.color ?? "blue");
  const [edits, setEdits] = useState(0);
  const [autoSaved, setAutoSaved] = useState(draft !== null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<RichEditorHandle>(null);
  const submitted = useRef(false);

  const edit = () => {
    setEdits((n) => n + 1);
    setAutoSaved(false);
    setError("");
  };

  // 쓰다가 잠깐 멈추면 작성 중인 글을 저장해 둔다
  useEffect(() => {
    if (memo || edits === 0) return; // 고치는 중에는 임시 저장을 하지 않는다
    const timer = setTimeout(() => {
      if (submitted.current) return;
      const body = editorRef.current?.getBlocks() ?? [];
      if (saveDraft({ title, category, color, body })) setAutoSaved(true);
    }, 600);
    return () => clearTimeout(timer);
  }, [memo, edits, title, category, color]);

  const submit = async () => {
    if (saving) return;
    const trimmed = title.trim();
    if (!trimmed) {
      setError("제목을 입력해 주세요.");
      titleRef.current?.focus();
      return;
    }
    setSaving(true);
    setError("");
    const fields = {
      title: trimmed,
      category,
      color,
      body: editorRef.current?.getBlocks() ?? [],
    };
    const ok = memo ? await updateMemo(memo.id, fields) : (await saveMemo(fields)) !== null;
    if (!ok) {
      setSaving(false);
      setError("저장하지 못했어요. 인터넷 연결과 Supabase 설정을 확인해 주세요.");
      return;
    }
    submitted.current = true;
    if (memo) {
      router.replace(`/memo/${memo.id}`);
    } else {
      clearDraft();
      router.push("/");
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-space-16 pt-space-48">
      <header className="flex items-center justify-between">
        <LinkIcon href={memo ? `/memo/${memo.id}` : "/"} aria-label="뒤로가기">
          <Icon name="chevron-left" size={24} />
        </LinkIcon>
        <p className={`text-caption-sm text-text-muted ${autoSaved && !memo ? "" : "invisible"}`}>
          자동 저장됨
        </p>
      </header>

      <main className="mt-space-16 flex flex-1 flex-col gap-space-12">
        <InputField
          ref={titleRef}
          label="제목"
          value={title}
          placeholder="제목을 입력하세요"
          onChange={(v) => {
            setTitle(v);
            edit();
          }}
        />

        <div className="flex flex-col gap-space-12 px-space-8 py-space-4">
          <div className="flex items-center gap-space-8">
            <span className="text-caption-sm text-text-muted">분류</span>
            {memoCategories.map((c) => (
              <Chip
                key={c}
                label={c}
                selected={c === category}
                onClick={() => {
                  setCategory(c);
                  edit();
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-space-8">
            <span className="text-caption-sm text-text-muted">색</span>
            {memoColors.map((c) => (
              <LabelDot
                key={c}
                color={c}
                selected={c === color}
                onClick={() => {
                  setColor(c);
                  edit();
                }}
              />
            ))}
          </div>
        </div>

        <RichEditor ref={editorRef} initialBlocks={initial?.body} onChange={edit} />
      </main>

      <div className="sticky bottom-0 bg-surface-page pb-space-34 pt-space-16">
        {error && (
          <p role="alert" className="pb-space-8 text-center text-caption-sm text-label-pink">
            {error}
          </p>
        )}
        <ButtonPrimary
          label={saving ? "저장하는 중…" : "저장하기"}
          onClick={submit}
          disabled={saving}
          className="disabled:opacity-60"
        />
      </div>
    </div>
  );
}
