import express, { type Express } from 'express';
import {
  DEMO_ACCOUNTS,
  DEMO_INTEGRATION_DIAGNOSTICS,
  DEMO_PUBLISHING_JOBS,
  DEMO_TIER_LIMITS,
} from '../shared/demoData.ts';
import {
  KNOWLEDGE_BASE_ARTICLES,
  searchKnowledgeBase,
} from '../shared/knowledgeBase.ts';
import {
  GEMINI_MODEL,
  isGeminiApiKeyConfigured,
  streamSupportTurn,
  SYSTEM_INSTRUCTION,
  verifyGeminiConnection,
} from './supportAgent.ts';
import { executeSupportTool, SUPPORT_TOOLS } from './tools.ts';

export function createApiApp(): Express {
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  // Non-secret server config endpoint
  app.get('/api/config', (_req, res) => {
    res.json({
      model: GEMINI_MODEL,
      apiKeyConfigured: isGeminiApiKeyConfigured(),
      systemInstruction: SYSTEM_INSTRUCTION,
      knowledgeCount: KNOWLEDGE_BASE_ARTICLES.length,
      demoAccountsCount: DEMO_ACCOUNTS.length,
      demoJobsCount: DEMO_PUBLISHING_JOBS.length,
    });
  });

  // Real Gemini connectivity verification endpoints
  app.get('/api/health/gemini', async (_req, res) => {
    const status = await verifyGeminiConnection();
    res.status(status.state === 'connected' ? 200 : 503).json(status);
  });

  app.post('/api/health/gemini/test', async (_req, res) => {
    const status = await verifyGeminiConnection();
    res.status(status.state === 'connected' ? 200 : 503).json(status);
  });

  // Knowledge base retrieval endpoint
  app.get('/api/knowledge', (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q : '';
    const category =
      typeof req.query.category === 'string' ? req.query.category : undefined;

    if (!query.trim() && (!category || category === 'All')) {
      res.json({
        articles: KNOWLEDGE_BASE_ARTICLES,
        total: KNOWLEDGE_BASE_ARTICLES.length,
      });
      return;
    }

    const hits = searchKnowledgeBase(query, category);
    res.json({
      articles: hits.map((h) => h.article),
      hits,
      total: hits.length,
    });
  });

  // Support workspace records
  app.get('/api/demo/records', (_req, res) => {
    res.json({
      isDemoData: true,
      accounts: DEMO_ACCOUNTS,
      jobs: DEMO_PUBLISHING_JOBS,
      diagnostics: DEMO_INTEGRATION_DIAGNOSTICS,
      tiers: DEMO_TIER_LIMITS,
    });
  });

  // Server-side support tool definitions & interactive execution
  app.get('/api/tools', (_req, res) => {
    res.json({ tools: SUPPORT_TOOLS });
  });

  app.post('/api/tools/run', (req, res) => {
    const body = req.body as { toolName?: unknown; args?: unknown };
    const toolName =
      typeof body?.toolName === 'string' ? body.toolName.trim() : '';
    if (!toolName) {
      res.status(400).json({ error: 'toolName is required.' });
      return;
    }
    const outcome = executeSupportTool(toolName, body?.args ?? {});
    res.json(outcome);
  });

  // Conversational AI support endpoint with real Gemini function calling & SSE streaming
  app.post('/api/support/chat', async (req, res) => {
    const body = req.body as {
      conversationId?: unknown;
      message?: unknown;
      previousInteractionId?: unknown;
      history?: unknown;
      currentContext?: unknown;
    };

    const message =
      typeof body?.message === 'string' ? body.message.trim() : '';
    const conversationId =
      typeof body?.conversationId === 'string' && body.conversationId.trim()
        ? body.conversationId.trim()
        : 'conv-default';

    if (!message) {
      res.status(400).json({ error: 'A customer message is required.' });
      return;
    }

    if (message.length > 4000) {
      res
        .status(400)
        .json({ error: 'Message exceeds maximum length of 4000 characters.' });
      return;
    }

    const history = Array.isArray(body?.history)
      ? body.history
          .filter(
            (item): item is { role: 'user' | 'assistant'; content: string } =>
              Boolean(item) &&
              typeof item === 'object' &&
              (item.role === 'user' || item.role === 'assistant') &&
              typeof item.content === 'string'
          )
          .slice(-20)
      : [];

    await streamSupportTurn(
      {
        conversationId,
        message,
        previousInteractionId:
          typeof body?.previousInteractionId === 'string'
            ? body.previousInteractionId
            : undefined,
        history,
        currentContext:
          body?.currentContext && typeof body.currentContext === 'object'
            ? (body.currentContext as Record<string, unknown>)
            : undefined,
      },
      res
    );
  });

  // Return JSON 404 for unknown /api routes instead of HTML/plain text
  app.all('/api/*', (req, res) => {
    res.status(404).json({
      error: `API endpoint not found: ${req.method} ${req.path}`,
    });
  });

  return app;
}
