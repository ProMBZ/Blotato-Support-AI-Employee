import type { KnowledgeArticle, KnowledgeSearchHit } from './types.ts';

export const KNOWLEDGE_BASE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'kb-multiplatform-publishing',
    title: 'Multi-Platform Social Media Publishing',
    category: 'Publishing & Scheduling',
    description:
      'Overview of creating, adapting, and publishing content across connected social channels using Blotato.',
    content: `Blotato enables creators and teams to compose and distribute social media posts across multiple connected platforms from a unified workflow.

### Key Capabilities
- Prepare content once and tailor captions or media formats per destination network.
- Publish immediately or queue posts for upcoming time slots across supported social channels.
- Manage drafts and cross-platform distribution from a centralized workspace.

### Troubleshooting Publishing Failures
1. Confirm the destination social account remains connected and authorized.
2. Verify media formatting (aspect ratio, file size, duration, and video/audio codecs) matches the target platform's requirements.
3. Check whether an API rate limit or temporary platform outage interrupted delivery.`,
    sourceUrl: 'https://help.blotato.com/',
    sourceLabel: 'Blotato Help Center',
    isDemoContent: false,
    lastReviewed: '2026-12-01',
    tags: ['publishing', 'multi-platform', 'cross-post', 'distribution', 'social'],
  },
  {
    id: 'kb-scheduled-posts-failures',
    title: 'Scheduled Posts & Failed Job Diagnostics',
    category: 'Publishing & Scheduling',
    description:
      'How scheduled posting works and common reasons a scheduled post can fail or stall in queue.',
    content: `Scheduled posts allow you to queue content in advance so Blotato publishes automatically at your chosen date and time.

### Common Reasons a Scheduled Post Fails
- **Media Validation Issues**: Video resolution, aspect ratio, file size, or audio encoding does not meet the target social network's publishing requirements (for example, Instagram Reels aspect ratio or container format constraints).
- **Expired Account Authorization**: OAuth permissions for the social profile expired or were revoked between scheduling time and publish time.
- **Missing Required Assets**: An attachment failed pre-flight checks or was removed before execution.
- **Platform Rate Limits or Transient Errors**: Temporary upstream API throttling on the destination network.

### Recommended Next Steps
1. Inspect the publishing job details to identify the exact platform and failure reason.
2. Re-encode or resize media to match destination specifications if a media validation error occurred.
3. Re-authenticate the social connection if an authorization error is reported.
4. Reschedule or retry the post once the underlying issue is resolved.`,
    sourceUrl: 'https://help.blotato.com/',
    sourceLabel: 'Blotato Help Center',
    isDemoContent: false,
    lastReviewed: '2026-12-01',
    tags: ['scheduled', 'failed', 'instagram', 'queue', 'job', 'media', 'error'],
  },
  {
    id: 'kb-content-calendar',
    title: 'Using the Content Calendar',
    category: 'Publishing & Scheduling',
    description:
      'Plan, visualize, and organize upcoming social media posts across days and weeks in the content calendar.',
    content: `Blotato includes a Content Calendar view to help creators and teams visualize scheduled and published posts over time.

### Core Capabilities
- View upcoming scheduled posts organized chronologically across connected social accounts.
- Spot scheduling gaps or overlapping posts across platforms.
- Coordinate multi-platform campaigns by reviewing planned release windows in one calendar view.

### Best Practices
- Group multi-platform launches on the calendar and stagger platform-specific variations when testing audience engagement windows.
- Review pending queue items ahead of major campaign dates to verify every destination account shows an active connection.`,
    sourceUrl: 'https://help.blotato.com/',
    sourceLabel: 'Blotato Help Center',
    isDemoContent: false,
    lastReviewed: '2026-12-01',
    tags: ['calendar', 'schedule', 'planning', 'timeline', 'queue'],
  },
  {
    id: 'kb-social-integrations',
    title: 'Connecting Social Accounts & Integration Troubleshooting',
    category: 'Social Integrations',
    description:
      'How social account connections work and steps to resolve disconnected or failing integrations.',
    content: `Connecting your social media accounts allows Blotato to publish posts, manage interactions, and gather post performance data on your behalf.

### Integration Requirements
- Social platforms require explicit OAuth authorization and the necessary publishing/messaging permissions during sign-in.
- For Instagram business/creator workflows, platforms often require the Instagram professional account to be properly linked to its associated Facebook Page and Business permissions.

### Troubleshooting Connection Issues
1. Verify you are signed into the correct social profile in your browser before initiating connection.
2. Confirm the account meets platform requirements (e.g., professional/creator/business account status where required by the network).
3. Ensure all requested permissions were granted rather than partially unchecked during the OAuth consent prompt.
4. If an existing connection stops working, disconnect and reconnect the integration to refresh authorization.`,
    sourceUrl: 'https://help.blotato.com/',
    sourceLabel: 'Blotato Help Center',
    isDemoContent: false,
    lastReviewed: '2026-12-01',
    tags: ['connect', 'integration', 'oauth', 'instagram', 'tiktok', 'youtube', 'account'],
  },
  {
    id: 'kb-comment-dm-management',
    title: 'Comment & Direct Message (DM) Management',
    category: 'Comment & DM Automation',
    description:
      'Manage audience comments and direct messages across supported social channels from Blotato.',
    content: `Blotato provides comment and direct message (DM) management capabilities so creators can respond to audience engagement without switching across multiple native apps.

### Core Capabilities
- Review and respond to incoming comments and DMs on supported social channels.
- Combine engagement management with automated workflows to reply promptly to common audience triggers.

### Operational Notes
- Ensure messaging and comment permissions were granted when connecting the social account.
- Platform-specific messaging windows and anti-spam rules still apply on each social network.`,
    sourceUrl: 'https://help.blotato.com/',
    sourceLabel: 'Blotato Help Center',
    isDemoContent: false,
    lastReviewed: '2026-12-01',
    tags: ['comments', 'dm', 'direct message', 'inbox', 'engagement'],
  },
  {
    id: 'kb-comment-to-dm-automation',
    title: 'Setting Up Comment-to-DM Automations',
    category: 'Comment & DM Automation',
    description:
      'Automatically send a direct message when a user comments a trigger keyword on your post.',
    content: `Comment-to-DM automation lets you automatically send a direct message to users who leave a qualifying comment (such as a keyword) on a supported social post.

### Core Concepts
- **Trigger**: A comment left on a selected post or matching specified trigger keywords.
- **Automated Action**: Sending an automated DM reply (for example, sharing a resource, guide, or follow-up prompt) and optionally replying to the public comment.

### Setup & Verification Checklist
1. Confirm your target social account (e.g., Instagram) is connected with both comment and messaging permissions enabled.
2. Choose the post or campaign scope and define clear trigger keywords (avoid overly broad single-letter triggers).
3. Author a concise, helpful DM message that complies with the social network's messaging policies.
4. Test the trigger with a secondary account to confirm the DM delivers as expected.`,
    sourceUrl: 'https://help.blotato.com/',
    sourceLabel: 'Blotato Help Center',
    isDemoContent: false,
    lastReviewed: '2026-12-01',
    tags: ['comment-to-dm', 'automation', 'keyword', 'trigger', 'dm', 'instagram'],
  },
  {
    id: 'kb-analytics',
    title: 'Post Analytics & Performance Insights',
    category: 'Analytics',
    description:
      'Track post performance, engagement signals, and publishing outcomes across your connected channels.',
    content: `Blotato includes analytics capabilities to help you understand how published posts perform across connected social platforms.

### Core Capabilities
- View performance and engagement metrics for published content in one place rather than checking every social app individually.
- Compare outcomes across posts and channels to refine your publishing schedule and content strategy.

### Troubleshooting Missing Analytics
1. Confirm the post finished publishing successfully rather than remaining in Pending or Failed status.
2. Allow time after publishing for the destination network to report initial impressions and engagement.
3. Verify the social integration still has active read/insights permissions.`,
    sourceUrl: 'https://help.blotato.com/',
    sourceLabel: 'Blotato Help Center',
    isDemoContent: false,
    lastReviewed: '2026-12-01',
    tags: ['analytics', 'metrics', 'insights', 'performance', 'views', 'engagement'],
  },
  {
    id: 'kb-blotato-mcp',
    title: 'Blotato MCP Integration Overview',
    category: 'MCP & AI Agents',
    description:
      'Connect AI clients and coding assistants to Blotato workflows using the Model Context Protocol (MCP).',
    content: `Blotato provides an official Model Context Protocol (MCP) integration documented at blotato.com/mcp and open-sourced at github.com/blotato/blotato-mcp.

### What Blotato MCP Enables
- Allows compatible AI agents and MCP clients to interact programmatically with Blotato's content creation and social publishing tools.
- Bridges external AI assistants (such as desktop or IDE MCP clients) with Blotato publishing workflows via standardized MCP tool definitions.

### Troubleshooting MCP Connections
1. Confirm your MCP client configuration matches the setup instructions in the official \`blotato/blotato-mcp\` repository.
2. Verify your MCP server process can reach the network and has valid authentication credentials configured in your environment.
3. Check client logs for tool schema or transport handshake errors when restarting the MCP host.`,
    sourceUrl: 'https://www.blotato.com/mcp',
    sourceLabel: 'Blotato MCP Documentation',
    isDemoContent: false,
    lastReviewed: '2026-12-01',
    tags: ['mcp', 'model context protocol', 'ai agent', 'github', 'blotato-mcp', 'integration'],
  },
  {
    id: 'kb-ai-agent-integrations',
    title: 'AI Agent & Workflow Automation via blotato-mcp',
    category: 'MCP & AI Agents',
    description:
      'Using the blotato-mcp open-source repository to automate content generation and publishing workflows with AI agents.',
    content: `The \`blotato/blotato-mcp\` repository on GitHub provides the MCP server implementation for connecting AI agents to Blotato.

### Key Capabilities
- Exposes Blotato capabilities as structured MCP tools that an AI agent can invoke during autonomous or human-in-the-loop workflows.
- Supports connecting external agent frameworks and MCP-compatible tools to schedule, draft, or manage content pipelines.

### Reference Repository
For exact installation steps, supported environment variables, and the current tool list, refer directly to the official repository at \`https://github.com/blotato/blotato-mcp\`.`,
    sourceUrl: 'https://github.com/blotato/blotato-mcp',
    sourceLabel: 'GitHub · blotato/blotato-mcp',
    isDemoContent: false,
    lastReviewed: '2026-12-01',
    tags: ['ai', 'agent', 'automation', 'mcp', 'github', 'repository', 'workflow'],
  },
  {
    id: 'kb-tiers-rate-limits',
    title: 'Workspace Tiers, Publishing Quotas & Rate Limits',
    category: 'Tiers & Quotas',
    description:
      'Reference guide for workspace plans, connected channel allowances, webhook slots, and API/MCP rate-limit thresholds.',
    content: `Workspace plans govern monthly scheduled post allowances, connected social channels, webhook slots, and API/MCP requests per minute.

### Workspace Tier Quotas
- **Creator**: Up to 150 scheduled posts/month, 6 connected social channels, 2 webhook endpoints, and 60 API/MCP requests/minute.
- **Team / Agency**: Up to 1,000 scheduled posts/month, 25 connected social channels, 10 webhook endpoints, and 300 API/MCP requests/minute.
- **Enterprise API**: Up to 10,000 scheduled posts/month, 100 connected social channels, 50 webhook endpoints, and 1,500 API/MCP requests/minute.

### Handling Rate-Limit Errors (HTTP 429)
1. Inspect the workspace tier usage using \`inspectDemoTierAndLimits\` before retrying bursts.
2. Batch scheduled multi-platform jobs with exponential backoff instead of firing parallel synchronous webhook triggers.
3. Escalate via a support ticket if an Enterprise API burst limit must be temporarily raised for a product launch.`,
    sourceUrl: 'https://help.blotato.com/',
    sourceLabel: 'Blotato Help Center',
    isDemoContent: false,
    lastReviewed: '2026-12-18',
    tags: ['tier', 'plan', 'quota', 'rate limit', '429', 'enterprise', 'creator', 'agency', 'limits'],
  },
  {
    id: 'kb-webhooks-automation-tools',
    title: 'Webhooks, Make, Zapier & n8n Pipeline Troubleshooting',
    category: 'Webhooks & API',
    description:
      'Diagnosing webhook payloads, automation connector timeouts (Make, Zapier, n8n), and scheduled publishing triggers.',
    content: `Blotato workflows frequently connect with external automation tools such as Make, Zapier, n8n, and custom backend webhooks alongside \`blotato-mcp\`.

### Common Webhook & Automation Failures
- **Rate-Limit Throttling (HTTP 429)**: External Make/Zapier scenarios firing rapid loops can exceed the workspace per-minute API budget.
- **Malformed Media URLs**: Passing expiring Google Drive or temporary signed URLs causes downstream social platform media fetchers to fail before publishing.
- **Missing OAuth Refresh**: Even healthy Make/n8n triggers cannot publish if the underlying social channel connection requires re-authentication.

### Engineering Triage Checklist
1. Verify the target workspace tier and current requests-per-minute consumption.
2. Confirm media URLs return public \`200 OK\` responses with valid \`Content-Type\` headers (\`video/mp4\`, \`image/jpeg\`, \`image/png\`).
3. Check the exact failed job ID (e.g., \`JOB-1046\`) to distinguish rate-limit retries from media or OAuth token failures.`,
    sourceUrl: 'https://www.blotato.com/mcp',
    sourceLabel: 'Blotato Automation & MCP',
    isDemoContent: false,
    lastReviewed: '2026-12-18',
    tags: ['webhook', 'api', 'make', 'zapier', 'n8n', '429', 'automation', 'payload', 'pipeline'],
  },
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

export function searchKnowledgeBase(
  query: string,
  category?: string
): KnowledgeSearchHit[] {
  const normalizedCategory = category?.trim().toLowerCase();
  const queryTokens = tokenize(query);

  const candidates = KNOWLEDGE_BASE_ARTICLES.filter((article) => {
    if (!normalizedCategory || normalizedCategory === 'all') return true;
    return article.category.toLowerCase().includes(normalizedCategory);
  });

  if (queryTokens.length === 0) {
    return candidates.map((article) => ({
      article,
      score: 1,
      excerpt: article.description,
    }));
  }

  const scored: KnowledgeSearchHit[] = [];

  for (const article of candidates) {
    const titleLower = article.title.toLowerCase();
    const descLower = article.description.toLowerCase();
    const contentLower = article.content.toLowerCase();
    const tagsLower = article.tags.map((t) => t.toLowerCase());

    let score = 0;
    for (const token of queryTokens) {
      if (titleLower.includes(token)) score += 6;
      if (tagsLower.some((tag) => tag.includes(token))) score += 5;
      if (descLower.includes(token)) score += 3;
      if (contentLower.includes(token)) score += 2;
    }

    // Bonus for exact phrase match
    const cleanQuery = query.trim().toLowerCase();
    if (cleanQuery.length > 2) {
      if (titleLower.includes(cleanQuery)) score += 8;
      if (contentLower.includes(cleanQuery)) score += 4;
    }

    if (score > 0) {
      // Extract best matching line/sentence as clean plain-text excerpt
      const lines = article.content
        .split('\n')
        .map((line) =>
          line
            .replace(/^\s*(?:\d+\.|[-*#]+)\s*/, '')
            .replace(/\*\*(.+?)\*\*/g, '$1')
            .replace(/`([^`]+)`/g, '$1')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/[*#]/g, '')
            .trim()
        )
        .filter((line) => line.length > 24);
      const matchingLine = lines.find((line) =>
        queryTokens.some((token) => line.toLowerCase().includes(token))
      );

      scored.push({
        article,
        score,
        excerpt: matchingLine || article.description,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 5);
}
