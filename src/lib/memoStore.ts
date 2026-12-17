import { useEffect, useState } from "react";
import {
  memoCategories,
  memoColors,
  type Block,
  type MemoColor,
  type Span,
  type StoredMemo,
} from "@/data/memos";
import { getSupabase } from "@/lib/supabase";

const DRAFT_KEY = "memo:draft";

// ---- 값 검사 (DB와 로컬 스토리지에서 읽은 값은 모양을 확인하고 쓴다) ----

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null;
const isSpan = (v: unknown): v is Span =>
  isObj(v) && typeof v.text === "string" && (v.bold === undefined || typeof v.bold === "boolean");
const isSpans = (v: unknown): v is Span[] => Array.isArray(v) && v.every(isSpan);

function isBlock(v: unknown): v is Block {
  if (!isObj(v)) return false;
  switch (v.type) {
    case "heading":
    case "subheading":
      return typeof v.text === "string";
    case "paragraph":
      return isSpans(v.spans);
    case "list":
      return Array.isArray(v.items) && v.items.every(isSpans);
    default:
      return false;
  }
}

const isBlocks = (v: unknown): v is Block[] => Array.isArray(v) && v.every(isBlock);
const isCategory = (v: unknown): v is StoredMemo["category"] =>
  (memoCategories as readonly unknown[]).includes(v);
const isColor = (v: unknown): v is MemoColor => (memoColors as readonly unknown[]).includes(v);

// ---- 메모 (Supabase) ----

/** DB 한 줄을 앱에서 쓰는 모양으로 바꾼다. 모양이 맞지 않으면 null. */
function fromRow(row: unknown): StoredMemo | null {
  if (!isObj(row)) return null;
  const id = Number(row.id);
  const createdAt = typeof row.created_at === "string" ? Date.parse(row.created_at) : NaN;
  if (
    !Number.isSafeInteger(id) ||
    Number.isNaN(createdAt) ||
    typeof row.title !== "string" ||
    !isCategory(row.category) ||
    !isColor(row.color) ||
    typeof row.pinned !== "boolean" ||
    !isBlocks(row.body)
  ) {
    return null;
  }
  return {
    id,
    title: row.title,
    category: row.category,
    color: row.color,
    pinned: row.pinned,
    createdAt,
    body: row.body,
  };
}

async function fetchMemos(): Promise<StoredMemo[]> {
  const { data, error } = await getSupabase()
    .from("memos")
    .select("id, title, category, color, pinned, body, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(fromRow).filter((m): m is StoredMemo => m !== null);
}

async function fetchMemo(id: number): Promise<StoredMemo | null> {
  const { data, error } = await getSupabase()
    .from("memos")
    .select("id, title, category, color, pinned, body, created_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? fromRow(data) : null;
}

type MemosState = { memos: StoredMemo[] | null; error: boolean };

/** 직접 쓴 메모 전체. memos가 null이면 불러오는 중이다. */
export function useStoredMemos(): MemosState {
  const [state, setState] = useState<MemosState>({ memos: null, error: false });

  useEffect(() => {
    let cancelled = false;
    fetchMemos().then(
      (memos) => !cancelled && setState({ memos, error: false }),
      () => !cancelled && setState({ memos: [], error: true }),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

type MemoState = { id: number; memo: StoredMemo | null; error: boolean };

/** 메모 하나. id가 null이면 불러오지 않는다. loading이 true면 불러오는 중이다. */
export function useStoredMemo(id: number | null) {
  const [state, setState] = useState<MemoState | null>(null);

  useEffect(() => {
    if (id === null) return;
    let cancelled = false;
    fetchMemo(id).then(
      (memo) => !cancelled && setState({ id, memo, error: false }),
      () => !cancelled && setState({ id, memo: null, error: true }),
    );
    return () => {
      cancelled = true;
    };
  }, [id]);

  const current = state && state.id === id ? state : null;
  return {
    memo: current?.memo ?? null,
    error: current?.error ?? false,
    loading: id !== null && current === null,
  };
}

/** 새 메모를 저장하고 만들어진 id를 돌려준다. 실패하면 null. */
export async function saveMemo(
  memo: Pick<StoredMemo, "title" | "category" | "color" | "body">,
): Promise<number | null> {
  try {
    const { data, error } = await getSupabase()
      .from("memos")
      .insert({
        title: memo.title,
        category: memo.category,
        color: memo.color,
        body: memo.body,
      })
      .select("id")
      .single();
    if (error) return null;
    return Number(data.id);
  } catch {
    return null;
  }
}

/** 메모를 고치고, 실제로 고쳐졌으면 true. (대상이 없어도 DB는 오류를 내지 않아서 행 수를 본다) */
export async function updateMemo(
  id: number,
  memo: Pick<StoredMemo, "title" | "category" | "color" | "body">,
): Promise<boolean> {
  try {
    const { data, error } = await getSupabase()
      .from("memos")
      .update({ title: memo.title, category: memo.category, color: memo.color, body: memo.body })
      .eq("id", id)
      .select("id");
    return !error && (data?.length ?? 0) > 0;
  } catch {
    return false;
  }
}

/** 고정 여부를 바꾼다. */
export async function setMemoPinned(id: number, pinned: boolean): Promise<boolean> {
  try {
    const { data, error } = await getSupabase()
      .from("memos")
      .update({ pinned })
      .eq("id", id)
      .select("id");
    return !error && (data?.length ?? 0) > 0;
  } catch {
    return false;
  }
}

/** 메모를 지운다. */
export async function deleteMemo(id: number): Promise<boolean> {
  try {
    const { data, error } = await getSupabase().from("memos").delete().eq("id", id).select("id");
    return !error && (data?.length ?? 0) > 0;
  } catch {
    return false;
  }
}

// ---- 작성 중인 글(자동 저장) — 이 브라우저에만 둔다 ----

export type Draft = {
  title: string;
  category: StoredMemo["category"];
  color: MemoColor;
  body: Block[];
};

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const v: unknown = JSON.parse(raw);
    if (
      isObj(v) &&
      typeof v.title === "string" &&
      isCategory(v.category) &&
      isColor(v.color) &&
      isBlocks(v.body)
    ) {
      return { title: v.title, category: v.category, color: v.color, body: v.body };
    }
  } catch {
    // 깨진 값은 없는 것으로 본다
  }
  return null;
}

export function saveDraft(draft: Draft) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // 지울 수 없으면 그대로 둔다
  }
}
