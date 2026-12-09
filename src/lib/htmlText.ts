// Spacing repair for user-written blog HTML. Content pasted from docs often drops the space
// after a bold lead-in ("The Pointer</strong>Use your finger"), between sentences
// ("pressure.If") or between blocks ("10 daysPreparing"). Kept free of page imports so both
// /blog and /blog/:id can use it without pulling in each other's chunk.

const BLOCK_SELECTOR =
  "p,div,h1,h2,h3,h4,h5,h6,li,ul,ol,dl,dt,dd,blockquote,pre,section,article,aside,header,footer,figure,figcaption,table,caption,tr,td,th,hr,br";
const INLINE_SELECTOR = "strong,b,em,i,u,s,mark,span,a,code,sub,sup,small";
const BEFORE_EDGE = /[\p{L}\p{N}.,;:!?)"”’]$/u;
const UPPER_START = /^["“]?\p{Lu}/u;
const GLUED_SENTENCE = /(\p{Ll}[.!?])(\p{Lu})/gu;

/** Space at inline-element edges only before an upper-case letter, so "<b>un</b>believable" stays whole. */
const spaceInlineEdges = (root: ParentNode) => {
  root.querySelectorAll(INLINE_SELECTOR).forEach((el) => {
    const own = el.textContent ?? "";
    const prev = el.previousSibling?.textContent ?? "";
    const next = el.nextSibling?.textContent ?? "";
    if (prev && own && BEFORE_EDGE.test(prev) && UPPER_START.test(own)) el.before(" ");
    if (own && next && BEFORE_EDGE.test(own) && UPPER_START.test(next)) el.after(" ");
  });
};

/** Parsed body with word spacing repaired. DOMParser never runs scripts or loads images. */
export const parseSpaced = (html: string) => {
  const { body } = new DOMParser().parseFromString(html || "", "text/html");
  body.querySelectorAll("script,style,template,noscript").forEach((el) => el.remove());
  spaceInlineEdges(body);
  const walker = body.ownerDocument.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.textContent && !n.parentElement?.closest("pre,code")) n.textContent = n.textContent.replace(GLUED_SENTENCE, "$1 $2");
  }
  return body;
};

/** Plain text of an HTML string, with a space after every block so paragraphs don't run together. */
export const htmlToText = (html: string): string => {
  const body = parseSpaced(html);
  body.querySelectorAll(BLOCK_SELECTOR).forEach((el) => el.after(body.ownerDocument.createTextNode(" ")));
  return (body.textContent ?? "").replace(/\s+/g, " ").trim();
};
