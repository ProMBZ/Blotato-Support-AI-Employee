import {
  DEMO_ACCOUNTS,
  DEMO_INTEGRATION_DIAGNOSTICS,
  DEMO_PUBLISHING_JOBS,
  DEMO_TIER_LIMITS,
} from '../shared/demoData.ts';
import { searchKnowledgeBase } from '../shared/knowledgeBase.ts';
import type {
  DemoAccount,
  RetrievedSourceRef,
  SupportTicket,
  TicketCategory,
  TicketPriority,
  ToolRecordCard,
} from '../shared/types.ts';

export const SUPPORT_TOOLS = [
  {
    type: 'function' as const,
    name: 'searchKnowledgeBase',
    description:
      'Search the Blotato support knowledge base for documented capabilities, workflows, and troubleshooting guides. Always call this before answering product or troubleshooting questions.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'Search keywords describing the customer question or feature (e.g., "scheduled Instagram post failed", "comment to DM", "MCP integration").',
        },
        category: {
          type: 'string',
          description:
            'Optional category filter: Publishing & Scheduling, Social Integrations, Comment & DM Automation, Analytics, MCP & AI Agents, Tiers & Quotas, or Webhooks & API.',
        },
      },
      required: ['query'],
    },
  },
  {
    type: 'function' as const,
    name: 'getDemoAccountOverview',
    description:
      'Inspect a customer workspace account to check connected social platforms and workspace status (e.g., mayalin_studio, northstar_ops, signalcraft_media, veloce_labs).',
    parameters: {
      type: 'object',
      properties: {
        accountId: {
          type: 'string',
          description: 'Customer workspace account identifier, such as mayalin_studio or veloce_labs.',
        },
      },
      required: ['accountId'],
    },
  },
  {
    type: 'function' as const,
    name: 'getDemoPublishingJob',
    description:
      'Retrieve publishing job status, platform, scheduled time, error details, and diagnostic findings for a publishing job ID (e.g., JOB-1042, JOB-1043, JOB-1044, JOB-1045, JOB-1046).',
    parameters: {
      type: 'object',
      properties: {
        jobId: {
          type: 'string',
          description: 'Publishing job identifier, e.g. JOB-1042 or JOB-1046.',
        },
      },
      required: ['jobId'],
    },
  },
  {
    type: 'function' as const,
    name: 'inspectDemoIntegration',
    description:
      'Inspect social platform integration health and OAuth diagnostic findings for a customer account.',
    parameters: {
      type: 'object',
      properties: {
        platform: {
          type: 'string',
          description: 'Social platform name, e.g. Instagram, TikTok, YouTube, LinkedIn, X.',
        },
        accountId: {
          type: 'string',
          description: 'Customer account identifier, e.g. mayalin_studio or northstar_ops.',
        },
      },
      required: ['platform', 'accountId'],
    },
  },
  {
    type: 'function' as const,
    name: 'inspectDemoTierAndLimits',
    description:
      'Inspect workspace plan tier, monthly scheduled post quota, connected channel allowances, webhook slots, and API/MCP rate-limit consumption (RPM) for a customer account.',
    parameters: {
      type: 'object',
      properties: {
        accountId: {
          type: 'string',
          description: 'Customer account identifier, e.g. veloce_labs or mayalin_studio.',
        },
      },
      required: ['accountId'],
    },
  },
  {
    type: 'function' as const,
    name: 'createSupportTicket',
    description:
      'Create a support escalation ticket and return its generated ticket ID. ONLY invoke this when the customer explicitly requests a ticket or approves escalating their issue.',
    parameters: {
      type: 'object',
      properties: {
        issue: {
          type: 'string',
          description: 'Concise ticket subject describing the customer issue.',
        },
        description: {
          type: 'string',
          description: 'Detailed description of the problem and what was checked.',
        },
        category: {
          type: 'string',
          description:
            'Ticket category: Publishing & Scheduling, Social Integrations, Comment & DM Automation, Analytics, MCP & AI Agents, Webhooks & API, Tiers & Quotas, or General Inquiry.',
        },
        priority: {
          type: 'string',
          description: 'Ticket priority: Low, Normal, High, or Urgent.',
        },
        conversationSummary: {
          type: 'string',
          description: 'Summary of the conversation, diagnostics run, and next steps.',
        },
        customerAccount: {
          type: 'string',
          description: 'Optional customer account identifier if known (e.g., mayalin_studio).',
        },
      },
      required: ['issue', 'description', 'category', 'priority', 'conversationSummary'],
    },
  },
];

export interface ToolExecutionOutcome {
  result: Record<string, unknown>;
  summaryText: string;
  toolRecord?: ToolRecordCard;
  retrievedArticles?: RetrievedSourceRef[];
  inspectedAccount?: DemoAccount;
  createdTicket?: SupportTicket;
  inferredCategory?: TicketCategory;
  inferredPriority?: TicketPriority;
  escalationRecommended?: boolean;
  detectedIssue?: string;
}

const VALID_CATEGORIES: TicketCategory[] = [
  'Publishing & Scheduling',
  'Social Integrations',
  'Comment & DM Automation',
  'Analytics',
  'MCP & AI Agents',
  'Webhooks & API',
  'Tiers & Quotas',
  'General Inquiry',
];

const VALID_PRIORITIES: TicketPriority[] = ['Low', 'Normal', 'High', 'Urgent'];

const ACCOUNT_ALIASES: Record<string, string> = {
  demo_creator_01: 'mayalin_studio',
  demo_agency_02: 'northstar_ops',
  demo_studio_03: 'signalcraft_media',
  demo_enterprise_04: 'veloce_labs',
};

function resolveAccountId(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  return ACCOUNT_ALIASES[trimmed] ?? trimmed;
}

function normalizeJobId(raw: string): string {
  const trimmed = raw.trim().toUpperCase();
  if (/^\d+$/.test(trimmed)) return `JOB-${trimmed}`;
  return trimmed;
}

function normalizeCategory(raw?: string): TicketCategory {
  if (!raw) return 'General Inquiry';
  const match = VALID_CATEGORIES.find(
    (c) => c.toLowerCase() === raw.trim().toLowerCase()
  );
  if (match) return match;
  const lower = raw.toLowerCase();
  if (lower.includes('publish') || lower.includes('schedul')) return 'Publishing & Scheduling';
  if (lower.includes('integrat') || lower.includes('connect') || lower.includes('account')) {
    return 'Social Integrations';
  }
  if (lower.includes('comment') || lower.includes('dm') || lower.includes('auto')) {
    return 'Comment & DM Automation';
  }
  if (lower.includes('analy')) return 'Analytics';
  if (lower.includes('mcp') || lower.includes('agent')) return 'MCP & AI Agents';
  if (lower.includes('webhook') || lower.includes('api') || lower.includes('zapier') || lower.includes('make')) {
    return 'Webhooks & API';
  }
  if (lower.includes('tier') || lower.includes('quota') || lower.includes('limit')) {
    return 'Tiers & Quotas';
  }
  return 'General Inquiry';
}

function normalizePriority(raw?: string): TicketPriority {
  if (!raw) return 'Normal';
  const match = VALID_PRIORITIES.find(
    (p) => p.toLowerCase() === raw.trim().toLowerCase()
  );
  return match ?? 'Normal';
}

export function executeSupportTool(
  toolName: string,
  rawArgs: unknown
): ToolExecutionOutcome {
  const args = (rawArgs && typeof rawArgs === 'object' ? rawArgs : {}) as Record<
    string,
    unknown
  >;

  switch (toolName) {
    case 'searchKnowledgeBase': {
      const query = String(args.query ?? '').trim();
      const category = typeof args.category === 'string' ? args.category : undefined;
      const hits = searchKnowledgeBase(query, category);

      const retrievedArticles: RetrievedSourceRef[] = hits.map((hit) => ({
        id: hit.article.id,
        title: hit.article.title,
        category: hit.article.category,
        sourceUrl: hit.article.sourceUrl,
        excerpt: hit.excerpt,
        isDemoContent: hit.article.isDemoContent,
      }));

      return {
        result: {
          query,
          matchCount: hits.length,
          articles: hits.map((hit) => ({
            id: hit.article.id,
            title: hit.article.title,
            category: hit.article.category,
            sourceUrl: hit.article.sourceUrl,
            isDemoContent: hit.article.isDemoContent,
            excerpt: hit.excerpt,
            content: hit.article.content,
          })),
        },
        summaryText:
          hits.length > 0
            ? `Found ${hits.length} relevant knowledge article${hits.length === 1 ? '' : 's'} for "${query}".`
            : `No knowledge base articles matched "${query}".`,
        retrievedArticles,
        inferredCategory: hits[0]
          ? normalizeCategory(hits[0].article.category)
          : undefined,
      };
    }

    case 'getDemoAccountOverview': {
      const rawAccountId = String(args.accountId ?? '').trim();
      const resolvedId = resolveAccountId(rawAccountId);
      const account = DEMO_ACCOUNTS.find(
        (acc) => acc.accountId.toLowerCase() === resolvedId
      );

      if (!account) {
        return {
          result: {
            found: false,
            requestedAccountId: rawAccountId,
            availableAccounts: DEMO_ACCOUNTS.map((a) => a.accountId),
            message:
              'No customer account matched that identifier. Available workspaces: mayalin_studio, northstar_ops, signalcraft_media, veloce_labs.',
          },
          summaryText: `No account found for "${rawAccountId}".`,
        };
      }

      return {
        result: {
          found: true,
          account,
        },
        summaryText: `Loaded overview for ${account.accountId} (${account.platforms.length} connected channel records).`,
        toolRecord: { kind: 'account', data: account },
        inspectedAccount: account,
      };
    }

    case 'getDemoPublishingJob': {
      const requestedJobId = normalizeJobId(String(args.jobId ?? ''));
      const job = DEMO_PUBLISHING_JOBS.find(
        (j) => j.jobId.toUpperCase() === requestedJobId
      );

      if (!job) {
        return {
          result: {
            found: false,
            requestedJobId,
            availableJobIds: DEMO_PUBLISHING_JOBS.map((j) => j.jobId),
            message:
              'No publishing job matched that ID. Available job IDs: JOB-1042, JOB-1043, JOB-1044, JOB-1045, JOB-1046.',
          },
          summaryText: `No publishing job found for "${requestedJobId}".`,
        };
      }

      const relatedAccount = DEMO_ACCOUNTS.find(
        (a) => a.accountId === job.accountId
      );

      return {
        result: {
          found: true,
          job,
        },
        summaryText: `Inspected ${job.jobId} (${job.platform} · ${job.status}).`,
        toolRecord: { kind: 'job', data: job },
        inspectedAccount: relatedAccount,
        inferredCategory: 'Publishing & Scheduling',
        inferredPriority: job.status === 'Failed' ? 'High' : 'Normal',
        escalationRecommended: job.status === 'Failed',
        detectedIssue: `${job.platform} job ${job.jobId} (${job.status})`,
      };
    }

    case 'inspectDemoIntegration': {
      const rawAccountId = String(args.accountId ?? '').trim();
      const resolvedId = resolveAccountId(rawAccountId);
      const platform = String(args.platform ?? '').trim();

      const diagnostic = DEMO_INTEGRATION_DIAGNOSTICS.find(
        (d) =>
          d.accountId.toLowerCase() === resolvedId &&
          d.platform.toLowerCase() === platform.toLowerCase()
      );

      const relatedAccount = DEMO_ACCOUNTS.find(
        (a) => a.accountId.toLowerCase() === resolvedId
      );

      if (!diagnostic) {
        return {
          result: {
            found: false,
            requestedAccountId: rawAccountId,
            requestedPlatform: platform,
            message:
              'No integration diagnostic record matched that account and platform combination.',
          },
          summaryText: `No integration diagnostic record found for ${platform} on ${rawAccountId || 'unknown account'}.`,
          inspectedAccount: relatedAccount,
        };
      }

      const needsAttention = diagnostic.connectionStatus !== 'Connected';

      return {
        result: {
          found: true,
          diagnostic,
        },
        summaryText: `Checked ${diagnostic.platform} integration for ${diagnostic.accountId}: ${diagnostic.connectionStatus}.`,
        toolRecord: { kind: 'integration', data: diagnostic },
        inspectedAccount: relatedAccount,
        inferredCategory: 'Social Integrations',
        inferredPriority: needsAttention ? 'High' : 'Normal',
        escalationRecommended: diagnostic.connectionStatus === 'Re-auth Required',
        detectedIssue: `${diagnostic.platform} integration (${diagnostic.connectionStatus})`,
      };
    }

    case 'inspectDemoTierAndLimits': {
      const rawAccountId = String(args.accountId ?? '').trim();
      const resolvedId = resolveAccountId(rawAccountId);
      const tier = DEMO_TIER_LIMITS.find(
        (t) => t.accountId.toLowerCase() === resolvedId
      );
      const relatedAccount = DEMO_ACCOUNTS.find(
        (a) => a.accountId.toLowerCase() === resolvedId
      );

      if (!tier) {
        return {
          result: {
            found: false,
            requestedAccountId: rawAccountId,
            availableAccounts: DEMO_TIER_LIMITS.map((t) => t.accountId),
            message: 'No workspace tier record matched that account ID.',
          },
          summaryText: `No tier quota found for "${rawAccountId}".`,
          inspectedAccount: relatedAccount,
        };
      }

      const overRpm = tier.apiCurrentRpm > tier.apiRateLimitRpm;

      return {
        result: {
          found: true,
          tier,
        },
        summaryText: `Checked ${tier.tierName} quotas for ${tier.accountId}: ${tier.apiCurrentRpm}/${tier.apiRateLimitRpm} req/min.`,
        toolRecord: { kind: 'tier', data: tier },
        inspectedAccount: relatedAccount,
        inferredCategory: 'Tiers & Quotas',
        inferredPriority: overRpm ? 'High' : 'Normal',
        escalationRecommended: overRpm,
        detectedIssue: overRpm
          ? `${tier.accountId} API rate limit exceeded (${tier.apiCurrentRpm}/${tier.apiRateLimitRpm} req/min)`
          : `${tier.tierName} (${tier.scheduledPostsUsed}/${tier.scheduledPostsLimit} posts)`,
      };
    }

    case 'createSupportTicket': {
      const issue = String(args.issue ?? '').trim() || 'Support Assistance Request';
      const description =
        String(args.description ?? '').trim() ||
        'Created during AI support troubleshooting session.';
      const category = normalizeCategory(
        typeof args.category === 'string' ? args.category : undefined
      );
      const priority = normalizePriority(
        typeof args.priority === 'string' ? args.priority : undefined
      );
      const conversationSummary =
        String(args.conversationSummary ?? '').trim() || description;
      const rawCustomer =
        typeof args.customerAccount === 'string' && args.customerAccount.trim()
          ? resolveAccountId(args.customerAccount)
          : 'mayalin_studio';

      const suffix = Math.floor(3000 + Math.random() * 6999);
      const now = new Date().toISOString();

      const ticket: SupportTicket = {
        id: `TKT-${suffix}`,
        customer: rawCustomer,
        subject: issue,
        description,
        category,
        priority,
        status: priority === 'Urgent' ? 'Escalated' : 'Open',
        conversationSummary,
        createdAt: now,
        updatedAt: now,
        isDemoData: true,
      };

      return {
        result: {
          created: true,
          ticket,
        },
        summaryText: `Created support ticket ${ticket.id} (${ticket.priority} · ${ticket.status}).`,
        toolRecord: { kind: 'ticket', data: ticket },
        createdTicket: ticket,
        inferredCategory: category,
        inferredPriority: priority,
      };
    }

    default:
      return {
        result: { error: `Unknown tool requested: ${toolName}` },
        summaryText: `Tool error: unknown function "${toolName}".`,
      };
  }
}
