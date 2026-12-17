import type { Ref } from "react";

type InputFieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  ref?: Ref<HTMLInputElement>;
};

/** 제목 입력 칸. 입력 중에는 파란 테두리를 보인다. */
export function InputField({ label, value, placeholder, onChange, ref }: InputFieldProps) {
  return (
    <label className="flex flex-col gap-space-4 rounded-lg bg-surface-card px-space-20 py-space-16 focus-within:shadow-[inset_0_0_0_2px_var(--color-primary)]">
      <span className="text-caption-sm text-text-muted">{label}</span>
      <input
        ref={ref}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-title-md text-text-primary outline-none placeholder:text-text-muted"
      />
    </label>
  );
}
