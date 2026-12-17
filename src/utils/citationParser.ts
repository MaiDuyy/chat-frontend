/**
 * Citation Parser & Preprocessor for AI Chat (Inline Citations & Tags)
 * Derived from WeKnora's citationMarkdown.ts
 */

export interface InlineCitationItem {
  index: number;
  doc?: string;
  chunk?: string;
  url?: string;
  title?: string;
  type: 'kb' | 'web';
}

export interface ParsedInlineCitationResult {
  cleanContent: string;
  items: InlineCitationItem[];
}

const ATTRIBUTE_REGEX = /([\w-]+)\s*=\s*"([^"]*)"/g;

export function stripIncompleteCitationTag(content: string): string {
  if (!content) return content;

  const start = content.lastIndexOf('<');
  if (start < 0) return content;

  const tail = content.slice(start);
  if (tail.includes('>')) return content;

  const isCitationPrefix =
    tail === '<' ||
    /^<k(?:b(?:\s[\s\S]*)?)?$/i.test(tail) ||
    /^<w(?:e(?:b(?:\s[\s\S]*)?)?)?$/i.test(tail);

  return isCitationPrefix ? content.slice(0, start) : content;
}

function parseTagAttributes(attrString: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  if (!attrString) return attributes;

  ATTRIBUTE_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = ATTRIBUTE_REGEX.exec(attrString)) !== null) {
    attributes[match[1]] = match[2];
  }
  return attributes;
}

export function parseInlineCitations(content: string): ParsedInlineCitationResult {
  if (!content) return { cleanContent: '', items: [] };

  const items: InlineCitationItem[] = [];
  const tagRegex = /<(kb|web)\b([^>]*?)\s*\/?>/gi;

  let currentIndex = 1;
  const cleanContent = content.replace(tagRegex, (_fullMatch, tagName, attrString) => {
    const attrs = parseTagAttributes(attrString);
    const itemIndex = currentIndex++;

    const item: InlineCitationItem = {
      index: itemIndex,
      type: tagName.toLowerCase() as 'kb' | 'web',
    };
    if (attrs.doc || attrs.title) item.doc = attrs.doc || attrs.title;
    if (attrs.chunk || attrs.id) item.chunk = attrs.chunk || attrs.id;
    if (attrs.url) item.url = attrs.url;
    if (attrs.title) item.title = attrs.title;

    items.push(item);

    return ` [${itemIndex}]`;
  });

  return {
    cleanContent,
    items,
  };
}
