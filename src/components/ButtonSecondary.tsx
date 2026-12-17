import type { ButtonHTMLAttributes } from "react";

type ButtonSecondaryProps = ButtonHTMLAttributes<HTMLButtonElement> & { label: string };

/** 주 버튼보다 약한 동작에 쓰는 보조 버튼 (예: 더 보기) */
export function ButtonSecondary({ label, className = "", ...props }: ButtonSecondaryProps) {
  return (
    <button
      type="button"
      className={`flex h-[52px] w-full items-center justify-center rounded-md bg-surface-card px-space-24 text-label-md text-primary ${className}`}
      {...props}
    >
      {label}
    </button>
  );
}
