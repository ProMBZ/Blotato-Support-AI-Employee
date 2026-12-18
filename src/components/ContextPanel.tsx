import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Search,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import {
  DEMO_ACCOUNTS,
  DEMO_TIER_LIMITS,
} from '../shared/demoData.ts';
import {
  KNOWLEDGE_BASE_ARTICLES,
  searchKnowledgeBase,
} from '../shared/knowledgeBase.ts';
import type {
  AgentActivityEvent,
  ConversationContext,
} from '../shared/types.ts';
import { GENERATED_ASSETS } from '../utils/assets.ts';
import { SafeImage } from './SafeImage.tsx';

interface ContextPanelProps {
  isOpen: boolean;
  context: ConversationContext;
  activities: AgentActivityEvent[];
  onOpenKbArticle: (articleId: string) => void;
  onInspectAccount: (accountId: string) => void;
  onOpenActivityLogs: () => void;
  onClose: () => void;
}

function PanelSections({
  context,
  activities,
  onOpenKbArticle,
  onInspectAccount,
  onOpenActivityLogs,
}: {
  context: ConversationContext;
  activities: AgentActivityEvent[];
  onOpenKbArticle: (articleId: string) => void;
  onInspectAccount: (accountId: string) => void;
  onOpenActivityLogs: () => void;
}) {
  const [kbQuery, setKbQuery] = useState('');
  const [previewAccountId, setPreviewAccountId] = useState<string>('');

  const effectiveAccountId = context.accountId ?? (previewAccountId || null);

  const accountRecord = effectiveAccountId
    ? DEMO_ACCOUNTS.find((a) => a.accountId === effectiveAccountId)
    : undefined;
  const tierRecord = effectiveAccountId
    ? DEMO_TIER_LIMITS.find((t) => t.accountId === effectiveAccountId)
    : undefined;

  const platformsToShow =
    context.accountId && context.connectedPlatforms.length > 0
      ? context.connectedPlatforms
      : accountRecord?.platforms ?? [];

  const citedIds = useMemo(
    () => new Set(context.retrievedArticles.map((a) => a.id)),
    [context.retrievedArticles]
  );

  const visibleKbArticles = useMemo(() => {
    const q = kbQuery.trim();
    if (q.length > 0) {
      return searchKnowledgeBase(q).map((h) => ({
        id: h.article.id,
        title: h.article.title,
        category: h.article.category,
        isCited: citedIds.has(h.article.id),
      }));
    }
    if (context.retrievedArticles.length > 0) {
      return context.retrievedArticles.map((art) => ({
        id: art.id,
        title: art.title,
        category: art.category,
        isCited: true,
      }));
    }
    return KNOWLEDGE_BASE_ARTICLES.slice(0, 4).map((art) => ({
      id: art.id,
      title: art.title,
      category: art.category,
      isCited: false,
    }));
  }, [kbQuery, context.retrievedArticles, citedIds]);

  return (
    <div className="divide-y divide-slate-200">
      {/* Customer Account & Plan Details */}
      <section className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-slate-900">Customer</h2>
          <label htmlFor="context-account-switcher" className="sr-only">
            Select customer account to inspect
          </label>
          <select
            id="context-account-switcher"
            value={effectiveAccountId ?? ''}
            onChange={(e) => setPreviewAccountId(e.target.value)}
            className="h-7 max-w-[160px] truncate rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-700 hover:border-slate-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Select account...</option>
            {DEMO_ACCOUNTS.map((acc) => (
              <option key={acc.accountId} value={acc.accountId}>
                {acc.accountId}
              </option>
            ))}
          </select>
        </div>

        {accountRecord && (
          <div className="mt-3 flex items-center justify-between gap-2.5 border-b border-slate-100 pb-3">
            <div className="flex min-w-0 items-center gap-2.5">
              {accountRecord.accountId === 'mayalin_studio' ? (
                <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <SafeImage
                    src={GENERATED_ASSETS.customerMayaAvatar}
                    alt={accountRecord.displayName}
                    className="h-full w-full object-cover"
                    fallback={
                      <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-indigo-700">
                        ML
                      </div>
                    }
                  />
                </div>
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-semibold text-indigo-700">
                  {accountRecord.accountId === 'northstar_ops'
                    ? 'NS'
                    : accountRecord.accountId === 'veloce_labs'
                      ? 'VL'
                      : 'SC'}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {accountRecord.displayName}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {tierRecord?.tierName ?? accountRecord.planLabel}
                </p>
              </div>
            </div>

            {!context.accountId && (
              <button
                type="button"
                onClick={() => onInspectAccount(accountRecord.accountId)}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-2.5 text-[11px] font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
              >
                <span>Check</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>
        )}

        <dl className="mt-3 space-y-2 text-xs">
          {tierRecord && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500">API Rate Usage</dt>
              <dd
                className={`font-mono tabular-nums font-medium ${
                  tierRecord.apiCurrentRpm > tierRecord.apiRateLimitRpm
                    ? 'text-red-700'
                    : 'text-slate-800'
                }`}
              >
                {tierRecord.apiCurrentRpm} / {tierRecord.apiRateLimitRpm} rpm
              </dd>
            </div>
          )}
          <div className="flex items-start justify-between gap-2">
            <dt className="shrink-0 text-slate-500">Topic</dt>
            <dd className="line-clamp-2 text-right font-medium text-slate-800">
              {context.currentIssue}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Priority</dt>
            <dd
              className={`font-medium ${
                context.priority === 'Urgent' || context.priority === 'High'
                  ? 'text-amber-700'
                  : 'text-slate-800'
              }`}
            >
              {context.priority}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Handling</dt>
            <dd
              className={`inline-flex items-center gap-1 font-medium ${
                context.escalationRecommended ? 'text-amber-700' : 'text-slate-700'
              }`}
            >
              {context.escalationRecommended ? (
                <>
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Needs review</span>
                </>
              ) : (
                <>
                  <UserCheck className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Standard</span>
                </>
              )}
            </dd>
          </div>
        </dl>

        {platformsToShow.length > 0 && (
          <div className="mt-3 border-t border-slate-100 pt-2.5">
            <p className="text-[11px] font-medium text-slate-500">
              Connected Channels
            </p>
            <ul className="mt-2 space-y-1.5">
              {platformsToShow.map((plat) => {
                const isHealthy = plat.status === 'Connected';
                const needsReauth = plat.status === 'Re-auth Required';
                return (
                  <li
                    key={plat.platform}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="font-medium text-slate-800">
                      {plat.platform}
                      {plat.handle ? (
                        <span className="ml-1 font-normal text-slate-400">
                          {plat.handle}
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isHealthy
                          ? 'text-emerald-700'
                          : needsReauth
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {plat.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      {/* Help Guides */}
      <section className="p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-900">Help Guides</h2>
          <span className="text-[11px] text-slate-400">
            {context.retrievedArticles.length > 0
              ? `${context.retrievedArticles.length} referenced`
              : `${KNOWLEDGE_BASE_ARTICLES.length} articles`}
          </span>
        </div>

        <div className="relative mt-2.5">
          <label htmlFor="context-kb-search" className="sr-only">
            Search help guides
          </label>
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="context-kb-search"
            type="search"
            value={kbQuery}
            onChange={(e) => setKbQuery(e.target.value)}
            placeholder="Search help guides..."
            className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-8 pr-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        {visibleKbArticles.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">
            No guides matched "{kbQuery}".
          </p>
        ) : (
          <ul className="mt-2.5 divide-y divide-slate-100">
            {visibleKbArticles.map((art) => (
              <li key={art.id} className="py-2">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenKbArticle(art.id)}
                    className="inline-flex items-start gap-1.5 text-left text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline"
                  >
                    <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{art.title}</span>
                  </button>
                  {art.isCited && (
                    <span className="shrink-0 text-[10px] font-medium text-emerald-700">
                      Used
                    </span>
                  )}
                </div>
                <p className="mt-0.5 pl-5 text-[10px] text-slate-400">
                  {art.category}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Activity Link */}
      <section className="p-4">
        <button
          type="button"
          onClick={onOpenActivityLogs}
          className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30 hover:text-indigo-700"
        >
          <span className="inline-flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            <span>View Activity History</span>
          </span>
          <span className="font-mono text-[11px] tabular-nums text-slate-500">
            {activities.length}
          </span>
        </button>
      </section>
    </div>
  );
}

export function ContextPanel({
  isOpen,
  context,
  activities,
  onOpenKbArticle,
  onInspectAccount,
  onOpenActivityLogs,
  onClose,
}: ContextPanelProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className="hidden w-[320px] shrink-0 flex-col overflow-y-auto border-l border-slate-200 bg-white lg:flex"
        aria-label="Customer details and help guides"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <span className="text-xs font-semibold text-slate-900">
            Customer Details
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Hide customer details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <PanelSections
            context={context}
            activities={activities}
            onOpenKbArticle={onOpenKbArticle}
            onInspectAccount={onInspectAccount}
            onOpenActivityLogs={onOpenActivityLogs}
          />
        </div>
      </aside>

      {/* Mobile & Tablet slide-over drawer */}
      <div
        className="fixed inset-0 z-50 flex justify-end lg:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Customer details and help guides"
      >
        <div
          className="fixed inset-0 bg-slate-900/25 backdrop-blur-[1px]"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside className="relative z-10 flex h-full w-[320px] max-w-[90vw] flex-col bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <span className="text-xs font-semibold text-slate-900">
              Customer Details
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Close customer details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <PanelSections
              context={context}
              activities={activities}
              onOpenKbArticle={(id) => {
                onOpenKbArticle(id);
                onClose();
              }}
              onInspectAccount={(id) => {
                onInspectAccount(id);
                onClose();
              }}
              onOpenActivityLogs={() => {
                onOpenActivityLogs();
                onClose();
              }}
            />
          </div>
        </aside>
      </div>
    </>
  );
}
