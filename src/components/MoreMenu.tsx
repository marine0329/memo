"use client";

import { useEffect, useRef, useState } from "react";
import { ButtonIcon } from "./ButtonIcon";
import { Icon } from "./Icon";

type MoreMenuProps = {
  onDelete: () => void;
};

/** ⋯ 버튼을 누르면 메모에 할 수 있는 일(삭제)이 열리는 메뉴 */
export function MoreMenu({ onDelete }: MoreMenuProps) {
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

  return (
    <div ref={rootRef} className="relative">
      <ButtonIcon
        aria-label="더보기"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name="more" size={24} />
      </ButtonIcon>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-space-4 w-36 overflow-hidden rounded-md border border-border-default bg-surface-card py-space-4"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="flex h-10 w-full items-center px-space-16 text-label-md text-label-pink"
          >
            삭제하기
          </button>
        </div>
      )}
    </div>
  );
}
