import React, { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import {
  type InlineToken,
  parseMarkdownBlocks,
} from '../shared/markdown.ts';

interface MarkdownRendererProps {
  content: string;
  onOpenKbArticle?: (articleId: string) => void;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div className="my-2.5 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/70 px-3 py-1.5 text-xs text-slate-500">
        <span className="font-mono">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900 whitespace-nowrap shrink-0"
          aria-label="Copy code snippet"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-slate-800">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInlineTokens(
  tokens: InlineToken[],
  onOpenKbArticle?: (articleId: string) => void
): React.ReactNode {
  return tokens.map((token, idx) => {
    if (token.type === 'bold') {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.children
            ? renderInlineTokens(token.children, onOpenKbArticle)
            : token.text}
        </strong>
      );
    }
    if (token.type === 'italic') {
      return (
        <em key={idx} className="italic text-slate-700">
          {token.text}
        </em>
      );
    }
    if (token.type === 'code') {
      return (
        <code
          key={idx}
          className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[12px] text-slate-800"
        >
          {token.text}
        </code>
      );
    }
    if (token.type === 'link' && token.href) {
      const kbMatch =
        token.href.startsWith('#kb:')
          ? token.href.slice(4)
          : token.href.includes('#kb-')
            ? `kb-${token.href.split('#kb-')[1]}`
            : null;
      if (kbMatch && onOpenKbArticle) {
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onOpenKbArticle(kbMatch)}
            className="inline font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 transition-colors hover:text-indigo-800"
          >
            {token.text}
          </button>
        );
      }
      return (
        <a
          key={idx}
          href={token.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 transition-colors hover:text-indigo-800"
        >
          <span>{token.text}</span>
          <ExternalLink className="inline h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      );
    }
    return <React.Fragment key={idx}>{token.text}</React.Fragment>;
  });
}

export function MarkdownRenderer({
  content,
  onOpenKbArticle,
}: MarkdownRendererProps) {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className="space-y-2.5 text-[14px] leading-relaxed text-slate-700">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          if (block.level === 1) {
            return (
              <h2
                key={index}
                className="pt-1 text-base font-semibold text-slate-900"
              >
                {renderInlineTokens(block.tokens, onOpenKbArticle)}
              </h2>
            );
          }
          if (block.level === 2) {
            return (
              <h3
                key={index}
                className="pt-1 text-[15px] font-semibold text-slate-900"
              >
                {renderInlineTokens(block.tokens, onOpenKbArticle)}
              </h3>
            );
          }
          return (
            <h4
              key={index}
              className="pt-0.5 text-sm font-semibold text-slate-900"
            >
              {renderInlineTokens(block.tokens, onOpenKbArticle)}
            </h4>
          );
        }

        if (block.type === 'code') {
          return (
            <CodeBlock
              key={index}
              language={block.language}
              code={block.code}
            />
          );
        }

        if (block.type === 'hr') {
          return <hr key={index} className="my-3 border-slate-200" />;
        }

        if (block.type === 'blockquote') {
          return (
            <blockquote
              key={index}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600"
            >
              {renderInlineTokens(block.tokens, onOpenKbArticle)}
            </blockquote>
          );
        }

        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag
              key={index}
              className={
                block.ordered
                  ? 'list-decimal space-y-1 pl-5'
                  : 'list-disc space-y-1 pl-5'
              }
            >
              {block.items.map((itemTokens, itemIdx) => (
                <li key={itemIdx} className="pl-0.5">
                  {renderInlineTokens(itemTokens, onOpenKbArticle)}
                </li>
              ))}
            </ListTag>
          );
        }

        return (
          <p key={index}>
            {renderInlineTokens(block.tokens, onOpenKbArticle)}
          </p>
        );
      })}
    </div>
  );
}
