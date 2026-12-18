import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardStats,
  filterAndSortTickets,
  SEED_DEMO_TICKETS,
} from './demoData.ts';
import { searchKnowledgeBase } from './knowledgeBase.ts';
import { isSafeUrl, parseMarkdownBlocks } from './markdown.ts';
import { executeSupportTool } from '../server/tools.ts';

test('searchKnowledgeBase retrieves relevant articles and supports category filter', () => {
  const mcpHits = searchKnowledgeBase('MCP integration github');
  assert.ok(mcpHits.length > 0);
  assert.ok(mcpHits.some((h) => h.article.id === 'kb-blotato-mcp'));

  const igHits = searchKnowledgeBase('media validation scheduled post failed', 'Publishing & Scheduling');
  assert.ok(igHits.length > 0);
  assert.equal(igHits[0].article.category, 'Publishing & Scheduling');
  assert.ok(!igHits[0].excerpt.includes('**'));

  const tierHits = searchKnowledgeBase('rate limit 429 webhook');
  assert.ok(tierHits.length > 0);
  assert.ok(
    tierHits.some(
      (h) =>
        h.article.id === 'kb-tiers-rate-limits' ||
        h.article.id === 'kb-webhooks-automation-tools'
    )
  );
});

test('executeSupportTool handles all 6 server tools accurately', () => {
  const kbOutcome = executeSupportTool('searchKnowledgeBase', {
    query: 'comment to DM automation',
  });
  assert.ok((kbOutcome.retrievedArticles?.length ?? 0) > 0);

  const accOutcome = executeSupportTool('getDemoAccountOverview', {
    accountId: 'mayalin_studio',
  });
  assert.equal(accOutcome.inspectedAccount?.accountId, 'mayalin_studio');
  assert.equal(accOutcome.toolRecord?.kind, 'account');
  if (accOutcome.toolRecord?.kind === 'account') {
    assert.equal(accOutcome.toolRecord.data.accountId, 'mayalin_studio');
  }

  const aliasOutcome = executeSupportTool('getDemoAccountOverview', {
    accountId: 'demo_creator_01',
  });
  assert.equal(aliasOutcome.inspectedAccount?.accountId, 'mayalin_studio');

  const missingAcc = executeSupportTool('getDemoAccountOverview', {
    accountId: 'nonexistent_user',
  });
  assert.equal(missingAcc.result.found, false);
  assert.equal(missingAcc.toolRecord, undefined);

  const jobOutcome = executeSupportTool('getDemoPublishingJob', {
    jobId: '1042',
  });
  assert.equal(jobOutcome.result.found, true);
  assert.equal(jobOutcome.inferredPriority, 'High');
  assert.equal(jobOutcome.toolRecord?.kind, 'job');
  if (jobOutcome.toolRecord?.kind === 'job') {
    assert.equal(jobOutcome.toolRecord.data.jobId, 'JOB-1042');
  }

  const job429Outcome = executeSupportTool('getDemoPublishingJob', {
    jobId: 'JOB-1046',
  });
  assert.equal(job429Outcome.result.found, true);
  assert.equal(job429Outcome.inferredPriority, 'High');
  assert.equal(job429Outcome.inspectedAccount?.accountId, 'veloce_labs');

  const intOutcome = executeSupportTool('inspectDemoIntegration', {
    platform: 'YouTube',
    accountId: 'mayalin_studio',
  });
  assert.equal(intOutcome.result.found, true);
  assert.equal(intOutcome.toolRecord?.kind, 'integration');

  const tierOutcome = executeSupportTool('inspectDemoTierAndLimits', {
    accountId: 'veloce_labs',
  });
  assert.equal(tierOutcome.result.found, true);
  assert.equal(tierOutcome.inferredCategory, 'Tiers & Quotas');
  assert.equal(tierOutcome.inferredPriority, 'High');
  assert.equal(tierOutcome.toolRecord?.kind, 'tier');
  if (tierOutcome.toolRecord?.kind === 'tier') {
    assert.equal(tierOutcome.toolRecord.data.apiCurrentRpm, 1640);
    assert.equal(tierOutcome.toolRecord.data.apiRateLimitRpm, 1500);
  }

  const ticketOutcome = executeSupportTool('createSupportTicket', {
    issue: 'Reel media validation error on JOB-1042',
    description: 'Customer requested escalation after media re-encode check.',
    category: 'Publishing & Scheduling',
    priority: 'High',
    conversationSummary: 'Checked JOB-1042 and verified landscape aspect ratio failure.',
    customerAccount: 'mayalin_studio',
  });
  assert.ok(ticketOutcome.createdTicket?.id.startsWith('TKT-'));
  assert.equal(ticketOutcome.createdTicket?.customer, 'mayalin_studio');
  assert.equal(ticketOutcome.toolRecord?.kind, 'ticket');
});

test('filterAndSortTickets and computeDashboardStats produce exact counts', () => {
  const stats = computeDashboardStats(SEED_DEMO_TICKETS);
  assert.equal(stats.totalTickets, SEED_DEMO_TICKETS.length);
  assert.equal(
    stats.openTickets +
      stats.inProgressTickets +
      stats.waitingTickets +
      stats.escalatedTickets +
      stats.resolvedTickets,
    stats.totalTickets
  );

  const highPriority = filterAndSortTickets(SEED_DEMO_TICKETS, {
    search: '',
    status: 'All',
    priority: 'High',
    sortBy: 'updated_desc',
  });
  assert.ok(highPriority.every((t) => t.priority === 'High'));
});

test('parseMarkdownBlocks and isSafeUrl block unsafe URL schemes and parse code/lists', () => {
  assert.equal(isSafeUrl('https://help.blotato.com/'), true);
  assert.equal(isSafeUrl('#kb:kb-blotato-mcp'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>'), false);

  const blocks = parseMarkdownBlocks(
    '### Steps\n1. Check [Guide](#kb:kb-scheduled-posts-failures) for **`JOB-1042`**\n2. **X (`@veloce_labs`):** Connected\n\n---\n\n```json\n{"ok":true}\n```'
  );
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'list');
  if (blocks[1].type === 'list') {
    const boldWithCode = blocks[1].items[1].find((t) => t.type === 'bold');
    assert.ok(boldWithCode?.children?.some((c) => c.type === 'code' && c.text === '@veloce_labs'));
  }
  assert.equal(blocks[2].type, 'hr');
  assert.equal(blocks[3].type, 'code');
});
