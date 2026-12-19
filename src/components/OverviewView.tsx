import { useState } from 'react';
import {
  computeDashboardStats,
  DEMO_ACCOUNTS,
  DEMO_PUBLISHING_JOBS,
  DEMO_TIER_LIMITS,
} from '../shared/demoData.ts';
import type {
  AgentActivityEvent,
  NavPage,
  SupportConversation,
  SupportTicket,
  TicketStatus,
} from '../shared/types.ts';
import { GENERATED_ASSETS } from '../utils/assets.ts';
import { SafeImage } from './SafeImage.tsx';

interface OverviewViewProps {
  tickets: SupportTicket[];
  conversations: SupportConversation[];
  activities: AgentActivityEvent[];
  onNavigate: (page: NavPage) => void;
  onOpenTicket: (ticketId: string) => void;
  onOpenTicketFilter: (status: TicketStatus | 'All') => void;
  onOpenConversation: (conversationId: string) => void;
  onInvestigateInWorkspace: (prompt: string) => void;
}

type OverviewTableTab = 'workspaces' | 'tickets' | 'jobs';

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'Escalated':
    case 'Failed':
      return 'bg-red-50 text-red-700';
    case 'Attention Needed':
    case 'Waiting for Customer':
    case 'Queued':
    case 'Retrying':
      return 'bg-amber-50 text-amber-800';
    case 'Resolved':
    case 'Active':
    case 'Published':
      return 'bg-emerald-50 text-emerald-700';
    default:
      return 'bg-indigo-50 text-indigo-700';
  }
}

export function OverviewView({
  tickets,
  conversations,
  activities,
  onNavigate,
  onOpenTicket,
  onOpenTicketFilter,
  onOpenConversation,
  onInvestigateInWorkspace,
}: OverviewViewProps) {
  const [tableTab, setTableTab] = useState<OverviewTableTab>('workspaces');
  const stats = computeDashboardStats(tickets);

  const failedJobs = DEMO_PUBLISHING_JOBS.filter((j) => j.status === 'Failed');
  const attentionAccounts = DEMO_ACCOUNTS.filter(
    (a) => a.status === 'Attention Needed'
  );
  const escalatedTickets = tickets.filter((t) => t.status === 'Escalated');

  const attentionItems = [
    ...failedJobs.map((job) => ({
      id: job.jobId,
      label: `${job.jobId} · ${job.accountId}`,
      detail: `${job.errorCode ?? 'Publish failure'} on ${job.platform} — inspect root cause →`,
      onClick: () =>
        onInvestigateInWorkspace(
          `Please inspect publishing job ${job.jobId} for account ${job.accountId} and explain the root cause and fix.`
        ),
    })),
    ...escalatedTickets.map((tkt) => ({
      id: tkt.id,
      label: `${tkt.id} · ${tkt.customer}`,
      detail: `${tkt.subject} — open ticket details →`,
      onClick: () => onOpenTicket(tkt.id),
    })),
  ].slice(0, 4);

  const completedSessions = conversations.filter((c) => c.messages.length > 0);
  const recentTickets = [...tickets]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return (
    <div className="h-full w-full min-w-0 flex-1 overflow-y-auto bg-slate-50 px-4 pt-8 pb-24 sm:px-6 sm:pt-10 lg:px-10">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        {/* Clean Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Support Overview
            </h1>
            <p className="mt-1 text-[13px] text-slate-500">
              Track customer workspaces, active support cases, and publishing diagnostics.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 px-4 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 whitespace-nowrap"
          >
            New support case
          </button>
        </div>

        {/* Unified Segmented Summary Strip */}
        <section
          aria-label="Support summary metrics"
          className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
        >
          <button
            type="button"
            onClick={() => onOpenTicketFilter('All')}
            className="px-5 py-4 text-left transition-colors hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" aria-hidden="true" />
              <span>Total support tickets</span>
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900">
              {stats.totalTickets}
            </p>
            <p className="mt-1 text-xs text-slate-500">Active &amp; archived cases</p>
          </button>

          <button
            type="button"
            onClick={() => onOpenTicketFilter('Open')}
            className="px-5 py-4 text-left transition-colors hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
              <span>Open &amp; in progress</span>
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900">
              {stats.openTickets + stats.inProgressTickets}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats.waitingTickets} waiting on customer
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenTicketFilter('Escalated')}
            className="px-5 py-4 text-left transition-colors hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
              <span>Escalated review</span>
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900">
              {stats.escalatedTickets}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {attentionAccounts.length} accounts flagged
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenTicketFilter('Resolved')}
            className="px-5 py-4 text-left transition-colors hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>Resolved cases</span>
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900">
              {stats.resolvedTickets}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Completed support resolutions
            </p>
          </button>
        </section>

        {/* Attention Queue Card */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-4">
            <div>
              <h2 className="text-[14px] font-semibold text-slate-900">
                Review queue
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {attentionAccounts.length} of {DEMO_ACCOUNTS.length} workspaces need attention
              </p>
            </div>
            <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
              {attentionItems.length} items to review
            </span>
          </div>

          <div className="divide-y divide-slate-100 border-t border-slate-200">
            {attentionItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className="flex w-full flex-wrap items-center justify-between gap-2 px-5 py-3 text-left text-[13px] transition-colors hover:bg-slate-50/80"
              >
                <span className="font-medium text-indigo-600">{item.label}</span>
                <span className="text-xs text-slate-500">{item.detail}</span>
              </button>
            ))}
          </div>

          {completedSessions.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-2.5 text-xs text-slate-500">
              <button
                type="button"
                onClick={() => onOpenConversation(completedSessions[0].id)}
                className="font-medium text-indigo-600 hover:underline"
              >
                Resume latest AI session ({completedSessions.length}) →
              </button>
            </div>
          )}
        </section>

        {/* Clean Data Table Card */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-slate-900">
              {tableTab === 'workspaces'
                ? 'Customer workspaces'
                : tableTab === 'tickets'
                  ? 'Support tickets'
                  : 'Publishing jobs'}
            </h2>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
              {(
                [
                  { id: 'workspaces', label: 'Workspaces' },
                  { id: 'tickets', label: 'Tickets' },
                  { id: 'jobs', label: 'Publishing jobs' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTableTab(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    tableTab === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            {tableTab === 'workspaces' && (
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-medium text-slate-500">
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Account ID</th>
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Workspace</th>
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Plan tier</th>
                    <th className="px-5 py-3 whitespace-nowrap text-right font-medium">Monthly posts</th>
                    <th className="px-5 py-3 whitespace-nowrap text-right font-medium">API rate</th>
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {DEMO_ACCOUNTS.map((acc) => {
                    const tier = DEMO_TIER_LIMITS.find(
                      (t) => t.accountId === acc.accountId
                    );
                    const overRpm =
                      tier ? tier.apiCurrentRpm > tier.apiRateLimitRpm : false;

                    return (
                      <tr
                        key={acc.accountId}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              onInvestigateInWorkspace(
                                `Please inspect account ${acc.accountId}, tier quotas, and platform connection health.`
                              )
                            }
                            className="font-medium text-indigo-600 hover:underline"
                          >
                            {acc.accountId}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            {acc.accountId === 'mayalin_studio' ? (
                              <div className="h-6 w-6 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-white">
                                <SafeImage
                                  src={GENERATED_ASSETS.customerMayaAvatar}
                                  alt={acc.displayName}
                                  className="h-full w-full object-cover"
                                  fallback={
                                    <div className="flex h-full w-full items-center justify-center bg-indigo-50 text-[10px] font-semibold text-indigo-700">
                                      ML
                                    </div>
                                  }
                                />
                              </div>
                            ) : (
                              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-50 text-[10px] font-semibold text-indigo-700">
                                {acc.accountId === 'northstar_ops'
                                  ? 'NS'
                                  : acc.accountId === 'veloce_labs'
                                    ? 'VL'
                                    : 'SC'}
                              </div>
                            )}
                            <span className="font-medium text-slate-900">
                              {acc.displayName}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                          {tier?.tierName ?? acc.planLabel}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                          {tier
                            ? `${tier.scheduledPostsUsed.toLocaleString()} / ${tier.scheduledPostsLimit.toLocaleString()}`
                            : '—'}
                        </td>
                        <td
                          className={`px-5 py-3.5 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                            overRpm ? 'font-medium text-red-600' : 'text-slate-700'
                          }`}
                        >
                          {tier
                            ? `${tier.apiCurrentRpm} / ${tier.apiRateLimitRpm} rpm`
                            : '—'}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${getStatusBadgeClass(
                              acc.status
                            )}`}
                          >
                            {acc.status === 'Attention Needed' ? 'Needs review' : acc.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {tableTab === 'tickets' && (
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-medium text-slate-500">
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Reference</th>
                    <th className="px-5 py-3 font-medium">Subject</th>
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Account</th>
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Priority</th>
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTickets.slice(0, 6).map((tkt) => (
                    <tr
                      key={tkt.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenTicket(tkt.id)}
                          className="font-medium text-indigo-600 hover:underline"
                        >
                          {tkt.id}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 max-w-xs truncate font-medium text-slate-900">
                        <button
                          type="button"
                          onClick={() => onOpenTicket(tkt.id)}
                          className="truncate block w-full text-left hover:text-indigo-600"
                        >
                          {tkt.subject}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {tkt.customer}
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 whitespace-nowrap">
                        {tkt.priority}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${getStatusBadgeClass(
                            tkt.status
                          )}`}
                        >
                          {tkt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tableTab === 'jobs' && (
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-medium text-slate-500">
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Job ID</th>
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Account</th>
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Platform</th>
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Format</th>
                    <th className="px-5 py-3 whitespace-nowrap font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {DEMO_PUBLISHING_JOBS.map((job) => (
                    <tr
                      key={job.jobId}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            onInvestigateInWorkspace(
                              `Please inspect publishing job ${job.jobId} for account ${job.accountId} and explain what you find.`
                            )
                          }
                          className="font-medium text-indigo-600 hover:underline"
                        >
                          {job.jobId}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {job.accountId}
                      </td>
                      <td className="px-5 py-3.5 text-slate-800 whitespace-nowrap">
                        {job.platform}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                        {job.errorCode ?? job.contentType}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${getStatusBadgeClass(
                            job.status
                          )}`}
                        >
                          {job.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
