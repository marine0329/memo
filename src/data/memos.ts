export const memoColors = ["blue", "green", "orange", "pink"] as const;
export type MemoColor = (typeof memoColors)[number];

/** 메모에 붙일 수 있는 분류 (작성 화면) */
export const memoCategories = ["업무", "개인", "아이디어"] as const;
/** 홈 필터 칩 */
export const categories = ["전체", ...memoCategories] as const;
export type Category = (typeof categories)[number];

/** 글 안의 한 조각. bold면 굵게 보인다. */
export type Span = { text: string; bold?: boolean };

/** heading = 제목(20px), subheading = 소제목(17px) */
export type Block =
  | { type: "heading"; text: string }
  | { type: "subheading"; text: string }
  | { type: "paragraph"; spans: Span[] }
  | { type: "list"; items: Span[][] };

/** Supabase에 저장되는 메모. 화면에 보이는 날짜 글자는 저장하지 않고 그릴 때 만든다. */
export type StoredMemo = {
  id: number;
  title: string;
  category: Exclude<Category, "전체">;
  color: MemoColor;
  pinned: boolean;
  /** 만든 시각(ms) */
  createdAt: number;
  body: Block[];
};

/** 전체 보기의 날짜 묶음 */
export const sections = ["오늘", "어제", "이번 주", "이전"] as const;
export type Section = (typeof sections)[number];

export type Memo = {
  id: number;
  title: string;
  preview: string;
  date: string;
  color: MemoColor;
  category: Exclude<Category, "전체">;
  pinned: boolean;
  /** 정렬 기준이 되는 시각(ms) */
  at: number;
  /** 전체 보기에서 속하는 날짜 묶음 */
  section: Section;
  /** 상세 화면에 보이는 작성 시각과 글자 수 줄 */
  createdAt: string;
  footer: string;
  body: Block[];
};
