import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  DEMO_ACCOUNTS,
  DEMO_INTEGRATION_DIAGNOSTICS,
  DEMO_PUBLISHING_JOBS,
  DEMO_TIER_LIMITS,
} from './src/shared/demoData.ts';
import {
  KNOWLEDGE_BASE_ARTICLES,
  searchKnowledgeBase,
} from './src/shared/knowledgeBase.ts';
import {
  GEMINI_MODEL,
  isGeminiApiKeyConfigured,
  streamSupportTurn,
  SYSTEM_INSTRUCTION,
  verifyGeminiConnection,
} from './src/server/supportAgent.ts';
import { executeSupportTool, SUPPORT_TOOLS } from './src/server/tools.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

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

  // Real Gemini connectivity verification endpoint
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

  // Clearly marked simulated demonstration records
  app.get('/api/demo/records', (_req, res) => {
    res.json({
      isDemoData: true,
      accounts: DEMO_ACCOUNTS,
      jobs: DEMO_PUBLISHING_JOBS,
      diagnostics: DEMO_INTEGRATION_DIAGNOSTICS,
      tiers: DEMO_TIER_LIMITS,
    });
  });

  // Server-side support tool definitions & interactive sandbox execution
  app.get('/api/tools', (_req, res) => {
    res.json({ tools: SUPPORT_TOOLS });
  });

  app.post('/api/tools/run', (req, res) => {
    const body = req.body as { toolName?: unknown; args?: unknown };
    const toolName = typeof body?.toolName === 'string' ? body.toolName.trim() : '';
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

    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const conversationId =
      typeof body?.conversationId === 'string' && body.conversationId.trim()
        ? body.conversationId.trim()
        : 'conv-default';

    if (!message) {
      res.status(400).json({ error: 'A customer message is required.' });
      return;
    }

    if (message.length > 4000) {
      res.status(400).json({ error: 'Message exceeds maximum length of 4000 characters.' });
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

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Blotato Support AI Employee server listening on http://localhost:${PORT}`);
  });
}

startServer();
