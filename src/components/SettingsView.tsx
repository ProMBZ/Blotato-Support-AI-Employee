import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import {
  DEMO_ACCOUNTS,
  DEMO_PUBLISHING_JOBS,
} from '../shared/demoData.ts';
import { KNOWLEDGE_BASE_ARTICLES } from '../shared/knowledgeBase.ts';
import type { GeminiHealthStatus } from '../shared/types.ts';

interface SettingsViewProps {
  geminiStatus: GeminiHealthStatus;
  systemInstruction: string;
  onTestConnection: () => void;
  onResetDemoData: () => void;
}

export function SettingsView({
  geminiStatus,
  systemInstruction,
  onTestConnection,
  onResetDemoData,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleReset = () => {
    onResetDemoData();
    setConfirmReset(false);
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <div className="h-full w-full min-w-0 flex-1 overflow-y-auto bg-slate-50 px-4 py-7 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Settings</h1>
          <p className="mt-1 text-[13px] text-slate-500">
            Server-side Gemini configuration, system instructions, knowledge base metadata, and workspace storage.
          </p>
        </div>

        {/* Gemini Connection & Model Info */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-[14px] font-semibold text-slate-900">
                Gemini Model & Connection Status
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                All Gemini requests execute server-side using the <code className="font-mono">GEMINI_API_KEY</code> environment secret.
              </p>
            </div>
            <button
              type="button"
              onClick={onTestConnection}
              disabled={geminiStatus.state === 'checking'}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {geminiStatus.state === 'checking' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Test Gemini Connection</span>
            </button>
          </div>

          <dl className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Configured Model</dt>
              <dd className="mt-1 font-mono font-medium text-slate-900">
                {geminiStatus.model}
              </dd>
            </div>

            <div>
              <dt className="text-slate-500">Connection Status</dt>
              <dd className="mt-1 flex items-center gap-1.5 font-medium">
                {geminiStatus.state === 'connected' ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">
                      Connected
                      {geminiStatus.latencyMs !== undefined
                        ? ` (${geminiStatus.latencyMs} ms)`
                        : ''}
                    </span>
                  </>
                ) : geminiStatus.state === 'checking' || geminiStatus.state === 'unverified' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-slate-500" aria-hidden="true" />
                    <span className="text-slate-600">Checking connection...</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
                    <span className="text-red-700">
                      Disconnected ({geminiStatus.errorCode || 'ERROR'})
                    </span>
                  </>
                )}
              </dd>
            </div>

            <div>
              <dt className="text-slate-500">Server Secret Status</dt>
              <dd className="mt-1 font-medium text-slate-800">
                {geminiStatus.apiKeyConfigured
                  ? 'GEMINI_API_KEY configured in server environment'
                  : 'GEMINI_API_KEY not found in server environment'}
              </dd>
            </div>

            <div>
              <dt className="text-slate-500">Last Verified</dt>
              <dd className="mt-1 font-mono tabular-nums text-slate-700">
                {geminiStatus.verifiedAt
                  ? new Date(geminiStatus.verifiedAt).toLocaleString()
                  : 'Not yet verified'}
              </dd>
            </div>
          </dl>

          {geminiStatus.state === 'error' && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <p className="font-semibold">Connection Error Details</p>
              <p className="mt-0.5">{geminiStatus.errorMessage}</p>
              <p className="mt-2 text-red-700">
                To configure or update your API key, add <code className="font-mono">GEMINI_API_KEY</code> in Vercel <strong>Project Settings &gt; Environment Variables</strong> (and redeploy) or Google AI Studio <strong>Settings &gt; Secrets</strong>. Never enter API keys into client browser fields.
              </p>
            </div>
          )}
        </section>

        {/* System Instructions Viewer */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <h2 className="text-[14px] font-semibold text-slate-900">
            Agent System Instructions
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Server-enforced behavioral policy governing tool use, documentation citations, and anti-hallucination boundaries.
          </p>
          <pre className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-[11px] leading-relaxed text-slate-700">
            {systemInstruction || 'Loading server system instructions...'}
          </pre>
        </section>

        {/* Knowledge Base & Workspace Info */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 text-xs shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h2 className="text-[14px] font-semibold text-slate-900">
              Knowledge Base Information
            </h2>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between">
                <dt className="text-slate-500">Indexed Articles</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {KNOWLEDGE_BASE_ARTICLES.length}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Primary Documentation</dt>
                <dd className="text-slate-800">help.blotato.com</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">MCP Sources</dt>
                <dd className="text-slate-800">blotato.com/mcp · github.com/blotato/blotato-mcp</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 text-xs shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h2 className="text-[14px] font-semibold text-slate-900">
              Workspace Environment
            </h2>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between">
                <dt className="text-slate-500">Workspace Status</dt>
                <dd className="font-medium text-slate-800">Active Support Console</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Tracked Accounts</dt>
                <dd className="font-mono text-slate-800">
                  {DEMO_ACCOUNTS.map((a) => a.accountId).join(', ')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Tracked Jobs</dt>
                <dd className="font-mono text-slate-800">
                  {DEMO_PUBLISHING_JOBS.map((j) => j.jobId).join(', ')}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Workspace Data Reset */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div>
            <h2 className="text-[14px] font-semibold text-slate-900">
              Reset Workspace Data
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Restore default support tickets and clear saved local conversation history and activity logs.
            </p>
            {resetDone && (
              <p className="mt-1.5 text-xs font-medium text-emerald-700">
                Workspace data has been restored to initial defaults.
              </p>
            )}
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Workspace Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-red-700"
              >
                Confirm Reset
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
