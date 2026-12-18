export type NavPage =
  | 'overview'
  | 'workspace'
  | 'tickets'
  | 'knowledge'
  | 'tools'
  | 'activity'
  | 'settings';

export type TicketStatus =
  | 'Open'
  | 'In Progress'
  | 'Waiting for Customer'
  | 'Escalated'
  | 'Resolved';

export type TicketPriority = 'Low' | 'Normal' | 'High' | 'Urgent';

export type TicketCategory =
  | 'Publishing & Scheduling'
  | 'Social Integrations'
  | 'Comment & DM Automation'
  | 'Analytics'
  | 'MCP & AI Agents'
  | 'Webhooks & API'
  | 'Tiers & Quotas'
  | 'General Inquiry';

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  description: string;
  content: string;
  sourceUrl: string;
  sourceLabel: string;
  isDemoContent: boolean;
  lastReviewed: string;
  tags: string[];
}

export interface KnowledgeSearchHit {
  article: KnowledgeArticle;
  score: number;
  excerpt: string;
}

export interface DemoPlatformConnection {
  platform: 'Instagram' | 'TikTok' | 'YouTube' | 'LinkedIn' | 'X' | 'Threads';
  status: 'Connected' | 'Not Connected' | 'Re-auth Required';
  handle?: string;
  lastChecked: string;
  notes: string;
}

export interface DemoTierLimits {
  accountId: string;
  tierName: 'Creator' | 'Team / Agency' | 'Enterprise API';
  billingCadence: 'Monthly' | 'Annual';
  scheduledPostsUsed: number;
  scheduledPostsLimit: number;
  connectedChannelsUsed: number;
  connectedChannelsLimit: number;
  apiRateLimitRpm: number;
  apiCurrentRpm: number;
  webhooksConfigured: number;
  webhooksLimit: number;
  mcpAccessEnabled: boolean;
  supportSlaLabel: string;
  notes: string;
  isDemoData: true;
}

export interface DemoAccount {
  accountId: string;
  displayName: string;
  planLabel: string;
  status: 'Active' | 'Attention Needed';
  isDemoData: true;
  platforms: DemoPlatformConnection[];
}

export type DemoJobStatus = 'Failed' | 'Published' | 'Pending';

export interface DemoPublishingJob {
  jobId: string;
  accountId: string;
  platform: DemoPlatformConnection['platform'];
  contentType: string;
  captionPreview: string;
  status: DemoJobStatus;
  scheduledAt: string;
  updatedAt: string;
  errorCode?: string;
  errorSummary?: string;
  diagnostics: string[];
  recommendedSteps: string[];
  isDemoData: true;
}

export interface DemoIntegrationDiagnostic {
  accountId: string;
  platform: DemoPlatformConnection['platform'];
  connectionStatus: DemoPlatformConnection['status'];
  oauthScopeHealth: 'Healthy' | 'Expired / Missing Scope' | 'Not Configured';
  lastSyncAt: string;
  findings: string[];
  recommendedSteps: string[];
  isDemoData: true;
}

export interface SupportTicket {
  id: string;
  customer: string;
  subject: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  conversationSummary: string;
  createdAt: string;
  updatedAt: string;
  relatedJobId?: string;
  isDemoData: boolean;
}

export interface SupportMacro {
  id: string;
  label: string;
  category: string;
  prompt: string;
  isCustom?: boolean;
}

export type AgentActivityKind =
  | 'intent_classification'
  | 'knowledge_retrieval'
  | 'tool_call'
  | 'tool_result'
  | 'response_generated'
  | 'error';

export interface AgentActivityEvent {
  id: string;
  timestamp: string;
  conversationId: string;
  kind: AgentActivityKind;
  title: string;
  detail: string;
  toolName?: string;
  status: 'running' | 'completed' | 'failed';
}

export interface RetrievedSourceRef {
  id: string;
  title: string;
  category: string;
  sourceUrl: string;
  excerpt: string;
  isDemoContent: boolean;
}

export type ToolRecordCard =
  | { kind: 'job'; data: DemoPublishingJob }
  | { kind: 'account'; data: DemoAccount }
  | { kind: 'integration'; data: DemoIntegrationDiagnostic }
  | { kind: 'tier'; data: DemoTierLimits }
  | { kind: 'ticket'; data: SupportTicket };

export interface ConversationContext {
  accountId: string | null;
  connectedPlatforms: DemoPlatformConnection[];
  currentIssue: string;
  sentiment: 'Calm' | 'Constructive' | 'Frustrated' | 'Urgent' | 'Neutral';
  category: TicketCategory;
  priority: TicketPriority;
  confidence: 'High' | 'Medium' | 'Low';
  escalationRecommended: boolean;
  retrievedArticles: RetrievedSourceRef[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: RetrievedSourceRef[];
  toolCallsSummary?: string[];
  toolRecords?: ToolRecordCard[];
  reasoningSteps?: string[];
  error?: string;
}

export interface SupportConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  previousInteractionId?: string;
  messages: ChatMessage[];
  context: ConversationContext;
}

export interface GeminiHealthStatus {
  state: 'unverified' | 'checking' | 'connected' | 'error';
  model: string;
  apiKeyConfigured: boolean;
  verifiedAt?: string;
  latencyMs?: number;
  errorMessage?: string;
  errorCode?: string;
}
