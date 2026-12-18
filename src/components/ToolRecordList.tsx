import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Layers,
  Link2,
  Ticket,
  UserCheck,
} from 'lucide-react';
import type { ToolRecordCard } from '../shared/types.ts';

interface ToolRecordListProps {
  records?: ToolRecordCard[];
  onOpenTicket?: (ticketId: string) => void;
}

function getRecordKey(rec: ToolRecordCard): string {
  switch (rec.kind) {
    case 'job':
      return `job:${rec.data.jobId}`;
    case 'account':
      return `account:${rec.data.accountId}`;
    case 'integration':
      return `integration:${rec.data.accountId}:${rec.data.platform}`;
    case 'tier':
      return `tier:${rec.data.accountId}`;
    case 'ticket':
      return `ticket:${rec.data.id}`;
  }
}

export function ToolRecordList({ records, onOpenTicket }: ToolRecordListProps) {
  if (!records || records.length === 0) return null;

  const dedupedMap = new Map<string, ToolRecordCard>();
  for (const rec of records) {
    dedupedMap.set(getRecordKey(rec), rec);
  }
  const uniqueRecords = Array.from(dedupedMap.values());

  return (
    <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
      {uniqueRecords.map((rec) => {
        const key = getRecordKey(rec);

        if (rec.kind === 'job') {
          const job = rec.data;
          const isFailed = job.status === 'Failed';
          const isPublished = job.status === 'Published';

          return (
            <div
              key={key}
              data-testid={`tool-record-job-${job.jobId}`}
              className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <Activity
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isFailed
                        ? 'text-red-600'
                        : isPublished
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-mono font-semibold text-slate-900">
                    {job.jobId}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-medium text-slate-700">{job.platform}</span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-500">{job.contentType}</span>
                </div>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${
                    isFailed
                      ? 'bg-red-50 text-red-700'
                      : isPublished
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {job.status}
                </span>
              </div>

              <div className="mt-2.5 grid gap-2 text-[11px] sm:grid-cols-2">
                <div className="flex items-center justify-between gap-2 sm:justify-start">
                  <span className="text-slate-500">Account</span>
                  <span className="font-mono font-medium text-slate-800">
                    {job.accountId}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <span className="text-slate-500">Scheduled</span>
                  <span className="font-mono tabular-nums text-slate-700">
                    {job.scheduledAt}
                  </span>
                </div>
              </div>

              {job.errorCode && (
                <div className="mt-2.5 rounded-lg border border-red-200/80 bg-red-50/60 px-3 py-2 text-[11px] text-red-900">
                  <div className="flex items-center gap-1.5 font-mono font-semibold text-red-700">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{job.errorCode}</span>
                  </div>
                  {job.errorSummary && (
                    <p className="mt-1 leading-relaxed text-red-800">
                      {job.errorSummary}
                    </p>
                  )}
                </div>
              )}

              {job.diagnostics.length > 0 && (
                <ul className="mt-2.5 space-y-1 text-[11px] text-slate-600">
                  {job.diagnostics.slice(0, 3).map((diag, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                      <span>{diag}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        }

        if (rec.kind === 'account') {
          const acc = rec.data;
          return (
            <div
              key={key}
              data-testid={`tool-record-account-${acc.accountId}`}
              className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
                  <span className="font-semibold text-slate-900">{acc.displayName}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500">
                  {acc.accountId}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">{acc.planLabel}</span>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 font-medium ${
                    acc.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {acc.status}
                </span>
              </div>

              <div className="mt-2.5 divide-y divide-slate-100 rounded-lg border border-slate-200/80">
                {acc.platforms.map((plat) => {
                  const healthy = plat.status === 'Connected';
                  const reauth = plat.status === 'Re-auth Required';
                  return (
                    <div
                      key={plat.platform}
                      className="flex items-center justify-between px-3 py-1.5 text-[11px]"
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
                        className={`font-medium ${
                          healthy
                            ? 'text-emerald-700'
                            : reauth
                              ? 'text-amber-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {plat.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        if (rec.kind === 'integration') {
          const diag = rec.data;
          const healthy = diag.connectionStatus === 'Connected';
          return (
            <div
              key={key}
              data-testid={`tool-record-integration-${diag.accountId}-${diag.platform}`}
              className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
                  <span className="font-semibold text-slate-900">
                    {diag.platform} Integration
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    ({diag.accountId})
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                    healthy
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {healthy ? (
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Clock className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>{diag.connectionStatus}</span>
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>OAuth Scope: {diag.oauthScopeHealth}</span>
                <span className="font-mono tabular-nums">Checked {diag.lastSyncAt}</span>
              </div>

              {diag.findings.length > 0 && (
                <ul className="mt-2 space-y-1 text-[11px] text-slate-600">
                  {diag.findings.slice(0, 2).map((finding, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                      <span>{finding}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        }

        if (rec.kind === 'tier') {
          const tier = rec.data;
          const overRpm = tier.apiCurrentRpm > tier.apiRateLimitRpm;
          return (
            <div
              key={key}
              data-testid={`tool-record-tier-${tier.accountId}`}
              className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <Layers className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
                  <span className="font-semibold text-slate-900">{tier.tierName}</span>
                  <span className="font-mono text-[11px] text-slate-500">
                    ({tier.accountId})
                  </span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {tier.billingCadence}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-2 divide-y divide-slate-200 rounded-lg border border-slate-200 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="px-3 py-2">
                  <p className="text-[10px] text-slate-500">Monthly posts</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {tier.scheduledPostsUsed.toLocaleString()} / {tier.scheduledPostsLimit.toLocaleString()}
                  </p>
                </div>
                <div className="px-3 py-2">
                  <p className="text-[10px] text-slate-500">Channels</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {tier.connectedChannelsUsed} / {tier.connectedChannelsLimit}
                  </p>
                </div>
                <div className="px-3 py-2">
                  <p className="text-[10px] text-slate-500">API / MCP rate</p>
                  <p
                    className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${
                      overRpm ? 'text-red-700' : 'text-slate-900'
                    }`}
                  >
                    {tier.apiCurrentRpm} / {tier.apiRateLimitRpm} rpm
                  </p>
                </div>
                <div className="px-3 py-2">
                  <p className="text-[10px] text-slate-500">Webhooks</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {tier.webhooksConfigured} / {tier.webhooksLimit}
                  </p>
                </div>
              </div>

              <p className="mt-2.5 text-[11px] leading-relaxed text-slate-600">
                <span className="font-medium text-slate-800">
                  {tier.mcpAccessEnabled ? 'MCP Enabled' : 'MCP Unavailable'}
                </span>
                {' · '}
                {tier.supportSlaLabel}
                {' · '}
                {tier.notes}
              </p>
            </div>
          );
        }

        const ticket = rec.data;
        return (
          <div
            key={key}
            data-testid={`tool-record-ticket-${ticket.id}`}
            className="rounded-xl border border-indigo-200/80 bg-white p-3.5 text-xs shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ticket className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
                <span className="font-mono font-semibold text-indigo-600">
                  {ticket.id}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                  {ticket.status}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-[11px] text-slate-600">
                  {ticket.priority} Priority
                </span>
              </div>

              {onOpenTicket && (
                <button
                  type="button"
                  onClick={() => onOpenTicket(ticket.id)}
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-medium text-indigo-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 whitespace-nowrap shrink-0"
                >
                  <span>Open Ticket</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>

            <p className="mt-2 font-medium text-slate-900">{ticket.subject}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {ticket.customer} · {ticket.category}
            </p>
          </div>
        );
      })}
    </div>
  );
}
