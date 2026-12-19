import React, { useState } from 'react';
import {
  MessageSquareText,
  Play,
  Plus,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  DEMO_ACCOUNTS,
  DEMO_PUBLISHING_JOBS,
} from '../shared/demoData.ts';
import type {
  SupportMacro,
  ToolRecordCard,
} from '../shared/types.ts';
import { ToolRecordList } from './ToolRecordList.tsx';

interface ToolsAndMacrosViewProps {
  macros: SupportMacro[];
  onAddMacro: (input: { label: string; category: string; prompt: string }) => void;
  onDeleteMacro: (id: string) => void;
  onRunInWorkspace: (prompt: string) => void;
  onOpenTicket: (ticketId: string) => void;
}

type ToolName =
  | 'inspectDemoTierAndLimits'
  | 'getDemoPublishingJob'
  | 'getDemoAccountOverview'
  | 'inspectDemoIntegration'
  | 'searchKnowledgeBase';

interface ToolPreset {
  toolName: ToolName;
  title: string;
  description: string;
  defaultArgs: Record<string, string>;
}

const TOOL_PRESETS: ToolPreset[] = [
  {
    toolName: 'inspectDemoTierAndLimits',
    title: 'Tier & Limits',
    description: 'Check workspace tier, monthly post allowance, channels, webhooks, and API/MCP RPM usage.',
    defaultArgs: { accountId: 'veloce_labs' },
  },
  {
    toolName: 'getDemoPublishingJob',
    title: 'Publishing Job',
    description: 'Inspect publishing job status, media validation errors, rate-limit events, and timestamps.',
    defaultArgs: { jobId: 'JOB-1046' },
  },
  {
    toolName: 'getDemoAccountOverview',
    title: 'Account Overview',
    description: 'Retrieve customer workspace status and all social channel connections.',
    defaultArgs: { accountId: 'mayalin_studio' },
  },
  {
    toolName: 'inspectDemoIntegration',
    title: 'Integration Health',
    description: 'Inspect OAuth scope health and token expiry state for a customer platform connection.',
    defaultArgs: { accountId: 'northstar_ops', platform: 'Instagram' },
  },
  {
    toolName: 'searchKnowledgeBase',
    title: 'Knowledge Search',
    description: 'Query Blotato documentation and diagnostic troubleshooting runbooks.',
    defaultArgs: { query: 'rate limit webhook 429' },
  },
];

export function ToolsAndMacrosView({
  macros,
  onAddMacro,
  onDeleteMacro,
  onRunInWorkspace,
  onOpenTicket,
}: ToolsAndMacrosViewProps) {
  const [selectedTool, setSelectedTool] = useState<ToolName>('inspectDemoTierAndLimits');
  const [accountId, setAccountId] = useState('veloce_labs');
  const [jobId, setJobId] = useState('JOB-1046');
  const [platform, setPlatform] = useState('Instagram');
  const [kbQuery, setKbQuery] = useState('rate limit webhook 429');

  const [running, setRunning] = useState(false);
  const [toolError, setToolError] = useState<string | null>(null);
  const [toolOutcome, setToolOutcome] = useState<{
    summaryText: string;
    toolRecord?: ToolRecordCard;
    result: Record<string, unknown>;
  } | null>(null);

  // Macro creation form
  const [macroLabel, setMacroLabel] = useState('');
  const [macroCategory, setMacroCategory] = useState('Diagnostics');
  const [macroPrompt, setMacroPrompt] = useState('');
  const [macroError, setMacroError] = useState<string | null>(null);

  const activePreset =
    TOOL_PRESETS.find((t) => t.toolName === selectedTool) ?? TOOL_PRESETS[0];

  const handleRunTool = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    setToolError(null);

    const args: Record<string, string> =
      selectedTool === 'getDemoPublishingJob'
        ? { jobId }
        : selectedTool === 'inspectDemoIntegration'
          ? { accountId, platform }
          : selectedTool === 'searchKnowledgeBase'
            ? { query: kbQuery }
            : { accountId };

    try {
      const res = await fetch('/api/tools/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolName: selectedTool, args }),
      });
      if (!res.ok) {
        throw new Error(`Tool runner returned status ${res.status}`);
      }
      const data = await res.json();
      setToolOutcome(data);
    } catch (err) {
      setToolError(
        err instanceof Error ? err.message : 'Failed to execute server tool.'
      );
    } finally {
      setRunning(false);
    }
  };

  const handleCreateMacro = (e: React.FormEvent) => {
    e.preventDefault();
    if (!macroLabel.trim() || !macroPrompt.trim()) {
      setMacroError('Both a macro label and prompt template are required.');
      return;
    }
    onAddMacro({
      label: macroLabel.trim(),
      category: macroCategory.trim() || 'Custom',
      prompt: macroPrompt.trim(),
    });
    setMacroLabel('');
    setMacroPrompt('');
    setMacroError(null);
  };

  return (
    <div className="h-full w-full min-w-0 flex-1 overflow-y-auto bg-slate-50 px-4 py-7 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Diagnostic Tools & Macros
            </h1>
            <p className="mt-1 text-[13px] text-slate-500">
              Run live backend diagnostic tools against customer workspaces and customize one-click support macros.
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          {/* Interactive Server Tool Runner */}
          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                <h2 className="text-[14px] font-semibold text-slate-900">
                  Interactive Tool Runner
                </h2>
              </div>
              <span className="text-[11px] text-slate-400">Live Backend Execution</span>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {TOOL_PRESETS.map((preset) => {
                const active = preset.toolName === selectedTool;
                return (
                  <button
                    key={preset.toolName}
                    type="button"
                    onClick={() => {
                      setSelectedTool(preset.toolName);
                      setToolOutcome(null);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {preset.title}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs text-slate-600">{activePreset.description}</p>

            <form onSubmit={handleRunTool} className="mt-4 space-y-3 text-xs">
              {(selectedTool === 'inspectDemoTierAndLimits' ||
                selectedTool === 'getDemoAccountOverview' ||
                selectedTool === 'inspectDemoIntegration') && (
                <div>
                  <label htmlFor="tool-account-select" className="block font-medium text-slate-700">
                    Customer Account ID
                  </label>
                  <select
                    id="tool-account-select"
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    {DEMO_ACCOUNTS.map((acc) => (
                      <option key={acc.accountId} value={acc.accountId}>
                        {acc.accountId} — {acc.displayName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedTool === 'getDemoPublishingJob' && (
                <div>
                  <label htmlFor="tool-job-select" className="block font-medium text-slate-700">
                    Publishing Job ID
                  </label>
                  <select
                    id="tool-job-select"
                    value={jobId}
                    onChange={(e) => setJobId(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    {DEMO_PUBLISHING_JOBS.map((job) => (
                      <option key={job.jobId} value={job.jobId}>
                        {job.jobId} — {job.platform} ({job.status})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedTool === 'inspectDemoIntegration' && (
                <div>
                  <label htmlFor="tool-platform-select" className="block font-medium text-slate-700">
                    Platform
                  </label>
                  <select
                    id="tool-platform-select"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="X">X</option>
                    <option value="YouTube">YouTube</option>
                    <option value="TikTok">TikTok</option>
                    <option value="LinkedIn">LinkedIn</option>
                  </select>
                </div>
              )}

              {selectedTool === 'searchKnowledgeBase' && (
                <div>
                  <label htmlFor="tool-kb-input" className="block font-medium text-slate-700">
                    Search Query
                  </label>
                  <input
                    id="tool-kb-input"
                    type="text"
                    value={kbQuery}
                    onChange={(e) => setKbQuery(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={running}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{running ? 'Running...' : 'Run Server Tool'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const prompt =
                      selectedTool === 'getDemoPublishingJob'
                        ? `Please inspect publishing job ${jobId} and summarize what happened.`
                        : selectedTool === 'inspectDemoTierAndLimits'
                          ? `Please inspect tier quotas and rate limits for ${accountId}.`
                          : selectedTool === 'inspectDemoIntegration'
                            ? `Please inspect the ${platform} integration for ${accountId}.`
                            : selectedTool === 'searchKnowledgeBase'
                              ? `Can you answer this based on Blotato docs: ${kbQuery}`
                              : `Please inspect account overview for ${accountId}.`;
                    onRunInWorkspace(prompt);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 whitespace-nowrap"
                >
                  <MessageSquareText className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                  <span>Ask AI with Context</span>
                </button>
              </div>
            </form>

            {toolError && (
              <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {toolError}
              </p>
            )}

            {toolOutcome && (
              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold text-slate-900">
                  {toolOutcome.summaryText}
                </p>
                <ToolRecordList
                  records={toolOutcome.toolRecord ? [toolOutcome.toolRecord] : undefined}
                  onOpenTicket={onOpenTicket}
                />
                <pre className="mt-3 max-h-56 w-full overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-700">
                  {JSON.stringify(toolOutcome.result, null, 2)}
                </pre>
              </div>
            )}
          </section>

          {/* Support Macros Manager */}
          <section className="min-w-0 space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-[14px] font-semibold text-slate-900">
                  Quick Support Macros ({macros.length})
                </h2>
                <span className="text-[11px] text-slate-400">Saved locally</span>
              </div>

              <ul className="mt-3 divide-y divide-slate-100">
                {macros.map((macro) => (
                  <li
                    key={macro.id}
                    className="flex items-start justify-between gap-3 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">
                        {macro.label}{' '}
                        <span className="ml-1 font-normal text-slate-400">
                          · {macro.category}
                        </span>
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                        {macro.prompt}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onRunInWorkspace(macro.prompt)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-50 whitespace-nowrap"
                      >
                        <Play className="h-3 w-3" aria-hidden="true" />
                        <span>Run</span>
                      </button>
                      {macro.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteMacro(macro.id)}
                          aria-label={`Delete macro ${macro.label}`}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <h2 className="text-[14px] font-semibold text-slate-900">
                Add Custom Workspace Macro
              </h2>
              <form onSubmit={handleCreateMacro} className="mt-3 space-y-3 text-xs">
                {macroError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                    {macroError}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="macro-label" className="block font-medium text-slate-700">
                      Button Label
                    </label>
                    <input
                      id="macro-label"
                      type="text"
                      value={macroLabel}
                      onChange={(e) => setMacroLabel(e.target.value)}
                      placeholder="e.g. Check TikTok Specs"
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="macro-category" className="block font-medium text-slate-700">
                      Category
                    </label>
                    <input
                      id="macro-category"
                      type="text"
                      value={macroCategory}
                      onChange={(e) => setMacroCategory(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="macro-prompt" className="block font-medium text-slate-700">
                    AI Prompt Template
                  </label>
                  <textarea
                    id="macro-prompt"
                    rows={2}
                    value={macroPrompt}
                    onChange={(e) => setMacroPrompt(e.target.value)}
                    placeholder="Enter the support instruction or diagnostic query..."
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Save Macro to Workspace</span>
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
