import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Lightbulb,
  MessageSquarePlus,
  PanelRight,
  RotateCcw,
  Sparkles,
  Ticket,
  Trash2,
  User,
} from 'lucide-react';
import { WELCOME_MESSAGE } from '../shared/demoData.ts';
import type {
  AgentActivityEvent,
  GeminiHealthStatus,
  SupportConversation,
  SupportMacro,
  ToolRecordCard,
} from '../shared/types.ts';
import { GENERATED_ASSETS } from '../utils/assets.ts';
import { ContextPanel } from './ContextPanel.tsx';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';
import { SafeImage } from './SafeImage.tsx';
import { ToolRecordList } from './ToolRecordList.tsx';

interface WorkspaceViewProps {
  conversations: SupportConversation[];
  activeConversation: SupportConversation;
  activities: AgentActivityEvent[];
  macros: SupportMacro[];
  isStreaming: boolean;
  streamingText: string;
  streamingToolRecords: ToolRecordCard[];
  streamingReasoningSteps: string[];
  lastError: string | null;
  geminiStatus: GeminiHealthStatus;
  contextPanelOpen: boolean;
  onToggleContextPanel: () => void;
  onCloseContextPanel: () => void;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onClearConversation: () => void;
  onSendMessage: (message: string) => void;
  onRetryLast: () => void;
  onEscalateConversation: () => void;
  onOpenKbArticle: (articleId: string) => void;
  onOpenTicket: (ticketId: string) => void;
  onOpenActivityLogs: () => void;
}

const STARTER_CASES = [
  {
    id: 'JOB-1042',
    label: 'Why did Reel JOB-1042 fail for Maya Lin?',
    detail: 'Inspect media validation →',
    prompt:
      'Inspect publishing job JOB-1042 for mayalin_studio and explain the root cause and fix.',
  },
  {
    id: 'JOB-1045',
    label: 'Check Instagram connection for Northstar Ops',
    detail: 'Inspect OAuth status →',
    prompt:
      'Check Instagram integration health for northstar_ops and JOB-1045.',
  },
  {
    id: 'JOB-1046',
    label: 'Why is Veloce Labs hitting 429 rate limits?',
    detail: 'Check tier & RPM quota →',
    prompt:
      'Inspect tier quotas and rate limits for veloce_labs and check JOB-1046.',
  },
  {
    id: 'COMMENT-DM',
    label: 'How do I set up Comment-to-DM safely?',
    detail: 'Open setup checklist →',
    prompt:
      'How do I set up comment-to-DM automation safely without triggering unintended replies?',
  },
];

export function WorkspaceView({
  conversations,
  activeConversation,
  activities,
  macros,
  isStreaming,
  streamingText,
  streamingToolRecords,
  streamingReasoningSteps,
  lastError,
  geminiStatus,
  contextPanelOpen,
  onToggleContextPanel,
  onCloseContextPanel,
  onSelectConversation,
  onNewConversation,
  onClearConversation,
  onSendMessage,
  onRetryLast,
  onEscalateConversation,
  onOpenKbArticle,
  onOpenTicket,
  onOpenActivityLogs,
}: WorkspaceViewProps) {
  const [inputValue, setInputValue] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedTraces, setExpandedTraces] = useState<Record<string, boolean>>(
    {}
  );
  const [macrosOpen, setMacrosOpen] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const macrosRef = useRef<HTMLDivElement | null>(null);

  const sessionActivities = activities.filter(
    (a) => a.conversationId === activeConversation.id
  );

  useEffect(() => {
    const container = chatScrollRef.current;
    if (!container) return;
    if (activeConversation.messages.length === 0 && !isStreaming) {
      container.scrollTop = 0;
      return;
    }
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  }, [
    activeConversation.id,
    activeConversation.messages.length,
    streamingText,
    isStreaming,
  ]);

  useEffect(() => {
    if (!macrosOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (macrosRef.current && !macrosRef.current.contains(e.target as Node)) {
        setMacrosOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [macrosOpen]);

  const dispatchPrompt = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;
    setInputValue('');
    setMacrosOpen(false);
    onSendMessage(trimmed);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatchPrompt(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      dispatchPrompt(inputValue);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const toggleTrace = (msgId: string) => {
    setExpandedTraces((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden bg-slate-50">
      {/* Clean Chat-First Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Minimal Workspace Bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <label htmlFor="session-select" className="sr-only">
              Select support conversation
            </label>
            <select
              id="session-select"
              value={activeConversation.id}
              onChange={(e) => onSelectConversation(e.target.value)}
              disabled={isStreaming}
              className="h-8 min-w-0 max-w-[260px] flex-1 truncate rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 transition-colors hover:border-slate-300 focus:border-indigo-500 focus:outline-none sm:flex-none"
            >
              {conversations.map((conv) => (
                <option key={conv.id} value={conv.id}>
                  {conv.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onNewConversation}
              disabled={isStreaming}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50"
            >
              <MessageSquarePlus className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
              <span className="hidden sm:inline">New chat</span>
            </button>

            {activeConversation.messages.length > 0 && (
              <button
                type="button"
                onClick={onClearConversation}
                disabled={isStreaming}
                className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40"
                aria-label="Clear conversation"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Clear</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleContextPanel}
            aria-expanded={contextPanelOpen}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors ${
              contextPanelOpen
                ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <PanelRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {activeConversation.context.accountId
                ? `Customer: ${activeConversation.context.accountId}`
                : 'Customer details'}
            </span>
          </button>
        </div>

        {/* Scrollable Conversation Area */}
        <div
          ref={chatScrollRef}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-6 lg:px-8"
        >
          <div className="mx-auto max-w-3xl space-y-5">
            {geminiStatus.state === 'error' && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">
                    Support AI backend is currently unreachable
                  </p>
                  <p className="mt-0.5 text-red-700">
                    {geminiStatus.errorMessage}
                  </p>
                </div>
              </div>
            )}

            {activeConversation.messages.length === 0 && !isStreaming ? (
              <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                <div className="flex items-center gap-3.5 px-6 py-5">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-white">
                    <SafeImage
                      src={GENERATED_ASSETS.blotatoLogo}
                      alt="Blotato official logo"
                      className="h-full w-full object-contain"
                      fallback={
                        <div className="flex h-full w-full items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
                          B
                        </div>
                      }
                    />
                  </div>
                  <div>
                    <h1 className="text-base font-semibold text-slate-900">
                      How can I help with Blotato today?
                    </h1>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {WELCOME_MESSAGE}
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 border-t border-slate-200">
                  {STARTER_CASES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSendMessage(item.prompt)}
                      className="flex w-full flex-wrap items-center justify-between gap-2 px-6 py-3.5 text-left text-[13px] transition-colors hover:bg-slate-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
                    >
                      <span className="font-medium text-indigo-600">
                        {item.label}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.detail}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ) : (
              <div className="space-y-5">
                {activeConversation.messages.map((msg, idx) => {
                  const isUser = msg.role === 'user';
                  const isLastAssistant =
                    !isUser && idx === activeConversation.messages.length - 1;
                  const timeLabel = new Date(msg.timestamp).toLocaleTimeString(
                    [],
                    {
                      hour: '2-digit',
                      minute: '2-digit',
                    }
                  );
                  const stepCount = msg.reasoningSteps?.length ?? 0;
                  const isTraceExpanded = !!expandedTraces[msg.id];

                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-3 ${
                        isUser ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {!isUser && (
                        <div className="mt-0.5 h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-slate-200/80 bg-white p-0.5">
                          <SafeImage
                            src={GENERATED_ASSETS.blotatoLogo}
                            alt="Blotato AI Support Agent"
                            className="h-full w-full object-contain"
                            fallback={
                              <div className="flex h-full w-full items-center justify-center text-xs font-bold text-indigo-600">
                                B
                              </div>
                            }
                          />
                        </div>
                      )}

                      <div
                        className={`max-w-[88%] rounded-xl px-4 py-3 ${
                          isUser
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'border border-slate-200 bg-white text-slate-800 shadow-[0_1px_3px_rgba(15,23,42,0.03)]'
                        }`}
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-4 text-[11px]">
                          <span
                            className={`font-medium ${
                              isUser ? 'text-indigo-100' : 'text-slate-500'
                            }`}
                          >
                            {isUser ? 'You' : 'Blotato AI Support'}
                          </span>
                          <span
                            className={`font-mono tabular-nums ${
                              isUser ? 'text-indigo-200' : 'text-slate-400'
                            }`}
                          >
                            {timeLabel}
                          </span>
                        </div>

                        {isUser ? (
                          <p className="whitespace-pre-wrap text-[13px] leading-relaxed">
                            {msg.content}
                          </p>
                        ) : (
                          <>
                            {stepCount > 0 && (
                              <div className="mb-2.5">
                                <button
                                  type="button"
                                  onClick={() => toggleTrace(msg.id)}
                                  aria-expanded={isTraceExpanded}
                                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                                >
                                  <Lightbulb
                                    className="h-3 w-3 text-indigo-600"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {isTraceExpanded
                                      ? 'Hide check steps'
                                      : `Checked ${stepCount} ${stepCount === 1 ? 'source' : 'sources'}`}
                                  </span>
                                  {isTraceExpanded ? (
                                    <ChevronUp className="h-3 w-3 text-slate-400" />
                                  ) : (
                                    <ChevronDown className="h-3 w-3 text-slate-400" />
                                  )}
                                </button>
                                {isTraceExpanded && (
                                  <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                                    <p className="break-words">
                                      {msg.reasoningSteps!.join(' · ')}
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}

                            <MarkdownRenderer
                              content={msg.content}
                              onOpenKbArticle={onOpenKbArticle}
                            />

                            <ToolRecordList
                              records={msg.toolRecords}
                              onOpenTicket={onOpenTicket}
                            />

                            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
                              {isLastAssistant && !isStreaming && (
                                <button
                                  type="button"
                                  onClick={onEscalateConversation}
                                  className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
                                >
                                  <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Create Ticket</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleCopy(msg.id, msg.content)}
                                className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                              >
                                {copiedId === msg.id ? (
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

                              {isLastAssistant && !isStreaming && (
                                <button
                                  type="button"
                                  onClick={onRetryLast}
                                  className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  <span>Retry</span>
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>

                      {isUser && (
                        <div className="mt-0.5 h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                          <SafeImage
                            src={GENERATED_ASSETS.operatorAvatar}
                            alt="Support Engineer"
                            className="h-full w-full object-cover"
                            fallback={
                              <div className="flex h-full w-full items-center justify-center text-slate-600">
                                <User className="h-4 w-4" aria-hidden="true" />
                              </div>
                            }
                          />
                        </div>
                      )}
                    </div>
                  );
                })}

                {isStreaming && (
                  <div className="flex justify-start gap-3">
                    <div className="mt-0.5 h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-slate-200/80 bg-white p-0.5">
                      <SafeImage
                        src={GENERATED_ASSETS.blotatoLogo}
                        alt="Blotato AI Support Agent"
                        className="h-full w-full object-contain"
                        fallback={
                          <div className="flex h-full w-full items-center justify-center text-xs font-bold text-indigo-600">
                            B
                          </div>
                        }
                      />
                    </div>
                    <div className="max-w-[88%] rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                      <div className="mb-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="font-medium">Blotato AI Support</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-indigo-600">
                          {streamingText
                            ? 'Writing reply...'
                            : streamingReasoningSteps.length > 0
                              ? streamingReasoningSteps[
                                  streamingReasoningSteps.length - 1
                                ]
                              : 'Looking into this...'}
                        </span>
                      </div>

                      {streamingText ? (
                        <MarkdownRenderer
                          content={streamingText}
                          onOpenKbArticle={onOpenKbArticle}
                        />
                      ) : (
                        <div
                          className="flex items-center gap-1.5 py-1"
                          aria-label="AI is thinking"
                        >
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.2s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.1s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" />
                        </div>
                      )}

                      <ToolRecordList
                        records={streamingToolRecords}
                        onOpenTicket={onOpenTicket}
                      />
                    </div>
                  </div>
                )}

                {lastError && !isStreaming && (
                  <div
                    role="alert"
                    className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold">
                          Could not reach support AI
                        </p>
                        <p className="mt-0.5 text-red-700">{lastError}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onRetryLast}
                      className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-700 hover:bg-red-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Retry</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Clean Single-Box Composer with Hidden Macros Popover */}
        <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <form onSubmit={handleSubmit}>
              <div className="flex items-end gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-2 transition-colors focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/15">
                <div className="relative" ref={macrosRef}>
                  <button
                    type="button"
                    disabled={isStreaming}
                    onClick={() => setMacrosOpen((prev) => !prev)}
                    aria-expanded={macrosOpen}
                    aria-label="Open quick support prompts"
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      macrosOpen
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                    <span className="hidden sm:inline">Prompts</span>
                  </button>

                  {macrosOpen && (
                    <div className="absolute bottom-11 left-0 z-30 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                      <p className="px-2.5 py-1.5 text-[11px] font-medium text-slate-400">
                        Quick support macros
                      </p>
                      <div className="space-y-0.5">
                        {macros.map((macro) => (
                          <button
                            key={macro.id}
                            type="button"
                            onClick={() => dispatchPrompt(macro.prompt)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-indigo-50/70 hover:text-indigo-700"
                          >
                            <span className="truncate">{macro.label}</span>
                            <ArrowRight className="h-3 w-3 shrink-0 text-slate-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <label htmlFor="support-chat-input" className="sr-only">
                  Ask a Blotato support question
                </label>
                <textarea
                  id="support-chat-input"
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about a customer account, failed post (JOB-1042), or Blotato feature..."
                  disabled={isStreaming}
                  className="max-h-36 min-h-[36px] flex-1 resize-none bg-transparent px-1.5 py-1.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
                />

                <button
                  type="submit"
                  disabled={!inputValue.trim() || isStreaming}
                  aria-label="Send message"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Collapsible Customer & Knowledge Sidebar (hidden until opened) */}
      <ContextPanel
        isOpen={contextPanelOpen}
        context={activeConversation.context}
        activities={sessionActivities}
        onOpenKbArticle={onOpenKbArticle}
        onInspectAccount={(accountId) =>
          onSendMessage(
            `Please inspect account ${accountId}, tier quotas, and platform connection health.`
          )
        }
        onOpenActivityLogs={onOpenActivityLogs}
        onClose={onCloseContextPanel}
      />
    </div>
  );
}
