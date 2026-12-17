import type { Block, Span } from "@/data/memos";

// 편집기(contentEditable)의 DOM과 저장용 Block[]을 서로 바꾼다.
//
// 편집기 안은 항상 "줄"의 나열이다. 줄 하나는 <div data-t="p|h2|h3|li"> 하나이고,
// 목록도 중첩 없이 data-t="li"인 줄이 이어진 것으로 표현한다.
// HTML 문자열은 저장하지 않고, 읽을 수 있는 것만 Block으로 만들기 때문에
// 붙여 넣은 낯선 태그나 속성은 저장되지 않는다.

export type LineType = "p" | "h2" | "h3" | "li";

export function lineTypeOf(el: Element): LineType {
  const t = (el as HTMLElement).dataset.t;
  return t === "h2" || t === "h3" || t === "li" ? t : "p";
}

export function createLine(type: LineType, content: Node[] = []): HTMLDivElement {
  const div = document.createElement("div");
  div.dataset.t = type;
  if (content.length) div.append(...content);
  else div.append(document.createElement("br")); // 빈 줄에도 커서가 놓이도록
  return div;
}

function pushSpan(out: Span[], text: string, bold: boolean) {
  const t = text.replace(/ /g, " ");
  if (!t) return;
  const last = out[out.length - 1];
  if (last && !!last.bold === bold) last.text += t;
  else out.push(bold ? { text: t, bold: true } : { text: t });
}

function inlineNode(node: Node, bold: boolean, out: Span[]) {
  if (node.nodeType === Node.TEXT_NODE) {
    pushSpan(out, node.textContent ?? "", bold);
  } else if (node instanceof HTMLElement && node.tagName !== "BR") {
    const isBold =
      bold ||
      node.tagName === "B" ||
      node.tagName === "STRONG" ||
      /^(bold|[6-9]00)$/.test(node.style.fontWeight);
    node.childNodes.forEach((child) => inlineNode(child, isBold, out));
  }
}

/** 앞뒤 공백을 다듬고, 남는 글이 없으면 빈 배열 */
function trimSpans(spans: Span[]): Span[] {
  const out = spans.map((s) => ({ ...s }));
  if (out.length) out[0].text = out[0].text.trimStart();
  if (out.length) out[out.length - 1].text = out[out.length - 1].text.trimEnd();
  return out.filter((s) => s.text !== "");
}

export function domToBlocks(root: HTMLElement): Block[] {
  const blocks: Block[] = [];
  let list: Span[][] | null = null;

  for (const node of Array.from(root.childNodes)) {
    let type: LineType = "p";
    const spans: Span[] = [];
    if (node instanceof HTMLElement) {
      type = lineTypeOf(node);
      inlineNode(node, false, spans);
    } else if (node.nodeType === Node.TEXT_NODE) {
      pushSpan(spans, node.textContent ?? "", false);
    } else {
      continue;
    }
    const trimmed = trimSpans(spans);

    if (type === "li") {
      if (!trimmed.length) continue;
      if (!list) {
        list = [];
        blocks.push({ type: "list", items: list });
      }
      list.push(trimmed);
      continue;
    }
    list = null; // 목록이 아닌 줄(빈 줄 포함)이 끼면 목록이 끊긴다
    if (!trimmed.length) continue;
    if (type === "p") blocks.push({ type: "paragraph", spans: trimmed });
    else
      blocks.push({
        type: type === "h2" ? "heading" : "subheading",
        text: trimmed.map((s) => s.text).join(""),
      });
  }
  return blocks;
}

function spanNodes(spans: Span[]) {
  return spans.map((s) => {
    if (!s.bold) return document.createTextNode(s.text);
    const b = document.createElement("b");
    b.textContent = s.text;
    return b;
  });
}

export function blocksToNodes(blocks: Block[]): HTMLElement[] {
  return blocks.flatMap((block) => {
    switch (block.type) {
      case "heading":
        return [createLine("h2", [document.createTextNode(block.text)])];
      case "subheading":
        return [createLine("h3", [document.createTextNode(block.text)])];
      case "paragraph":
        return [createLine("p", spanNodes(block.spans))];
      case "list":
        return block.items.map((item) => createLine("li", spanNodes(item)));
    }
  });
}
