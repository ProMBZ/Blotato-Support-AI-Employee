import type {
  DemoAccount,
  DemoIntegrationDiagnostic,
  DemoPublishingJob,
  DemoTierLimits,
  SupportConversation,
  SupportMacro,
  SupportTicket,
  TicketPriority,
  TicketStatus,
} from './types.ts';

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    accountId: 'mayalin_studio',
    displayName: 'Maya Lin · Creator Studio',
    planLabel: 'Creator Workspace',
    status: 'Attention Needed',
    isDemoData: true,
    platforms: [
      {
        platform: 'Instagram',
        status: 'Connected',
        handle: '@mayalin.creates',
        lastChecked: '2026-12-18 02:45 UTC',
        notes: 'OAuth connection active; recent Reel job JOB-1042 failed media validation.',
      },
      {
        platform: 'TikTok',
        status: 'Connected',
        handle: '@mayalin_studio',
        lastChecked: '2026-12-18 02:45 UTC',
        notes: 'Publishing queue healthy (JOB-1043 published successfully).',
      },
      {
        platform: 'YouTube',
        status: 'Not Connected',
        lastChecked: '2026-12-18 02:45 UTC',
        notes: 'Channel authorization not yet completed in this workspace.',
      },
      {
        platform: 'LinkedIn',
        status: 'Connected',
        handle: 'Maya Lin',
        lastChecked: '2026-12-18 02:45 UTC',
        notes: 'Scheduled job JOB-1044 queued for upcoming window.',
      },
    ],
  },
  {
    accountId: 'northstar_ops',
    displayName: 'Northstar Social Ops',
    planLabel: 'Team Workspace',
    status: 'Attention Needed',
    isDemoData: true,
    platforms: [
      {
        platform: 'Instagram',
        status: 'Re-auth Required',
        handle: '@northstar.brand',
        lastChecked: '2026-12-18 01:30 UTC',
        notes: 'OAuth token expired; JOB-1045 blocked until re-authenticated.',
      },
      {
        platform: 'LinkedIn',
        status: 'Connected',
        handle: 'Northstar Ops',
        lastChecked: '2026-12-18 01:30 UTC',
        notes: 'Publishing and analytics read scope healthy.',
      },
      {
        platform: 'X',
        status: 'Connected',
        handle: '@northstar_hq',
        lastChecked: '2026-12-18 01:30 UTC',
        notes: 'Publishing permissions active.',
      },
    ],
  },
  {
    accountId: 'signalcraft_media',
    displayName: 'Signal Craft Media',
    planLabel: 'Creator Workspace',
    status: 'Active',
    isDemoData: true,
    platforms: [
      {
        platform: 'YouTube',
        status: 'Connected',
        handle: 'Signal Craft',
        lastChecked: '2026-12-18 02:10 UTC',
        notes: 'Shorts and standard uploads authorized.',
      },
      {
        platform: 'TikTok',
        status: 'Connected',
        handle: '@signalcraft',
        lastChecked: '2026-12-18 02:10 UTC',
        notes: 'Connected and healthy.',
      },
      {
        platform: 'Instagram',
        status: 'Connected',
        handle: '@signalcraft.media',
        lastChecked: '2026-12-18 02:10 UTC',
        notes: 'Comment and DM automation permissions enabled.',
      },
    ],
  },
  {
    accountId: 'veloce_labs',
    displayName: 'Veloce Commerce Labs',
    planLabel: 'Enterprise API Workspace',
    status: 'Attention Needed',
    isDemoData: true,
    platforms: [
      {
        platform: 'X',
        status: 'Connected',
        handle: '@veloce_labs',
        lastChecked: '2026-12-18 03:15 UTC',
        notes: 'High-volume webhook + blotato-mcp pipeline active; recent burst hit rate limit on JOB-1046.',
      },
      {
        platform: 'LinkedIn',
        status: 'Connected',
        handle: 'Veloce Commerce Labs',
        lastChecked: '2026-12-18 03:15 UTC',
        notes: 'Connected with organization publishing and analytics scopes.',
      },
      {
        platform: 'Instagram',
        status: 'Connected',
        handle: '@velocelabs',
        lastChecked: '2026-12-18 03:15 UTC',
        notes: 'Connected and healthy.',
      },
    ],
  },
];

export const DEMO_PUBLISHING_JOBS: DemoPublishingJob[] = [
  {
    jobId: 'JOB-1042',
    accountId: 'mayalin_studio',
    platform: 'Instagram',
    contentType: 'Reel Video (MP4)',
    captionPreview: '3 workflow habits that save 5 hours every week...',
    status: 'Failed',
    scheduledAt: '2026-12-18 02:00 UTC',
    updatedAt: '2026-12-18 02:01 UTC',
    errorCode: 'MEDIA_VALIDATION_ERROR',
    errorSummary:
      'Video stream aspect ratio (16:9 landscape, 1920x1080) and audio codec check failed Instagram Reel pre-flight requirements.',
    diagnostics: [
      'Account connection (mayalin_studio -> Instagram) is active.',
      'Uploaded clip dimensions detected as 1920x1080 (landscape); Reels require 9:16 vertical framing (1080x1920) with H.264 video and AAC audio.',
      'Pre-flight media validation stopped the publish attempt prior to delivery.',
    ],
    recommendedSteps: [
      'Export the clip in 9:16 vertical format (1080x1920) using MP4 (H.264 video, AAC audio).',
      'Keep video duration and file size within Instagram Reel guidelines.',
      'Replace the media asset on the scheduled item and retry publishing.',
    ],
    isDemoData: true,
  },
  {
    jobId: 'JOB-1043',
    accountId: 'mayalin_studio',
    platform: 'TikTok',
    contentType: 'Short Video (MP4)',
    captionPreview: 'Behind the scenes of our December content batching sprint',
    status: 'Published',
    scheduledAt: '2026-12-17 18:00 UTC',
    updatedAt: '2026-12-17 18:00 UTC',
    diagnostics: [
      'Account connection (mayalin_studio -> TikTok) verified healthy.',
      'Media validation passed (1080x1920, 42s, H.264/AAC).',
      'Post confirmed delivered in publishing log.',
    ],
    recommendedSteps: [
      'No troubleshooting required; post is already published.',
      'Check the Analytics view for post-level engagement updates once platform metrics sync.',
    ],
    isDemoData: true,
  },
  {
    jobId: 'JOB-1044',
    accountId: 'mayalin_studio',
    platform: 'LinkedIn',
    contentType: 'Carousel Document + Text',
    captionPreview: 'How we structure cross-platform distribution for 2027...',
    status: 'Pending',
    scheduledAt: '2026-12-18 16:00 UTC',
    updatedAt: '2026-12-18 02:30 UTC',
    diagnostics: [
      'Job is queued in the publishing pipeline for 2026-12-18 16:00 UTC.',
      'LinkedIn connection for mayalin_studio is active and pre-flight asset checks passed.',
    ],
    recommendedSteps: [
      'No action needed while status is Pending ahead of the scheduled window.',
      'Re-check after 16:05 UTC to confirm final delivery.',
    ],
    isDemoData: true,
  },
  {
    jobId: 'JOB-1045',
    accountId: 'northstar_ops',
    platform: 'Instagram',
    contentType: 'Feed Carousel (3 images)',
    captionPreview: 'Q1 creator campaign checklist for brand partners',
    status: 'Failed',
    scheduledAt: '2026-12-18 01:15 UTC',
    updatedAt: '2026-12-18 01:15 UTC',
    errorCode: 'AUTH_TOKEN_EXPIRED',
    errorSummary:
      'OAuth authorization expired for Instagram on northstar_ops before the scheduled publish window.',
    diagnostics: [
      'Instagram connection status shows Re-auth Required.',
      'Publishing cannot proceed until OAuth permissions are refreshed.',
    ],
    recommendedSteps: [
      'Reconnect the Instagram account inside Integrations and confirm all publishing permissions are granted.',
      'Verify the Instagram professional account remains linked to its associated Facebook Page.',
      'Retry the scheduled job once reconnection completes.',
    ],
    isDemoData: true,
  },
  {
    jobId: 'JOB-1046',
    accountId: 'veloce_labs',
    platform: 'X',
    contentType: 'Multi-Thread Launch Update + Webhook',
    captionPreview: 'Announcing our Q1 merchant automation toolkit across 14 regional feeds...',
    status: 'Failed',
    scheduledAt: '2026-12-18 03:10 UTC',
    updatedAt: '2026-12-18 03:11 UTC',
    errorCode: 'RATE_LIMIT_429',
    errorSummary:
      'API burst limit exceeded (1,640 / 1,500 req/min on Enterprise API tier) from concurrent Make/webhook retries.',
    diagnostics: [
      'X OAuth connection for @veloce_labs is healthy (Connected).',
      'Concurrent webhook triggers from Make/n8n caused 1,640 req/min vs the 1,500 req/min Enterprise API workspace allowance.',
      'Automated queue paused retry for 120 seconds to protect account rate limits.',
    ],
    recommendedSteps: [
      'Throttle parallel webhook triggers in Make/n8n and batch multi-region requests.',
      'Enable exponential backoff (starting at 5s) on HTTP 429 responses.',
      'Escalate via a support ticket if temporary launch burst capacity is required.',
    ],
    isDemoData: true,
  },
];

export const DEMO_INTEGRATION_DIAGNOSTICS: DemoIntegrationDiagnostic[] = [
  {
    accountId: 'mayalin_studio',
    platform: 'Instagram',
    connectionStatus: 'Connected',
    oauthScopeHealth: 'Healthy',
    lastSyncAt: '2026-12-18 02:45 UTC',
    findings: [
      'OAuth connection is active for @mayalin.creates.',
      'Publishing, comment read/reply, and DM automation scopes are active.',
    ],
    recommendedSteps: [
      'Integration is healthy; if a specific post failed (such as JOB-1042), inspect the job media validation details.',
    ],
    isDemoData: true,
  },
  {
    accountId: 'mayalin_studio',
    platform: 'YouTube',
    connectionStatus: 'Not Connected',
    oauthScopeHealth: 'Not Configured',
    lastSyncAt: '2026-12-18 02:45 UTC',
    findings: [
      'No YouTube channel has been linked to mayalin_studio yet.',
      'Authorization is required before scheduling Shorts or video uploads to YouTube.',
    ],
    recommendedSteps: [
      'Start the YouTube connection flow while signed into the Google account that owns the target channel.',
      'Approve channel upload and analytics permissions on the OAuth consent prompt.',
    ],
    isDemoData: true,
  },
  {
    accountId: 'mayalin_studio',
    platform: 'TikTok',
    connectionStatus: 'Connected',
    oauthScopeHealth: 'Healthy',
    lastSyncAt: '2026-12-18 02:45 UTC',
    findings: ['TikTok integration for @mayalin_studio is connected and healthy.'],
    recommendedSteps: ['No remediation required.'],
    isDemoData: true,
  },
  {
    accountId: 'mayalin_studio',
    platform: 'LinkedIn',
    connectionStatus: 'Connected',
    oauthScopeHealth: 'Healthy',
    lastSyncAt: '2026-12-18 02:45 UTC',
    findings: ['LinkedIn integration is connected and ready for scheduled posts.'],
    recommendedSteps: ['No remediation required.'],
    isDemoData: true,
  },
  {
    accountId: 'northstar_ops',
    platform: 'Instagram',
    connectionStatus: 'Re-auth Required',
    oauthScopeHealth: 'Expired / Missing Scope',
    lastSyncAt: '2026-12-18 01:30 UTC',
    findings: [
      'OAuth token for @northstar.brand expired or lost required publishing permissions.',
      'Scheduled post JOB-1045 failed as a result of this expired session.',
    ],
    recommendedSteps: [
      'Disconnect and reconnect @northstar.brand to issue a fresh OAuth token.',
      'Verify the Instagram account is set to Professional (Business or Creator) and linked to the expected Facebook Page.',
    ],
    isDemoData: true,
  },
  {
    accountId: 'veloce_labs',
    platform: 'X',
    connectionStatus: 'Connected',
    oauthScopeHealth: 'Healthy',
    lastSyncAt: '2026-12-18 03:15 UTC',
    findings: [
      'OAuth credentials for @veloce_labs are healthy.',
      'Downstream failure on JOB-1046 was caused by API rate-limit burst throttling (429), not OAuth expiration.',
    ],
    recommendedSteps: [
      'Add retry backoff and batch webhook calls to stay under 1,500 req/min.',
    ],
    isDemoData: true,
  },
];

export const DEMO_TIER_LIMITS: DemoTierLimits[] = [
  {
    accountId: 'mayalin_studio',
    tierName: 'Creator',
    billingCadence: 'Monthly',
    scheduledPostsUsed: 48,
    scheduledPostsLimit: 150,
    connectedChannelsUsed: 3,
    connectedChannelsLimit: 6,
    apiRateLimitRpm: 60,
    apiCurrentRpm: 12,
    webhooksConfigured: 1,
    webhooksLimit: 2,
    mcpAccessEnabled: true,
    supportSlaLabel: 'Standard Support SLA',
    notes: 'Healthy quota headroom; Instagram Reel failure JOB-1042 is media-format related, not quota-related.',
    isDemoData: true,
  },
  {
    accountId: 'northstar_ops',
    tierName: 'Team / Agency',
    billingCadence: 'Annual',
    scheduledPostsUsed: 612,
    scheduledPostsLimit: 1000,
    connectedChannelsUsed: 18,
    connectedChannelsLimit: 25,
    apiRateLimitRpm: 300,
    apiCurrentRpm: 94,
    webhooksConfigured: 6,
    webhooksLimit: 10,
    mcpAccessEnabled: true,
    supportSlaLabel: 'Priority Agency SLA',
    notes: 'Within limits; active issue is Instagram OAuth re-authentication on @northstar.brand.',
    isDemoData: true,
  },
  {
    accountId: 'signalcraft_media',
    tierName: 'Creator',
    billingCadence: 'Annual',
    scheduledPostsUsed: 84,
    scheduledPostsLimit: 150,
    connectedChannelsUsed: 3,
    connectedChannelsLimit: 6,
    apiRateLimitRpm: 60,
    apiCurrentRpm: 8,
    webhooksConfigured: 0,
    webhooksLimit: 2,
    mcpAccessEnabled: false,
    supportSlaLabel: 'Standard Support SLA',
    notes: 'All channels connected and within monthly quota.',
    isDemoData: true,
  },
  {
    accountId: 'veloce_labs',
    tierName: 'Enterprise API',
    billingCadence: 'Annual',
    scheduledPostsUsed: 7420,
    scheduledPostsLimit: 10000,
    connectedChannelsUsed: 46,
    connectedChannelsLimit: 100,
    apiRateLimitRpm: 1500,
    apiCurrentRpm: 1640,
    webhooksConfigured: 28,
    webhooksLimit: 50,
    mcpAccessEnabled: true,
    supportSlaLabel: 'Dedicated Engineering Escalation',
    notes: 'API burst currently exceeding 1,500 req/min limit (1,640 req/min observed), triggering RATE_LIMIT_429 on JOB-1046.',
    isDemoData: true,
  },
];

export const SEED_SUPPORT_MACROS: SupportMacro[] = [
  {
    id: 'macro-job-1042',
    label: 'JOB-1042 Media Error',
    category: 'Publishing',
    prompt: 'Inspect publishing job JOB-1042 for mayalin_studio and explain the root cause and fix.',
  },
  {
    id: 'macro-oauth-reauth',
    label: 'OAuth Check',
    category: 'Integrations',
    prompt: 'Check Instagram integration health for northstar_ops and JOB-1045.',
  },
  {
    id: 'macro-tier-limits',
    label: 'Tier & Rate Limits',
    category: 'Tiers & Quotas',
    prompt: 'Inspect tier quotas and rate limits for veloce_labs and check JOB-1046.',
  },
  {
    id: 'macro-mcp-guide',
    label: 'MCP & Webhooks',
    category: 'Developer Tools',
    prompt: 'How do blotato-mcp and webhook automations (Make, Zapier, n8n) handle rate limits and retries?',
  },
  {
    id: 'macro-comment-dm',
    label: 'Comment-to-DM',
    category: 'Automation',
    prompt: 'How do I set up comment-to-DM automation safely without triggering unintended replies?',
  },
  {
    id: 'macro-escalate',
    label: 'Escalate Case',
    category: 'Tickets',
    prompt: 'Create a High priority support ticket summarizing our findings so far for engineering review.',
  },
];

export const SEED_DEMO_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-2041',
    customer: 'northstar_ops',
    subject: 'Instagram integration requires re-authentication after password reset',
    description:
      'Scheduled carousel JOB-1045 failed because the Instagram OAuth session expired after a team password change.',
    category: 'Social Integrations',
    priority: 'High',
    status: 'Open',
    conversationSummary:
      'Customer reported failed Instagram post JOB-1045. Diagnostics confirmed expired OAuth session on northstar_ops. Provided reconnection checklist.',
    createdAt: '2026-12-18T01:22:00.000Z',
    updatedAt: '2026-12-18T01:25:00.000Z',
    relatedJobId: 'JOB-1045',
    isDemoData: true,
  },
  {
    id: 'TKT-2042',
    customer: 'signalcraft_media',
    subject: 'Comment-to-DM trigger keyword matching verification',
    description:
      'Customer asked how to configure keyword triggers for an Instagram Reel campaign without firing on unrelated replies.',
    category: 'Comment & DM Automation',
    priority: 'Normal',
    status: 'Resolved',
    conversationSummary:
      'Explained Comment-to-DM trigger keyword setup, permission checks, and secondary-account testing workflow.',
    createdAt: '2026-12-17T19:10:00.000Z',
    updatedAt: '2026-12-17T20:05:00.000Z',
    isDemoData: true,
  },
  {
    id: 'TKT-2043',
    customer: 'mayalin_studio',
    subject: 'YouTube channel connection guidance for Shorts scheduling',
    description:
      'Customer wants to connect a brand channel to mayalin_studio before next week’s launch.',
    category: 'Social Integrations',
    priority: 'Low',
    status: 'Waiting for Customer',
    conversationSummary:
      'Checked mayalin_studio and confirmed YouTube is currently not connected. Shared OAuth connection steps and waiting for customer confirmation.',
    createdAt: '2026-12-17T14:40:00.000Z',
    updatedAt: '2026-12-17T15:12:00.000Z',
    isDemoData: true,
  },
  {
    id: 'TKT-2044',
    customer: 'northstar_ops',
    subject: 'MCP server local client handshake troubleshooting',
    description:
      'Engineering team integrating blotato-mcp with an internal AI workflow needs guidance on validating environment configuration.',
    category: 'MCP & AI Agents',
    priority: 'Urgent',
    status: 'Escalated',
    conversationSummary:
      'Provided official github.com/blotato/blotato-mcp reference and escalated custom workspace transport debugging to human support engineering.',
    createdAt: '2026-12-16T11:15:00.000Z',
    updatedAt: '2026-12-17T09:00:00.000Z',
    isDemoData: true,
  },
];

export const SUGGESTED_QUESTIONS: string[] = [
  'Why did my scheduled Instagram post fail?',
  'How do I set up comment-to-DM automation?',
  'How can I schedule content across multiple platforms?',
  'Where can I find my post analytics?',
];

export const WELCOME_MESSAGE = `Hi! I can inspect publishing jobs, check workspace tier limits, troubleshoot OAuth connections, and search the Blotato knowledge base.`;

export function createInitialConversation(id = 'conv-default-1'): SupportConversation {
  const now = new Date().toISOString();
  return {
    id,
    title: 'New Support Session',
    createdAt: now,
    updatedAt: now,
    messages: [],
    context: {
      accountId: null,
      connectedPlatforms: [],
      currentIssue: 'Awaiting customer inquiry',
      sentiment: 'Neutral',
      category: 'General Inquiry',
      priority: 'Normal',
      confidence: 'Medium',
      escalationRecommended: false,
      retrievedArticles: [],
    },
  };
}

export interface TicketFilterOptions {
  search: string;
  status: TicketStatus | 'All';
  priority: TicketPriority | 'All';
  sortBy: 'updated_desc' | 'created_desc' | 'priority_desc';
}

const PRIORITY_WEIGHT: Record<TicketPriority, number> = {
  Urgent: 4,
  High: 3,
  Normal: 2,
  Low: 1,
};

export function filterAndSortTickets(
  tickets: SupportTicket[],
  options: TicketFilterOptions
): SupportTicket[] {
  const query = options.search.trim().toLowerCase();

  const filtered = tickets.filter((ticket) => {
    if (options.status !== 'All' && ticket.status !== options.status) {
      return false;
    }
    if (options.priority !== 'All' && ticket.priority !== options.priority) {
      return false;
    }
    if (query.length > 0) {
      const hay = `${ticket.id} ${ticket.customer} ${ticket.subject} ${ticket.category} ${ticket.description}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'priority_desc') {
      const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (diff !== 0) return diff;
    }
    if (options.sortBy === 'created_desc') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export interface DashboardStats {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  waitingTickets: number;
  escalatedTickets: number;
  resolvedTickets: number;
  priorityBreakdown: Record<TicketPriority, number>;
}

export function computeDashboardStats(tickets: SupportTicket[]): DashboardStats {
  const priorityBreakdown: Record<TicketPriority, number> = {
    Urgent: 0,
    High: 0,
    Normal: 0,
    Low: 0,
  };

  let openTickets = 0;
  let inProgressTickets = 0;
  let waitingTickets = 0;
  let escalatedTickets = 0;
  let resolvedTickets = 0;

  for (const ticket of tickets) {
    priorityBreakdown[ticket.priority] = (priorityBreakdown[ticket.priority] ?? 0) + 1;
    if (ticket.status === 'Open') openTickets++;
    else if (ticket.status === 'In Progress') inProgressTickets++;
    else if (ticket.status === 'Waiting for Customer') waitingTickets++;
    else if (ticket.status === 'Escalated') escalatedTickets++;
    else if (ticket.status === 'Resolved') resolvedTickets++;
  }

  return {
    totalTickets: tickets.length,
    openTickets,
    inProgressTickets,
    waitingTickets,
    escalatedTickets,
    resolvedTickets,
    priorityBreakdown,
  };
}
