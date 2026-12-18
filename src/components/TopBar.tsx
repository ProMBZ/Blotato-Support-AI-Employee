import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BookOpen,
  Menu,
  Search,
  Ticket,
  User,
  Wrench,
  X,
} from 'lucide-react';
import {
  DEMO_ACCOUNTS,
  DEMO_PUBLISHING_JOBS,
} from '../shared/demoData.ts';
import {
  KNOWLEDGE_BASE_ARTICLES,
  searchKnowledgeBase,
} from '../shared/knowledgeBase.ts';
import type {
  GeminiHealthStatus,
  NavPage,
  SupportTicket,
} from '../shared/types.ts';
import { GENERATED_ASSETS } from '../utils/assets.ts';
import { SafeImage } from './SafeImage.tsx';

interface TopBarProps {
  activePage: NavPage;
  geminiStatus: GeminiHealthStatus;
  tickets: SupportTicket[];
  openTicketCount: number;
  activityCount: number;
  onNavigate: (page: NavPage) => void;
  onSelectTicketFromSearch: (ticketId: string) => void;
  onSelectArticleFromSearch: (articleId: string) => void;
  onInvestigateFromSearch: (prompt: string) => void;
  onToggleContextPanel?: () => void;
  contextPanelOpen?: boolean;
  onResetDemoData: () => void;
}

const NAV_TABS: Array<{ id: NavPage; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'workspace', label: 'AI Support' },
  { id: 'tickets', label: 'Tickets' },
];

const SECONDARY_TABS: Array<{ id: NavPage; label: string }> = [
  { id: 'knowledge', label: 'Knowledge Base' },
  { id: 'tools', label: 'Tools & Macros' },
  { id: 'activity', label: 'Activity Logs' },
  { id: 'settings', label: 'Settings' },
];

export function TopBar({
  activePage,
  geminiStatus,
  tickets,
  openTicketCount,
  activityCount,
  onNavigate,
  onSelectTicketFromSearch,
  onSelectArticleFromSearch,
  onInvestigateFromSearch,
  onToggleContextPanel,
  contextPanelOpen,
  onResetDemoData,
}: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const blurTimer = useRef<number | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileMenuOpen]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) {
      return { articles: [], tickets: [], jobs: [], accounts: [] };
    }
    const articles = searchKnowledgeBase(q).slice(0, 3).map((h) => h.article);
    const matchingTickets = tickets
      .filter((t) =>
        `${t.id} ${t.subject} ${t.customer} ${t.category}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 3);
    const matchingJobs = DEMO_PUBLISHING_JOBS.filter((j) =>
      `${j.jobId} ${j.accountId} ${j.platform} ${j.errorCode ?? ''}`
        .toLowerCase()
        .includes(q)
    ).slice(0, 3);
    const matchingAccounts = DEMO_ACCOUNTS.filter((a) =>
      `${a.accountId} ${a.displayName} ${a.planLabel}`
        .toLowerCase()
        .includes(q)
    ).slice(0, 2);

    return {
      articles,
      tickets: matchingTickets,
      jobs: matchingJobs,
      accounts: matchingAccounts,
    };
  }, [searchQuery, tickets]);

  const hasResults =
    searchResults.articles.length > 0 ||
    searchResults.tickets.length > 0 ||
    searchResults.jobs.length > 0 ||
    searchResults.accounts.length > 0;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 lg:px-8">
        {/* Left: Brand + Horizontal Navigation */}
        <div className="flex min-w-0 items-center gap-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('overview')}
              className="flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
            >
              <span className="h-7 w-7 shrink-0 overflow-hidden rounded-lg bg-white">
                <SafeImage
                  src={GENERATED_ASSETS.blotatoLogo}
                  alt="Blotato official logo"
                  className="h-full w-full object-contain"
                  fallback={
                    <span className="flex h-full w-full items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                      B
                    </span>
                  }
                />
              </span>
              <span className="whitespace-nowrap text-[15px] tracking-tight text-slate-900">
                <span className="font-semibold">Blotato</span>{' '}
                <span className="font-normal text-slate-500">Support</span>
              </span>
            </button>
          </div>

          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="Main navigation"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activePage === tab.id;
              const badge =
                tab.id === 'tickets' && openTicketCount > 0
                  ? openTicketCount
                  : null;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigate(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  {badge !== null && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? 'text-indigo-500' : 'text-slate-400'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Search + Gemini Status + Context (on small screens) + Operator */}
        <div className="flex shrink-0 items-center gap-2.5">
          {/* Compact Search */}
          <div className="relative hidden w-56 xl:block 2xl:w-64">
            <label htmlFor="global-workspace-search" className="sr-only">
              Search knowledge base, tickets, jobs, or customer accounts
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="global-workspace-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => {
                  if (blurTimer.current) window.clearTimeout(blurTimer.current);
                  setSearchOpen(true);
                }}
                onBlur={() => {
                  blurTimer.current = window.setTimeout(
                    () => setSearchOpen(false),
                    180
                  );
                }}
                placeholder="Search jobs, tickets, guides..."
                className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-8 pr-2.5 text-xs text-slate-800 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            {searchOpen && searchQuery.trim().length >= 2 && (
              <div className="absolute right-0 top-9 z-40 w-80 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                {!hasResults ? (
                  <p className="px-3 py-2 text-xs text-slate-500">
                    No records matched "{searchQuery}".
                  </p>
                ) : (
                  <div className="space-y-2">
                    {searchResults.jobs.length > 0 && (
                      <div>
                        <p className="px-2 py-1 text-[11px] font-medium text-slate-400">
                          Publishing Jobs
                        </p>
                        {searchResults.jobs.map((job) => (
                          <button
                            key={job.jobId}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              onInvestigateFromSearch(
                                `Please inspect publishing job ${job.jobId} for account ${job.accountId}.`
                              );
                              setSearchOpen(false);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-slate-50"
                          >
                            <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">
                                <span className="font-mono">{job.jobId}</span> ·{' '}
                                {job.platform} ({job.status})
                              </p>
                              <p className="truncate text-[11px] text-slate-500">
                                {job.accountId} · Inspect in AI Workspace
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.accounts.length > 0 && (
                      <div className="border-t border-slate-100 pt-1">
                        <p className="px-2 py-1 text-[11px] font-medium text-slate-400">
                          Customer Accounts
                        </p>
                        {searchResults.accounts.map((acc) => (
                          <button
                            key={acc.accountId}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              onInvestigateFromSearch(
                                `Please check account ${acc.accountId}, tier quotas, and platform connection health.`
                              );
                              setSearchOpen(false);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-slate-50"
                          >
                            <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">
                                {acc.displayName}
                              </p>
                              <p className="truncate font-mono text-[11px] text-slate-500">
                                {acc.accountId} · {acc.planLabel}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.articles.length > 0 && (
                      <div className="border-t border-slate-100 pt-1">
                        <p className="px-2 py-1 text-[11px] font-medium text-slate-400">
                          Knowledge Base
                        </p>
                        {searchResults.articles.map((art) => (
                          <button
                            key={art.id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              onSelectArticleFromSearch(art.id);
                              setSearchOpen(false);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-slate-50"
                          >
                            <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">
                                {art.title}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">
                                {art.category}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.tickets.length > 0 && (
                      <div className="border-t border-slate-100 pt-1">
                        <p className="px-2 py-1 text-[11px] font-medium text-slate-400">
                          Support Tickets
                        </p>
                        {searchResults.tickets.map((tkt) => (
                          <button
                            key={tkt.id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              onSelectTicketFromSearch(tkt.id);
                              setSearchOpen(false);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-slate-50"
                          >
                            <Ticket className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">
                                <span className="font-mono text-[11px] text-slate-500">
                                  {tkt.id}
                                </span>{' '}
                                {tkt.subject}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">
                                {tkt.customer} · {tkt.status}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Surface status ONLY when AI backend actually errors */}
          {geminiStatus.state === 'error' && (
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="hidden sm:inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-red-50 px-2.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
              title="AI connection issue — open settings"
            >
              <AlertCircle className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
              <span>AI Offline</span>
            </button>
          )}

          {/* Operator Profile Menu (matching clean top-right chip) */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              className="flex h-8 items-center gap-2 rounded-lg px-2 text-left transition-colors hover:bg-slate-100/80"
              aria-label="Operator profile menu"
              aria-expanded={profileMenuOpen}
            >
              <span className="h-6 w-6 shrink-0 overflow-hidden rounded-md bg-indigo-50">
                <SafeImage
                  src={GENERATED_ASSETS.operatorAvatar}
                  alt="Support Engineer"
                  className="h-full w-full object-cover"
                  fallback={
                    <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-indigo-600">
                      <User className="h-3.5 w-3.5" />
                    </span>
                  }
                />
              </span>
              <span className="hidden whitespace-nowrap text-xs font-medium text-slate-700 sm:inline">
                Alex Rivera
              </span>
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 top-10 z-40 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                <div className="border-b border-slate-100 px-2.5 py-2">
                  <p className="text-xs font-semibold text-slate-900">
                    Alex Rivera
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Support Operations Lead
                  </p>
                </div>
                <div className="space-y-0.5 pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('knowledge');
                      setProfileMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <span>Knowledge Base</span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {KNOWLEDGE_BASE_ARTICLES.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('tools');
                      setProfileMenuOpen(false);
                    }}
                    className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    Tools &amp; Macros
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('activity');
                      setProfileMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <span>Activity Logs</span>
                    {activityCount > 0 && (
                      <span className="font-mono text-[11px] text-slate-400">
                        {activityCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('settings');
                      setProfileMenuOpen(false);
                    }}
                    className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    Settings
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoData();
                      setProfileMenuOpen(false);
                    }}
                    className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-xs text-red-600 hover:bg-red-50"
                  >
                    Reset Workspace Data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-64 max-w-[82vw] flex-col justify-between bg-white p-4 shadow-xl">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-7 w-7 overflow-hidden rounded-lg">
                    <SafeImage
                      src={GENERATED_ASSETS.blotatoLogo}
                      alt="Blotato official logo"
                      className="h-full w-full object-contain"
                      fallback={
                        <span className="flex h-full w-full items-center justify-center bg-indigo-600 text-xs font-bold text-white">
                          B
                        </span>
                      }
                    />
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    Blotato Support
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                  aria-label="Close navigation menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="mt-3 space-y-1">
                {NAV_TABS.map((tab) => {
                  const isActive = activePage === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        onNavigate(tab.id);
                        setMobileNavOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {tab.id === 'tickets' && (
                        <span className="font-mono text-[11px] tabular-nums text-slate-400">
                          {openTicketCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="px-3 pb-1 text-[11px] font-medium text-slate-400">
                  Resources &amp; Admin
                </p>
                <div className="space-y-1">
                  {SECONDARY_TABS.map((tab) => {
                    const isActive = activePage === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          onNavigate(tab.id);
                          setMobileNavOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium ${
                          isActive
                            ? 'bg-indigo-50 text-indigo-600'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs text-slate-500">
              <p className="font-medium text-slate-800">Blotato Support Console</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Alex Rivera · Operations Lead
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
