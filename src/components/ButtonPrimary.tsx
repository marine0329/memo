import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { Icon } from "./Icon";

const base =
  "flex h-14 w-full items-center justify-center gap-space-8 rounded-md bg-primary px-space-24 text-button-md text-text-on-primary";

type ButtonPrimaryProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  icon?: boolean;
};

export function ButtonPrimary({
  label,
  icon = false,
  className = "",
  ...props
}: ButtonPrimaryProps) {
  return (
    <button type="button" className={`${base} ${className}`} {...props}>
      {icon && <Icon name="plus" size={20} />}
      {label}
    </button>
  );
}

/** 다른 화면으로 가는 주 버튼 (예: 새 메모 쓰기) */
export function ButtonPrimaryLink({
  label,
  icon = false,
  ...props
}: ComponentProps<typeof Link> & { label: string; icon?: boolean }) {
  return (
    <Link className={base} {...props}>
      {icon && <Icon name="plus" size={20} />}
      {label}
    </Link>
  );
}
