export interface InlineToken {
  type: 'text' | 'bold' | 'italic' | 'code' | 'link';
  text: string;
  href?: string;
  children?: InlineToken[];
}

export type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2 | 3; tokens: InlineToken[] }
  | { type: 'paragraph'; tokens: InlineToken[] }
  | { type: 'list'; ordered: boolean; items: InlineToken[][] }
  | { type: 'code'; language: string; code: string }
  | { type: 'blockquote'; tokens: InlineToken[] }
  | { type: 'hr' };

export function isSafeUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('#kb:')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseInlineTokens(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern =
    /(\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let lastIndex = 0;

  for (const match of input.matchAll(pattern)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ type: 'text', text: input.slice(lastIndex, idx) });
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      const href = match[3];
      if (isSafeUrl(href)) {
        tokens.push({ type: 'link', text: match[2], href });
      } else {
        tokens.push({ type: 'text', text: match[2] });
      }
    } else if (match[4] !== undefined) {
      tokens.push({ type: 'code', text: match[4] });
    } else if (match[5] !== undefined) {
      const inner = match[5];
      if (inner.startsWith('`') && inner.endsWith('`') && inner.length > 2 && !inner.slice(1, -1).includes('`')) {
        tokens.push({ type: 'code', text: inner.slice(1, -1) });
      } else if (inner.includes('`')) {
        const subTokens: InlineToken[] = [];
        let subLast = 0;
        for (const codeMatch of inner.matchAll(/`([^`]+)`/g)) {
          const cIdx = codeMatch.index ?? 0;
          if (cIdx > subLast) {
            subTokens.push({ type: 'text', text: inner.slice(subLast, cIdx) });
          }
          subTokens.push({ type: 'code', text: codeMatch[1] });
          subLast = cIdx + codeMatch[0].length;
        }
        if (subLast < inner.length) {
          subTokens.push({ type: 'text', text: inner.slice(subLast) });
        }
        tokens.push({ type: 'bold', text: inner, children: subTokens });
      } else {
        tokens.push({ type: 'bold', text: inner });
      }
    } else if (match[6] !== undefined) {
      tokens.push({ type: 'italic', text: match[6] });
    }

    lastIndex = idx + match[0].length;
  }

  if (lastIndex < input.length) {
    tokens.push({ type: 'text', text: input.slice(lastIndex) });
  }

  return tokens;
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // Heading
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3;
      blocks.push({
        type: 'heading',
        level,
        tokens: parseInlineTokens(headingMatch[2]),
      });
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({
        type: 'blockquote',
        tokens: parseInlineTokens(quoteLines.join(' ')),
      });
      continue;
    }

    // Unordered or ordered list
    const isUnordered = /^[-*]\s+/.test(trimmed);
    const isOrdered = /^\d+\.\s+/.test(trimmed);
    if (isUnordered || isOrdered) {
      const items: InlineToken[][] = [];
      const itemRegex = isOrdered ? /^\d+\.\s+(.+)$/ : /^[-*]\s+(.+)$/;
      while (i < lines.length) {
        const currentTrimmed = lines[i].trim();
        const itemMatch = itemRegex.exec(currentTrimmed);
        if (!itemMatch) break;
        items.push(parseInlineTokens(itemMatch[1]));
        i++;
      }
      blocks.push({ type: 'list', ordered: isOrdered, items });
      continue;
    }

    // Paragraph (collect contiguous non-empty, non-block lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const pLine = lines[i];
      const pTrim = pLine.trim();
      if (
        !pTrim ||
        pTrim.startsWith('```') ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(pTrim) ||
        /^(#{1,3})\s+/.test(pTrim) ||
        pTrim.startsWith('>') ||
        /^[-*]\s+/.test(pTrim) ||
        /^\d+\.\s+/.test(pTrim)
      ) {
        break;
      }
      paraLines.push(pTrim);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        tokens: parseInlineTokens(paraLines.join(' ')),
      });
    } else {
      i++;
    }
  }

  return blocks;
}
