"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type { Block } from "@/data/memos";
import {
  blocksToNodes,
  createLine,
  domToBlocks,
  lineTypeOf,
  type LineType,
} from "@/lib/editorDom";

export type RichEditorHandle = {
  getBlocks: () => Block[];
};

type RichEditorProps = {
  initialBlocks?: Block[];
  onChange?: () => void;
  ref?: Ref<RichEditorHandle>;
};

type Active = { bold: boolean; line: LineType };
const initialActive: Active = { bold: false, line: "p" };

// ---- 줄 다루기 ----
// 편집기 안은 <div data-t="p|h2|h3|li"> 줄의 나열이다. (src/lib/editorDom.ts)

/** 커서가 있는 줄 */
function currentLine(root: HTMLElement): HTMLElement | null {
  const sel = document.getSelection();
  const anchor = sel?.anchorNode;
  if (!sel || !anchor || !root.contains(anchor)) return null;
  if (anchor === root) {
    const el = root.children[Math.min(sel.anchorOffset, root.children.length - 1)];
    return el instanceof HTMLElement ? el : null;
  }
  let n: Node | null = anchor;
  while (n && n.parentNode !== root) n = n.parentNode;
  return n instanceof HTMLElement ? n : null;
}

/** 선택한 범위에 걸친 줄들 */
function selectedLines(root: HTMLElement): HTMLElement[] {
  const sel = document.getSelection();
  if (!sel?.rangeCount) return [];
  const range = sel.getRangeAt(0);
  return Array.from(root.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement && range.intersectsNode(el),
  );
}

function setCaretStart(node: Node) {
  const sel = document.getSelection();
  if (!sel) return;
  const range = document.createRange();
  range.selectNodeContents(node);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

/** 커서 위치에서 줄을 나눈다. 빈 목록 줄에서는 목록을 끝낸다. */
function splitLine(root: HTMLElement) {
  const sel = document.getSelection();
  if (!sel?.rangeCount) return;
  const range = sel.getRangeAt(0);
  if (!range.collapsed) range.deleteContents();
  const line = currentLine(root);
  if (!line) return;

  const type = lineTypeOf(line);
  if (type === "li" && (line.textContent ?? "") === "") {
    line.dataset.t = "p";
    return;
  }

  const tail = document.createRange();
  tail.selectNodeContents(line);
  tail.setStart(range.startContainer, range.startOffset);
  const rest = tail.extractContents();
  const restNodes = (rest.textContent ?? "") === "" ? [] : Array.from(rest.childNodes);
  if ((line.textContent ?? "") === "") line.replaceChildren(document.createElement("br"));

  const next = createLine(type === "li" ? "li" : "p", restNodes);
  line.after(next);
  setCaretStart(next);
}

function atLineStart(line: HTMLElement) {
  const sel = document.getSelection();
  if (!sel?.rangeCount || !sel.isCollapsed) return false;
  const range = sel.getRangeAt(0);
  const before = document.createRange();
  before.selectNodeContents(line);
  before.setEnd(range.startContainer, range.startOffset);
  return before.toString() === "";
}

function isEmptyEditor(root: HTMLElement) {
  const first = root.children[0];
  return (
    root.children.length <= 1 &&
    (root.textContent ?? "") === "" &&
    (!first || lineTypeOf(first) === "p")
  );
}

function FormatButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      // 눌러도 글 선택이 풀리지 않게 한다
      onMouseDown={(e) => e.preventDefault()}
      onClick={onPress}
      className={`flex h-9 items-center justify-center rounded-sm px-space-12 text-label-md ${
        active ? "bg-label-blue-soft text-primary" : "text-text-secondary"
      }`}
    >
      {label}
    </button>
  );
}

/** 굵게(B) · 제목 · 소제목 · 목록을 지원하는 간단한 편집기 */
export function RichEditor({ initialBlocks, onChange, ref }: RichEditorProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const initialRef = useRef(initialBlocks);
  const onChangeRef = useRef(onChange);
  const [active, setActive] = useState<Active>(initialActive);
  const [empty, setEmpty] = useState(() => !initialBlocks?.length);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useImperativeHandle(ref, () => ({
    getBlocks: () => (rootRef.current ? domToBlocks(rootRef.current) : []),
  }));

  const refreshActive = () => {
    const root = rootRef.current;
    const line = root && currentLine(root);
    if (!root || !line) {
      setActive((prev) => (prev === initialActive ? prev : initialActive));
      return;
    }
    const type = lineTypeOf(line);
    const bold = (type === "p" || type === "li") && document.queryCommandState("bold");
    setActive((prev) => (prev.bold === bold && prev.line === type ? prev : { bold, line: type }));
  };

  const changed = () => {
    const root = rootRef.current;
    if (!root) return;
    if (!root.firstChild) {
      const line = createLine("p");
      root.append(line);
      setCaretStart(line);
    }
    setEmpty(isEmptyEditor(root));
    refreshActive();
    onChangeRef.current?.();
  };

  // 처음 내용을 채우고, 줄 나누기·지우기를 직접 처리한다
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const initial = initialRef.current;
    root.replaceChildren(...(initial?.length ? blocksToNodes(initial) : [createLine("p")]));

    const onBeforeInput = (e: InputEvent) => {
      if (e.inputType === "insertParagraph" || e.inputType === "insertLineBreak") {
        e.preventDefault();
        splitLine(root);
        changed();
      } else if (e.inputType === "deleteContentBackward") {
        // 제목·목록 줄의 맨 앞에서 지우면 일반 글로 되돌린다
        const line = currentLine(root);
        if (line && lineTypeOf(line) !== "p" && atLineStart(line)) {
          e.preventDefault();
          line.dataset.t = "p";
          changed();
        }
      }
    };
    root.addEventListener("beforeinput", onBeforeInput);
    document.addEventListener("selectionchange", refreshActive);
    return () => {
      root.removeEventListener("beforeinput", onBeforeInput);
      document.removeEventListener("selectionchange", refreshActive);
    };
    // 처음 한 번만 설정한다. changed·refreshActive는 ref와 setState만 쓴다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = (fn: (root: HTMLElement) => void) => {
    const root = rootRef.current;
    if (!root) return;
    root.focus();
    // 한 번도 눌러 본 적 없으면 첫 줄 맨 앞에서 시작한다
    if (!currentLine(root) && root.firstElementChild) setCaretStart(root.firstElementChild);
    fn(root);
    changed();
  };

  /** 선택한 줄들을 해당 종류로. 이미 모두 그 종류면 일반 글로 되돌린다. */
  const setLineType = (type: Exclude<LineType, "p">) =>
    run((root) => {
      const lines = selectedLines(root);
      const target = lines.every((l) => lineTypeOf(l) === type) ? "p" : type;
      lines.forEach((l) => (l.dataset.t = target));
    });

  const toggleBold = () =>
    run(() => {
      const line = rootRef.current && currentLine(rootRef.current);
      if (line && (lineTypeOf(line) === "h2" || lineTypeOf(line) === "h3")) return;
      document.execCommand("bold");
    });

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border-2 border-transparent bg-surface-card focus-within:border-primary">
      <div className="flex h-[52px] items-center gap-space-4 px-space-12">
        <FormatButton label="B" active={active.bold} onPress={toggleBold} />
        <FormatButton label="제목" active={active.line === "h2"} onPress={() => setLineType("h2")} />
        <FormatButton label="소제목" active={active.line === "h3"} onPress={() => setLineType("h3")} />
        <FormatButton label="목록" active={active.line === "li"} onPress={() => setLineType("li")} />
      </div>
      <hr className="h-px border-0 bg-border-default" />
      <div className="relative">
        {empty && (
          <span className="pointer-events-none absolute left-space-20 top-space-16 text-body-md text-text-muted">
            내용을 입력하세요
          </span>
        )}
        <div
          ref={rootRef}
          contentEditable
          role="textbox"
          aria-multiline="true"
          aria-label="메모 내용"
          spellCheck={false}
          onInput={changed}
          onPaste={(e) => {
            // 서식 없이 글자만 붙여 넣는다
            e.preventDefault();
            const root = rootRef.current;
            if (!root) return;
            const lines = e.clipboardData.getData("text/plain").replace(/\r\n?/g, "\n").split("\n");
            lines.forEach((text, i) => {
              if (i > 0) splitLine(root);
              if (text) document.execCommand("insertText", false, text);
            });
            changed();
          }}
          onDrop={(e) => e.preventDefault()}
          className={[
            "min-h-[160px] px-space-20 py-space-16 text-body-md text-text-secondary outline-none",
            "[&>*+*]:mt-space-8 [&>[data-t=li]+[data-t=li]]:mt-space-4",
            "[&>[data-t=h2]]:text-title-lg [&>[data-t=h2]]:text-text-primary",
            "[&>[data-t=h3]]:text-title-md [&>[data-t=h3]]:text-text-primary",
            "[&_b]:font-bold [&_b]:text-text-primary",
            "[&>[data-t=li]]:relative [&>[data-t=li]]:pl-space-16",
            "[&>[data-t=li]]:before:absolute [&>[data-t=li]]:before:left-0 [&>[data-t=li]]:before:content-['•']",
          ].join(" ")}
        />
      </div>
    </div>
  );
}
