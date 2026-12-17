type IconName =
  | "plus"
  | "note"
  | "pin"
  | "pin-lg"
  | "chevron-right"
  | "chevron-left"
  | "share"
  | "more"
  | "search"
  | "chevron-down";

type IconProps = {
  name: IconName;
  /** Figma 원본 크기(px) */
  size: number;
  className?: string;
};

/**
 * public/icons의 SVG 모양을 마스크로 쓰고 색은 글자색(currentColor)을 따른다.
 * 색을 바꾸려면 부모나 이 요소에 text-* 클래스를 준다.
 */
export function Icon({ name, size, className = "" }: IconProps) {
  const url = `url(/icons/${name}.svg)`;
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        width: size,
        height: size,
        maskImage: url,
        maskSize: "100% 100%",
        maskRepeat: "no-repeat",
        WebkitMaskImage: url,
        WebkitMaskSize: "100% 100%",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  );
}
