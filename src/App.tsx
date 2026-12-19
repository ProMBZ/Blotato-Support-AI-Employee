import { Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ActivityLogsView } from './components/ActivityLogsView.tsx';
import { KnowledgeBaseView } from './components/KnowledgeBaseView.tsx';
import { OverviewView } from './components/OverviewView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { TicketsView } from './components/TicketsView.tsx';
import { ToolsAndMacrosView } from './components/ToolsAndMacrosView.tsx';
import { TopBar } from './components/TopBar.tsx';
import { WorkspaceView } from './components/WorkspaceView.tsx';
import { createInitialConversation } from './shared/demoData.ts';
import type {
  AgentActivityEvent,
  ConversationContext,
  GeminiHealthStatus,
  NavPage,
  SupportConversation,
  SupportMacro,
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  ToolRecordCard,
} from './shared/types.ts';
import {
  loadActiveConversationId,
  loadActivityLogsFromStorage,
  loadConversationsFromStorage,
  loadMacrosFromStorage,
  loadTicketsFromStorage,
  resetAllDemoStorage,
  saveActiveConversationId,
  saveActivityLogsToStorage,
  saveConversationsToStorage,
  saveMacrosToStorage,
  saveTicketsToStorage,
} from './utils/storage.ts';

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('overview');
  const [contextPanelOpen, setContextPanelOpen] = useState(false);

  const [tickets, setTickets] = useState<SupportTicket[]>(() =>
    loadTicketsFromStorage()
  );
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(
    null
  );

  const [conversations, setConversations] = useState<SupportConversation[]>(() =>
    loadConversationsFromStorage()
  );
  const [activeConversationId, setActiveConversationId] = useState<string>(
    () => {
      const savedId = loadActiveConversationId();
      const loaded = loadConversationsFromStorage();
      if (savedId && loaded.some((c) => c.id === savedId)) {
        return savedId;
      }
      return loaded[0].id;
    }
  );
  const [activities, setActivities] = useState<AgentActivityEvent[]>(() =>
    loadActivityLogsFromStorage()
  );
  const [macros, setMacros] = useState<SupportMacro[]>(() =>
    loadMacrosFromStorage()
  );

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [streamingToolRecords, setStreamingToolRecords] = useState<
    ToolRecordCard[]
  >([]);
  const [streamingReasoningSteps, setStreamingReasoningSteps] = useState<
    string[]
  >([]);
  const [lastError, setLastError] = useState<string | null>(null);
  const [ticketFilterPreset, setTicketFilterPreset] = useState<{
    status: TicketStatus | 'All';
    version: number;
  }>({ status: 'All', version: 0 });

  const [systemInstruction, setSystemInstruction] = useState('');
  const [geminiStatus, setGeminiStatus] = useState<GeminiHealthStatus>({
    state: 'unverified',
    model: 'gemini-3.5-flash-lite',
    apiKeyConfigured: false,
  });

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? conversations[0];

  // Persist to localStorage
  useEffect(() => {
    saveTicketsToStorage(tickets);
  }, [tickets]);

  useEffect(() => {
    saveConversationsToStorage(conversations);
  }, [conversations]);

  useEffect(() => {
    saveActiveConversationId(activeConversationId);
  }, [activeConversationId]);

  useEffect(() => {
    saveActivityLogsToStorage(activities);
  }, [activities]);

  useEffect(() => {
    saveMacrosToStorage(macros);
  }, [macros]);

  const checkGeminiHealth = useCallback(async (isTestAction = false) => {
    setGeminiStatus((prev) => ({ ...prev, state: 'checking' }));
    try {
      const endpoint = isTestAction
        ? '/api/health/gemini/test'
        : '/api/health/gemini';
      const res = await fetch(endpoint, {
        method: isTestAction ? 'POST' : 'GET',
      });
      const rawText = await res.text();
      let data: GeminiHealthStatus | null = null;
      try {
        data = JSON.parse(rawText) as GeminiHealthStatus;
      } catch {
        data = null;
      }
      if (!data || typeof data.state !== 'string') {
        setGeminiStatus((prev) => ({
          ...prev,
          state: 'error',
          errorCode: res.status === 404 ? 'API_NOT_FOUND' : 'INVALID_RESPONSE',
          errorMessage: `Backend endpoint returned HTTP ${res.status} without valid JSON. Make sure the /api serverless handler is deployed with GEMINI_API_KEY configured.`,
        }));
        return;
      }
      setGeminiStatus(data);
    } catch (err) {
      setGeminiStatus((prev) => ({
        ...prev,
        state: 'error',
        errorCode: 'NETWORK_ERROR',
        errorMessage:
          err instanceof Error
            ? `Failed to reach server: ${err.message}`
            : 'Unable to reach backend health endpoint.',
      }));
    }
  }, []);

  useEffect(() => {
    void checkGeminiHealth(false);
    fetch('/api/config')
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return null;
        return (await res.json()) as {
          model?: string;
          systemInstruction?: string;
        };
      })
      .then((cfg) => {
        if (!cfg) return;
        if (cfg.systemInstruction) setSystemInstruction(cfg.systemInstruction);
        if (cfg.model) {
          setGeminiStatus((prev) => ({ ...prev, model: cfg.model! }));
        }
      })
      .catch(() => {
        // Non-fatal; health check reports server reachability
      });
  }, [checkGeminiHealth]);

  const appendActivity = useCallback((act: AgentActivityEvent) => {
    setActivities((prev) => {
      const existingIdx = prev.findIndex((item) => item.id === act.id);
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = act;
        return copy;
      }
      return [...prev, act];
    });
  }, []);

  const updateConversation = useCallback(
    (
      convId: string,
      updater: (conv: SupportConversation) => SupportConversation
    ) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? updater(c) : c))
      );
    },
    []
  );

  const sendMessage = useCallback(
    async (
      userText: string,
      overrideHistory?: SupportConversation['messages'],
      targetConv?: SupportConversation
    ) => {
      const conv = targetConv ?? activeConversation;
      const convId = conv.id;
      const trimmed = userText.trim();
      if (!trimmed || isStreaming) return;

      setLastError(null);
      setStreamingText('');
      setStreamingToolRecords([]);
      setStreamingReasoningSteps([]);
      setIsStreaming(true);

      const priorMessages = overrideHistory ?? conv.messages;
      const userMsgId = `msg-u-${Date.now()}`;
      const now = new Date().toISOString();

      const updatedMessages = [
        ...priorMessages,
        {
          id: userMsgId,
          role: 'user' as const,
          content: trimmed,
          timestamp: now,
        },
      ];

      updateConversation(convId, (c) => ({
        ...c,
        title:
          priorMessages.length === 0
            ? trimmed.slice(0, 44) + (trimmed.length > 44 ? '...' : '')
            : c.title,
        updatedAt: now,
        messages: updatedMessages,
      }));

      try {
        const response = await fetch('/api/support/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversationId: convId,
            message: trimmed,
            previousInteractionId:
              overrideHistory ? undefined : conv.previousInteractionId,
            history: priorMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            currentContext: conv.context,
          }),
        });

        if (!response.ok) {
          let errMsg = `Server error (${response.status})`;
          try {
            const errBody = (await response.json()) as { error?: string };
            if (errBody.error) errMsg = errBody.error;
          } catch {
            // Keep HTTP status fallback
          }
          setLastError(errMsg);
          setIsStreaming(false);
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
          setLastError('Streaming response body is unavailable.');
          setIsStreaming(false);
          return;
        }

        const decoder = new TextDecoder();
        let buffer = '';
        let collectedText = '';
        let latestContext: ConversationContext = conv.context;
        let nextInteractionId = conv.previousInteractionId;
        let toolSummary: string[] = [];
        let collectedRecords: ToolRecordCard[] = [];
        let collectedReasoning: string[] = [];
        let streamError: string | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const frames = buffer.split('\n\n');
          buffer = frames.pop() ?? '';

          for (const frame of frames) {
            const lines = frame.split('\n');
            let eventName = 'message';
            let dataLine = '';
            for (const line of lines) {
              if (line.startsWith('event:')) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith('data:')) {
                dataLine += line.slice(5).trim();
              }
            }
            if (!dataLine) continue;

            try {
              const payload = JSON.parse(dataLine);
              if (eventName === 'delta' && typeof payload.text === 'string') {
                collectedText += payload.text;
                setStreamingText(collectedText);
              } else if (eventName === 'activity') {
                const act = payload as AgentActivityEvent;
                appendActivity(act);
                if (act.status === 'completed' && act.kind !== 'response_generated') {
                  collectedReasoning = [...collectedReasoning, act.title];
                  setStreamingReasoningSteps(collectedReasoning);
                }
              } else if (eventName === 'context') {
                latestContext = payload as ConversationContext;
                updateConversation(convId, (c) => ({
                  ...c,
                  context: latestContext,
                }));
              } else if (eventName === 'tool_record') {
                collectedRecords = [
                  ...collectedRecords,
                  payload as ToolRecordCard,
                ];
                setStreamingToolRecords(collectedRecords);
              } else if (eventName === 'ticket_created') {
                const newTicket = payload as SupportTicket;
                setTickets((prev) => [newTicket, ...prev]);
              } else if (eventName === 'error') {
                streamError =
                  typeof payload.message === 'string'
                    ? payload.message
                    : 'Gemini API error occurred.';
              } else if (eventName === 'done') {
                if (typeof payload.interactionId === 'string') {
                  nextInteractionId = payload.interactionId;
                }
                if (payload.context) {
                  latestContext = payload.context as ConversationContext;
                }
                if (Array.isArray(payload.toolCallsSummary)) {
                  toolSummary = payload.toolCallsSummary as string[];
                }
                if (Array.isArray(payload.toolRecords)) {
                  collectedRecords = payload.toolRecords as ToolRecordCard[];
                }
                if (Array.isArray(payload.reasoningSteps)) {
                  collectedReasoning = payload.reasoningSteps as string[];
                }
                if (typeof payload.fullText === 'string' && !collectedText) {
                  collectedText = payload.fullText;
                }
              }
            } catch {
              // Ignore malformed partial SSE frames
            }
          }
        }

        if (streamError) {
          setLastError(streamError);
        } else if (collectedText.trim()) {
          const assistantMsg = {
            id: `msg-a-${Date.now()}`,
            role: 'assistant' as const,
            content: collectedText.trim(),
            timestamp: new Date().toISOString(),
            citations: latestContext.retrievedArticles,
            toolCallsSummary: toolSummary,
            toolRecords: collectedRecords,
            reasoningSteps: collectedReasoning,
          };
          updateConversation(convId, (c) => ({
            ...c,
            updatedAt: new Date().toISOString(),
            previousInteractionId: nextInteractionId,
            context: latestContext,
            messages: [...c.messages, assistantMsg],
          }));
        } else {
          setLastError('Gemini finished without returning a text response.');
        }
      } catch (err) {
        setLastError(
          err instanceof Error
            ? err.message
            : 'Network failure while contacting support backend.'
        );
      } finally {
        setStreamingText('');
        setStreamingToolRecords([]);
        setStreamingReasoningSteps([]);
        setIsStreaming(false);
      }
    },
    [
      activeConversation,
      appendActivity,
      isStreaming,
      updateConversation,
    ]
  );

  const handleRetryLast = useCallback(() => {
    if (isStreaming) return;
    const msgs = activeConversation.messages;
    if (msgs.length === 0) return;

    const lastMsg = msgs[msgs.length - 1];
    if (lastMsg.role === 'user') {
      // Last assistant attempt failed; re-send last user prompt without duplicating it
      const prior = msgs.slice(0, -1);
      void sendMessage(lastMsg.content, prior);
      return;
    }

    // Retry from the last user turn
    let lastUserIdx = -1;
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx >= 0) {
      const prior = msgs.slice(0, lastUserIdx);
      const prompt = msgs[lastUserIdx].content;
      void sendMessage(prompt, prior);
    }
  }, [activeConversation.messages, isStreaming, sendMessage]);

  const handleNewConversation = () => {
    const fresh = createInitialConversation(`conv-${Date.now()}`);
    setConversations((prev) => [fresh, ...prev]);
    setActiveConversationId(fresh.id);
    setLastError(null);
  };

  const handleClearConversation = () => {
    const reset = createInitialConversation(activeConversation.id);
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConversation.id ? reset : c))
    );
    setActivities((prev) =>
      prev.filter((a) => a.conversationId !== activeConversation.id)
    );
    setLastError(null);
  };

  const handleUpdateTicket = (
    id: string,
    patch: Partial<Pick<SupportTicket, 'status' | 'priority'>>
  ) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, ...patch, updatedAt: new Date().toISOString() }
          : t
      )
    );
  };

  const handleCreateTicket = (input: {
    customer: string;
    subject: string;
    description: string;
    category: TicketCategory;
    priority: TicketPriority;
  }) => {
    const now = new Date().toISOString();
    const newTicket: SupportTicket = {
      id: `TKT-${Math.floor(3000 + Math.random() * 6999)}`,
      customer: input.customer,
      subject: input.subject,
      description: input.description,
      category: input.category,
      priority: input.priority,
      status: 'Open',
      conversationSummary: input.description,
      createdAt: now,
      updatedAt: now,
      isDemoData: true,
    };
    setTickets((prev) => [newTicket, ...prev]);
    setSelectedTicketId(newTicket.id);
  };

  const handleResetDemoData = () => {
    const fresh = resetAllDemoStorage();
    setTickets(fresh.tickets);
    setConversations(fresh.conversations);
    setActiveConversationId(fresh.conversations[0].id);
    setActivities(fresh.activityLogs);
    setMacros(fresh.macros);
    setSelectedTicketId(null);
    setLastError(null);
  };

  const handleInvestigateInWorkspace = useCallback(
    (prompt: string) => {
      if (isStreaming) {
        setActivePage('workspace');
        return;
      }
      const fresh = createInitialConversation(`conv-${Date.now()}`);
      setConversations((prev) => [fresh, ...prev]);
      setActiveConversationId(fresh.id);
      setLastError(null);
      setActivePage('workspace');
      void sendMessage(prompt, [], fresh);
    },
    [isStreaming, sendMessage]
  );

  const handleEscalateConversation = useCallback(() => {
    const ctx = activeConversation.context;
    const now = new Date().toISOString();
    const lastAssistant = [...activeConversation.messages]
      .reverse()
      .find((m) => m.role === 'assistant');

    const newTicket: SupportTicket = {
      id: `TKT-${Math.floor(3000 + Math.random() * 6999)}`,
      customer: ctx.accountId ?? 'mayalin_studio',
      subject: ctx.currentIssue || activeConversation.title,
      description:
        lastAssistant?.content.slice(0, 260) ??
        'Escalated from AI Support Workspace troubleshooting session.',
      category: ctx.category,
      priority: ctx.priority === 'Low' ? 'Normal' : ctx.priority,
      status: ctx.escalationRecommended ? 'Escalated' : 'Open',
      conversationSummary:
        lastAssistant?.reasoningSteps?.join(' | ') ||
        `Escalated from conversation ${activeConversation.id}.`,
      createdAt: now,
      updatedAt: now,
      isDemoData: true,
    };

    setTickets((prev) => [newTicket, ...prev]);
    setSelectedTicketId(newTicket.id);
    setActivePage('tickets');
  }, [activeConversation]);

  const handleAddMacro = (input: {
    label: string;
    category: string;
    prompt: string;
  }) => {
    const custom: SupportMacro = {
      id: `macro-${Date.now()}`,
      label: input.label,
      category: input.category,
      prompt: input.prompt,
      isCustom: true,
    };
    setMacros((prev) => [...prev, custom]);
  };

  const handleDeleteMacro = (id: string) => {
    setMacros((prev) => prev.filter((m) => m.id !== id));
  };

  const openTicketCount = tickets.filter(
    (t) => t.status !== 'Resolved'
  ).length;
  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-50 text-slate-900">
      <TopBar
        activePage={activePage}
        geminiStatus={geminiStatus}
        tickets={tickets}
        openTicketCount={openTicketCount}
        activityCount={activities.length}
        onNavigate={setActivePage}
        onSelectTicketFromSearch={(ticketId) => {
          setSelectedTicketId(ticketId);
          setActivePage('tickets');
        }}
        onSelectArticleFromSearch={(articleId) => {
          setSelectedArticleId(articleId);
          setActivePage('knowledge');
        }}
        onInvestigateFromSearch={handleInvestigateInWorkspace}
        onToggleContextPanel={() => setContextPanelOpen((prev) => !prev)}
        contextPanelOpen={contextPanelOpen}
        onResetDemoData={handleResetDemoData}
      />

      <main className="relative flex min-h-0 flex-1 overflow-hidden">
          {activePage === 'workspace' && (
            <WorkspaceView
              conversations={conversations}
              activeConversation={activeConversation}
              activities={activities}
              macros={macros}
              isStreaming={isStreaming}
              streamingText={streamingText}
              streamingToolRecords={streamingToolRecords}
              streamingReasoningSteps={streamingReasoningSteps}
              lastError={lastError}
              geminiStatus={geminiStatus}
              contextPanelOpen={contextPanelOpen}
              onToggleContextPanel={() => setContextPanelOpen((prev) => !prev)}
              onCloseContextPanel={() => setContextPanelOpen(false)}
              onSelectConversation={(id) => {
                setActiveConversationId(id);
                setLastError(null);
              }}
              onNewConversation={handleNewConversation}
              onClearConversation={handleClearConversation}
              onSendMessage={(msg) => void sendMessage(msg)}
              onRetryLast={handleRetryLast}
              onEscalateConversation={handleEscalateConversation}
              onOpenKbArticle={(articleId) => {
                setSelectedArticleId(articleId);
                setActivePage('knowledge');
              }}
              onOpenTicket={(ticketId) => {
                setSelectedTicketId(ticketId);
                setActivePage('tickets');
              }}
              onOpenActivityLogs={() => setActivePage('activity')}
            />
          )}

          {activePage === 'overview' && (
            <OverviewView
              tickets={tickets}
              conversations={conversations}
              activities={activities}
              onNavigate={setActivePage}
              onOpenTicket={(ticketId) => {
                setSelectedTicketId(ticketId);
                setActivePage('tickets');
              }}
              onOpenTicketFilter={(status) => {
                setTicketFilterPreset((prev) => ({
                  status,
                  version: prev.version + 1,
                }));
                setSelectedTicketId(null);
                setActivePage('tickets');
              }}
              onOpenConversation={(convId) => {
                setActiveConversationId(convId);
                setActivePage('workspace');
              }}
              onInvestigateInWorkspace={handleInvestigateInWorkspace}
            />
          )}

          {activePage === 'tickets' && (
            <TicketsView
              tickets={tickets}
              selectedTicketId={selectedTicketId}
              initialStatusFilter={ticketFilterPreset}
              onSelectTicket={setSelectedTicketId}
              onUpdateTicket={handleUpdateTicket}
              onCreateTicket={handleCreateTicket}
              onInvestigateTicket={(ticket) => {
                const jobNote = ticket.relatedJobId
                  ? ` and publishing job ${ticket.relatedJobId}`
                  : '';
                handleInvestigateInWorkspace(
                  `Please investigate support ticket ${ticket.id} for account ${ticket.customer}${jobNote}. Issue: ${ticket.subject}`
                );
              }}
            />
          )}

          {activePage === 'knowledge' && (
            <KnowledgeBaseView
              selectedArticleId={selectedArticleId}
              onSelectArticle={setSelectedArticleId}
              onAskAiAboutArticle={(articleTitle) => {
                handleInvestigateInWorkspace(
                  `Can you explain "${articleTitle}" and how it works in Blotato?`
                );
              }}
            />
          )}

          {activePage === 'tools' && (
            <ToolsAndMacrosView
              macros={macros}
              onAddMacro={handleAddMacro}
              onDeleteMacro={handleDeleteMacro}
              onRunInWorkspace={handleInvestigateInWorkspace}
              onOpenTicket={(ticketId) => {
                setSelectedTicketId(ticketId);
                setActivePage('tickets');
              }}
            />
          )}

          {activePage === 'activity' && (
            <ActivityLogsView
              activities={activities}
              onClearLogs={() => setActivities([])}
            />
          )}

          {activePage === 'settings' && (
            <SettingsView
              geminiStatus={geminiStatus}
              systemInstruction={systemInstruction}
              onTestConnection={() => void checkGeminiHealth(true)}
              onResetDemoData={handleResetDemoData}
            />
          )}
        {activePage !== 'workspace' && (
          <button
            type="button"
            onClick={() => setActivePage('workspace')}
            className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2.5 text-[13px] font-medium text-white shadow-lg shadow-indigo-600/25 transition-all hover:bg-indigo-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Ask AI</span>
          </button>
        )}
      </main>
    </div>
  );
}
