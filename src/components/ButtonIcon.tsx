import Link from "next/link";
import type { ComponentProps } from "react";

const base = "flex size-10 items-center justify-center rounded-sm";

/** 40×40 누르는 영역 가운데에 아이콘을 두는 버튼. 아이콘 색은 글자색이고, 기본은 text-primary가 아닌 본문색이다. */
export function ButtonIcon({
  active = false,
  ...props
}: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      className={`${base} ${active ? "text-primary" : "text-text-primary"}`}
      {...props}
    />
  );
}

/** 다른 화면으로 가는 아이콘 버튼 (예: 뒤로가기) */
export function LinkIcon(props: ComponentProps<typeof Link>) {
  return <Link className={`${base} text-text-primary`} {...props} />;
}
