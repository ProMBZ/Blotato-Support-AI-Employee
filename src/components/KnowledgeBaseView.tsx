import { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, MessageSquareText, Search } from 'lucide-react';
import {
  KNOWLEDGE_BASE_ARTICLES,
  searchKnowledgeBase,
} from '../shared/knowledgeBase.ts';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';

interface KnowledgeBaseViewProps {
  selectedArticleId: string | null;
  onSelectArticle: (id: string) => void;
  onAskAiAboutArticle: (articleTitle: string) => void;
}

const CATEGORIES = [
  'All',
  'Publishing & Scheduling',
  'Social Integrations',
  'Comment & DM Automation',
  'Analytics',
  'MCP & AI Agents',
  'Tiers & Quotas',
  'Webhooks & API',
];

export function KnowledgeBaseView({
  selectedArticleId,
  onSelectArticle,
  onAskAiAboutArticle,
}: KnowledgeBaseViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filteredArticles = useMemo(() => {
    if (!query.trim() && category === 'All') {
      return KNOWLEDGE_BASE_ARTICLES;
    }
    return searchKnowledgeBase(query, category).map((h) => h.article);
  }, [query, category]);

  const activeArticle = useMemo(() => {
    if (selectedArticleId) {
      const found = KNOWLEDGE_BASE_ARTICLES.find(
        (a) => a.id === selectedArticleId
      );
      if (found) return found;
    }
    return filteredArticles[0] ?? KNOWLEDGE_BASE_ARTICLES[0];
  }, [selectedArticleId, filteredArticles]);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-slate-50">
      {/* Search & Category Header */}
      <div className="border-b border-slate-200 bg-white px-4 py-6 sm:px-6 lg:px-10">
        <div className="mx-auto w-full max-w-7xl space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Knowledge Base
              </h1>
              <p className="mt-1 text-[13px] text-slate-500">
                Official Blotato documentation and internal engineering troubleshooting runbooks.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <label htmlFor="kb-search" className="sr-only">
                Search knowledge base articles
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="kb-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles, topics, tags..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-200/80 bg-slate-100/80 p-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Master-Detail Content */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-10">
        <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[340px_1fr]">
          {/* Article List */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] self-start">
            {filteredArticles.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-xs font-medium text-slate-800">
                  No knowledge articles matched "{query}".
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Try another search keyword or switch category to All.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredArticles.map((article) => {
                  const isSelected = activeArticle?.id === article.id;
                  return (
                    <button
                      key={article.id}
                      type="button"
                      onClick={() => onSelectArticle(article.id)}
                      className={`w-full px-4 py-3.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-indigo-50/70'
                          : 'bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span className={isSelected ? 'font-medium text-indigo-600' : ''}>
                          {article.category}
                        </span>
                        <span className="text-slate-400">{article.lastReviewed}</span>
                      </div>
                      <h3 className="mt-1 text-[13px] font-semibold text-slate-900">
                        {article.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {article.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Article Reader */}
          {activeArticle && (
            <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-medium text-indigo-600">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {activeArticle.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeArticle.lastReviewed}</span>
                  </div>
                  <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                    {activeArticle.title}
                  </h2>
                  <p className="text-[13px] text-slate-600">
                    {activeArticle.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onAskAiAboutArticle(activeArticle.title)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
                >
                  <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ask AI About This</span>
                </button>
              </div>

              <div className="py-5">
                <MarkdownRenderer content={activeArticle.content} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs text-slate-500">
                <div>
                  <span className="font-medium text-slate-700">Tags: </span>
                  <span>{activeArticle.tags.join(' · ')}</span>
                </div>
                <a
                  href={activeArticle.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-800 hover:underline whitespace-nowrap shrink-0"
                >
                  <span>{activeArticle.sourceLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
