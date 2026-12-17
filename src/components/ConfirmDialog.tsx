"use client";

import { useEffect } from "react";

type ConfirmDialogProps = {
  title: string;
  message: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** 되돌릴 수 없는 일을 하기 전에 한 번 더 묻는 창 */
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [busy, onCancel]);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-text-primary/40 px-space-24">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        className="flex w-full max-w-[340px] flex-col gap-space-8 rounded-xl bg-surface-card p-space-24"
      >
        <h2 id="confirm-title" className="text-title-md text-text-primary">
          {title}
        </h2>
        <p id="confirm-message" className="text-body-sm text-text-secondary">
          {message}
        </p>
        <div className="mt-space-16 flex gap-space-8">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="h-[52px] flex-1 rounded-md bg-surface-page text-label-md text-text-secondary disabled:opacity-60"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="h-[52px] flex-1 rounded-md bg-label-pink text-label-md text-text-on-primary disabled:opacity-60"
          >
            {busy ? "삭제하는 중…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
