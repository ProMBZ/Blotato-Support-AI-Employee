import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Loader2,
  Trash2,
  Wrench,
} from 'lucide-react';
import type {
  AgentActivityEvent,
  AgentActivityKind,
} from '../shared/types.ts';

interface ActivityLogsViewProps {
  activities: AgentActivityEvent[];
  onClearLogs: () => void;
}

const KIND_FILTERS: Array<{ value: AgentActivityKind | 'all'; label: string }> = [
  { value: 'all', label: 'All Operations' },
  { value: 'intent_classification', label: 'Intent Classification' },
  { value: 'knowledge_retrieval', label: 'Knowledge Retrieval' },
  { value: 'tool_call', label: 'Tool Calls' },
  { value: 'tool_result', label: 'Tool Results' },
  { value: 'response_generated', label: 'Responses' },
  { value: 'error', label: 'Errors' },
];

export function ActivityLogsView({
  activities,
  onClearLogs,
}: ActivityLogsViewProps) {
  const [kindFilter, setKindFilter] = useState<AgentActivityKind | 'all'>('all');

  const filtered = useMemo(() => {
    const reversed = [...activities].reverse();
    if (kindFilter === 'all') return reversed;
    return reversed.filter((a) => a.kind === kindFilter);
  }, [activities, kindFilter]);

  return (
    <div className="h-full w-full min-w-0 flex-1 overflow-y-auto bg-slate-50 px-4 py-7 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-7xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              AI Agent Activity Logs
            </h1>
            <p className="mt-1 text-[13px] text-slate-500">
              Chronological record of real Gemini function calls, knowledge searches, and troubleshooting operations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="activity-kind-filter" className="sr-only">
              Filter activity logs
            </label>
            <select
              id="activity-kind-filter"
              value={kindFilter}
              onChange={(e) =>
                setKindFilter(e.target.value as AgentActivityKind | 'all')
              }
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
            >
              {KIND_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onClearLogs}
              disabled={activities.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Logs</span>
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <p className="text-sm font-medium text-slate-800">
              No agent activity recorded yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Send a message in the AI Support Workspace to trace live knowledge retrieval and Gemini tool executions.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <ul className="divide-y divide-slate-100">
              {filtered.map((act) => (
                <li
                  key={act.id}
                  className="flex items-start justify-between gap-4 px-4 py-3.5 text-xs"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="mt-0.5 shrink-0">
                      {act.status === 'running' ? (
                        <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                      ) : act.status === 'failed' ? (
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                      ) : act.kind === 'tool_call' || act.kind === 'tool_result' ? (
                        <Wrench className="h-4 w-4 text-indigo-600" />
                      ) : act.kind === 'knowledge_retrieval' ? (
                        <BookOpen className="h-4 w-4 text-slate-500" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          {act.title}
                        </span>
                        {act.toolName && (
                          <span className="font-mono text-[11px] text-indigo-600">
                            {act.toolName}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 break-words text-slate-600">
                        {act.detail}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-[11px] tabular-nums text-slate-500">
                      {new Date(act.timestamp).toLocaleTimeString()}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {act.status}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
