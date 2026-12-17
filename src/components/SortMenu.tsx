"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

export type SortKey = "latest" | "oldest" | "title";

const options: { key: SortKey; label: string }[] = [
  { key: "latest", label: "최신순" },
  { key: "oldest", label: "오래된순" },
  { key: "title", label: "제목순" },
];

type SortMenuProps = {
  value: SortKey;
  onChange: (value: SortKey) => void;
};

/** 글자 버튼을 누르면 정렬 기준을 고르는 메뉴가 열린다. */
export function SortMenu({ value, onChange }: SortMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const current = options.find((o) => o.key === value)?.label;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-space-4 text-caption-md text-text-muted"
      >
        {current}
        <Icon name="chevron-down" size={16} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-space-8 w-32 overflow-hidden rounded-md border border-border-default bg-surface-card py-space-4"
        >
          {options.map((o) => (
            <button
              key={o.key}
              type="button"
              role="menuitemradio"
              aria-checked={o.key === value}
              onClick={() => {
                onChange(o.key);
                setOpen(false);
              }}
              className={`flex h-10 w-full items-center px-space-16 text-label-md ${
                o.key === value ? "text-primary" : "text-text-secondary"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
