/** Tight box around every visible letter in `el`, in page coordinates. */
export function glyphRects(el: Element): DOMRect[] {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return [];
  const style = getComputedStyle(el);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const line = ctx.measureText("x");
  const ascent = line.fontBoundingBoxAscent;
  const content = ascent + line.fontBoundingBoxDescent;

  const rects: DOMRect[] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      range.setStart(walker.currentNode, i);
      range.setEnd(walker.currentNode, i + 1);
      const box = range.getBoundingClientRect();
      if (!box.width) continue;
      const m = ctx.measureText(text[i]);
      const baseline = box.top + (box.height - content) / 2 + ascent;
      rects.push(
        new DOMRect(
          box.left + window.scrollX,
          baseline - m.actualBoundingBoxAscent + window.scrollY,
          box.width,
          m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
        )
      );
    }
  }
  return rects;
}
