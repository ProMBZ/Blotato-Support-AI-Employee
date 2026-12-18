import {
  createInitialConversation,
  SEED_DEMO_TICKETS,
  SEED_SUPPORT_MACROS,
} from '../shared/demoData.ts';
import type {
  AgentActivityEvent,
  SupportConversation,
  SupportMacro,
  SupportTicket,
} from '../shared/types.ts';

const STORAGE_KEYS = {
  tickets: 'blotato_support_v2_tickets',
  conversations: 'blotato_support_v2_conversations',
  activeConversationId: 'blotato_support_v2_active_conv_id',
  activityLogs: 'blotato_support_v2_activity_logs',
  macros: 'blotato_support_v2_macros',
} as const;

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadTicketsFromStorage(): SupportTicket[] {
  if (typeof window === 'undefined') return SEED_DEMO_TICKETS;
  const parsed = safeParseJson<SupportTicket[] | null>(
    window.localStorage.getItem(STORAGE_KEYS.tickets),
    null
  );
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed;
  }
  return SEED_DEMO_TICKETS;
}

export function saveTicketsToStorage(tickets: SupportTicket[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.tickets, JSON.stringify(tickets));
}

export function loadConversationsFromStorage(): SupportConversation[] {
  if (typeof window === 'undefined') return [createInitialConversation()];
  const parsed = safeParseJson<SupportConversation[] | null>(
    window.localStorage.getItem(STORAGE_KEYS.conversations),
    null
  );
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed;
  }
  return [createInitialConversation()];
}

export function saveConversationsToStorage(conversations: SupportConversation[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(
    STORAGE_KEYS.conversations,
    JSON.stringify(conversations)
  );
}

export function loadActiveConversationId(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(STORAGE_KEYS.activeConversationId);
}

export function saveActiveConversationId(id: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.activeConversationId, id);
}

export function loadActivityLogsFromStorage(): AgentActivityEvent[] {
  if (typeof window === 'undefined') return [];
  const parsed = safeParseJson<AgentActivityEvent[] | null>(
    window.localStorage.getItem(STORAGE_KEYS.activityLogs),
    null
  );
  return Array.isArray(parsed) ? parsed : [];
}

export function saveActivityLogsToStorage(logs: AgentActivityEvent[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(
    STORAGE_KEYS.activityLogs,
    JSON.stringify(logs.slice(-200))
  );
}

export function loadMacrosFromStorage(): SupportMacro[] {
  if (typeof window === 'undefined') return SEED_SUPPORT_MACROS;
  const parsed = safeParseJson<SupportMacro[] | null>(
    window.localStorage.getItem(STORAGE_KEYS.macros),
    null
  );
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed;
  }
  return SEED_SUPPORT_MACROS;
}

export function saveMacrosToStorage(macros: SupportMacro[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.macros, JSON.stringify(macros));
}

export function resetAllDemoStorage(): {
  tickets: SupportTicket[];
  conversations: SupportConversation[];
  activityLogs: AgentActivityEvent[];
  macros: SupportMacro[];
} {
  const freshConv = createInitialConversation(`conv-${Date.now()}`);
  const freshTickets = [...SEED_DEMO_TICKETS];
  const freshLogs: AgentActivityEvent[] = [];
  const freshMacros = [...SEED_SUPPORT_MACROS];

  if (typeof window !== 'undefined') {
    saveTicketsToStorage(freshTickets);
    saveConversationsToStorage([freshConv]);
    saveActiveConversationId(freshConv.id);
    saveActivityLogsToStorage(freshLogs);
    saveMacrosToStorage(freshMacros);
  }

  return {
    tickets: freshTickets,
    conversations: [freshConv],
    activityLogs: freshLogs,
    macros: freshMacros,
  };
}
