import { Icon } from "./Icon";

type SearchInputProps = {
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
};

/** 검색 칸. 입력하는 즉시 값이 바뀐다. */
export function SearchInput({ value, placeholder = "제목이나 내용으로 찾기", onChange }: SearchInputProps) {
  return (
    <label className="flex h-12 items-center gap-space-8 rounded-md bg-surface-card px-space-16 focus-within:shadow-[inset_0_0_0_2px_var(--color-primary)]">
      <Icon name="search" size={20} className="text-text-muted" />
      <input
        type="text"
        aria-label="메모 검색"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-body-md text-text-primary outline-none placeholder:text-text-muted"
      />
    </label>
  );
}
