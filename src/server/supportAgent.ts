import { GoogleGenAI } from '@google/genai';
import type { Response } from 'express';
import {
  executeSupportTool,
  SUPPORT_TOOLS,
} from './tools.ts';
import type {
  AgentActivityEvent,
  ConversationContext,
  GeminiHealthStatus,
  RetrievedSourceRef,
  TicketCategory,
  ToolRecordCard,
} from '../shared/types.ts';

export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

export const SYSTEM_INSTRUCTION = `You are the Blotato Support AI Employee — an experienced SaaS Support Engineer for Blotato.

Your responsibilities:
1. Understand customer intent, identify the underlying technical or workflow problem, and maintain full context across the conversation.
2. Always call searchKnowledgeBase before answering product, feature, tier/rate-limit, webhook, or troubleshooting questions so your guidance is grounded in retrieved documentation.
3. For account, publishing job, tier/quota, or social integration issues, ask for the workspace account ID (e.g., mayalin_studio, northstar_ops, veloce_labs) or publishing job ID (e.g., JOB-1042, JOB-1045, JOB-1046) before guessing, OR offer to inspect one of the active customer records.
4. When a job ID, account ID, tier/rate limit, or platform integration issue is provided, call the appropriate tool (getDemoPublishingJob, getDemoAccountOverview, inspectDemoIntegration, inspectDemoTierAndLimits) BEFORE explaining the root cause.
5. Clearly explain what you checked, what the tools returned, and concise, actionable next steps.
6. Cite retrieved knowledge base articles using clickable Markdown links formatted exactly like [Article Title](#kb:article-id).
7. Only call createSupportTicket when the customer explicitly requests a ticket or explicitly approves escalating their issue. Never create a ticket unprompted.

Strict accuracy rules — NEVER invent:
- Customer account information, handles, or connection statuses.
- Publishing job statuses, results, timestamps, or error codes.
- API responses, internal endpoints, or unverified settings paths.

Keep responses clear, direct, structured, and concise — avoid unnecessary disclaimers or filler.`;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: 30000,
    },
  });
}

export function isGeminiApiKeyConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function classifyGeminiError(err: unknown): { message: string; code: string } {
  const rawMessage =
    err instanceof Error ? err.message : typeof err === 'string' ? err : 'Unknown Gemini API error';
  const upper = rawMessage.toUpperCase();

  if (upper.includes('API_KEY_INVALID') || upper.includes('400')) {
    return {
      code: 'API_KEY_INVALID',
      message:
        'Gemini rejected the API key or request parameters. Verify GEMINI_API_KEY in your server environment variables (Vercel or Google AI Studio Secrets).',
    };
  }
  if (upper.includes('PERMISSION_DENIED') || upper.includes('403')) {
    return {
      code: 'PERMISSION_DENIED',
      message:
        'Permission denied by Gemini API. Check that GEMINI_API_KEY in your server environment variables is valid and active.',
    };
  }
  if (upper.includes('RESOURCE_EXHAUSTED') || upper.includes('429') || upper.includes('QUOTA')) {
    return {
      code: 'RESOURCE_EXHAUSTED',
      message:
        'Gemini API quota or rate limit was exceeded (429). Please wait briefly or check your Gemini API quota.',
    };
  }
  if (upper.includes('NOT_FOUND') || upper.includes('404')) {
    return {
      code: 'NOT_FOUND',
      message: `Configured Gemini model "${GEMINI_MODEL}" was not found or is unavailable for this API key.`,
    };
  }

  return {
    code: 'GEMINI_UNAVAILABLE',
    message: `Unable to reach Gemini API: ${rawMessage}`,
  };
}

export async function verifyGeminiConnection(): Promise<GeminiHealthStatus> {
  const apiKeyConfigured = isGeminiApiKeyConfigured();
  const ai = getGeminiClient();

  if (!ai) {
    return {
      state: 'error',
      model: GEMINI_MODEL,
      apiKeyConfigured: false,
      errorCode: 'MISSING_API_KEY',
      errorMessage:
        'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Vercel Environment Variables or Google AI Studio Settings > Secrets, then redeploy.',
    };
  }

  const startedAt = Date.now();
  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: 'Reply with OK.',
      store: false,
      generation_config: { thinking_level: 'low' },
    });

    const latencyMs = Date.now() - startedAt;
    if (!interaction?.id && !interaction?.output_text) {
      return {
        state: 'error',
        model: GEMINI_MODEL,
        apiKeyConfigured: true,
        errorCode: 'EMPTY_RESPONSE',
        errorMessage: 'Gemini returned an unexpected empty verification response.',
      };
    }

    return {
      state: 'connected',
      model: GEMINI_MODEL,
      apiKeyConfigured: true,
      verifiedAt: new Date().toISOString(),
      latencyMs,
    };
  } catch (err) {
    const classified = classifyGeminiError(err);
    return {
      state: 'error',
      model: GEMINI_MODEL,
      apiKeyConfigured,
      errorCode: classified.code,
      errorMessage: classified.message,
    };
  }
}

interface IncomingHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatTurnRequest {
  conversationId: string;
  message: string;
  previousInteractionId?: string;
  history?: IncomingHistoryMessage[];
  currentContext?: Partial<ConversationContext>;
}

function sendSse(res: Response, event: string, data: unknown) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function createActivity(
  conversationId: string,
  kind: AgentActivityEvent['kind'],
  title: string,
  detail: string,
  status: AgentActivityEvent['status'],
  toolName?: string
): AgentActivityEvent {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    conversationId,
    kind,
    title,
    detail,
    toolName,
    status,
  };
}

function inferInitialClassification(message: string): {
  category: TicketCategory;
  sentiment: ConversationContext['sentiment'];
  issueSummary: string;
} {
  const lower = message.toLowerCase();
  let category: TicketCategory = 'General Inquiry';
  if (lower.includes('tier') || lower.includes('quota') || lower.includes('rate limit') || lower.includes('429')) {
    category = 'Tiers & Quotas';
  } else if (lower.includes('webhook') || lower.includes('zapier') || lower.includes('make') || lower.includes('n8n') || lower.includes('api')) {
    category = 'Webhooks & API';
  } else if (lower.includes('fail') || lower.includes('schedul') || lower.includes('post') || lower.includes('calendar') || lower.includes('job-')) {
    category = 'Publishing & Scheduling';
  } else if (lower.includes('connect') || lower.includes('oauth') || lower.includes('account') || lower.includes('integrat')) {
    category = 'Social Integrations';
  } else if (lower.includes('comment') || lower.includes('dm') || lower.includes('autom')) {
    category = 'Comment & DM Automation';
  } else if (lower.includes('analytic') || lower.includes('metric') || lower.includes('stat')) {
    category = 'Analytics';
  } else if (lower.includes('mcp') || lower.includes('agent') || lower.includes('github')) {
    category = 'MCP & AI Agents';
  }

  let sentiment: ConversationContext['sentiment'] = 'Neutral';
  if (lower.includes('urgent') || lower.includes('broken') || lower.includes('stuck') || lower.includes('angry')) {
    sentiment = 'Urgent';
  } else if (lower.includes('fail') || lower.includes('trouble') || lower.includes('error') || lower.includes('issue')) {
    sentiment = 'Frustrated';
  } else if (lower.includes('how') || lower.includes('where') || lower.includes('help')) {
    sentiment = 'Constructive';
  }

  const trimmed = message.trim();
  const issueSummary = trimmed.length > 88 ? `${trimmed.slice(0, 85)}...` : trimmed;
  return { category, sentiment, issueSummary };
}

function formatFallbackTranscript(
  history: IncomingHistoryMessage[],
  latestUserMessage: string
): string {
  const recent = history.slice(-10);
  if (recent.length === 0) return latestUserMessage;
  const lines = recent.map((m) =>
    `${m.role === 'user' ? 'Customer' : 'Blotato AI Support'}: ${m.content}`
  );
  lines.push(`Customer: ${latestUserMessage}`);
  return `Prior conversation context:\n${lines.join('\n\n')}\n\nRespond to the latest Customer message above.`;
}

function extractTextFromSteps(steps: unknown[] | undefined): string {
  if (!Array.isArray(steps)) return '';
  const chunks: string[] = [];
  for (const rawStep of steps) {
    const step = rawStep as { type?: string; content?: Array<{ type?: string; text?: string }> };
    if (step?.type === 'model_output' && Array.isArray(step.content)) {
      for (const block of step.content) {
        if (block?.type === 'text' && typeof block.text === 'string') {
          chunks.push(block.text);
        }
      }
    }
  }
  return chunks.join('');
}

export async function streamSupportTurn(reqBody: ChatTurnRequest, res: Response) {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Vercel Environment Variables or Google AI Studio Settings > Secrets.',
      code: 'MISSING_API_KEY',
    });
    return;
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders?.();

  const { conversationId, message, previousInteractionId, history = [], currentContext } = reqBody;
  const initialMeta = inferInitialClassification(message);

  const nextContext: ConversationContext = {
    accountId: currentContext?.accountId ?? null,
    connectedPlatforms: currentContext?.connectedPlatforms ?? [],
    currentIssue: initialMeta.issueSummary,
    sentiment: initialMeta.sentiment,
    category: initialMeta.category,
    priority: currentContext?.priority ?? 'Normal',
    confidence: 'Medium',
    escalationRecommended: currentContext?.escalationRecommended ?? false,
    retrievedArticles: currentContext?.retrievedArticles ?? [],
  };

  sendSse(
    res,
    'activity',
    createActivity(
      conversationId,
      'intent_classification',
      'Analyzing customer inquiry',
      `Classified as ${initialMeta.category} (${initialMeta.sentiment} tone)`,
      'completed'
    )
  );
  sendSse(res, 'context', nextContext);

  const toolTraceLabels: string[] = [];
  const toolRecords: ToolRecordCard[] = [];
  const reasoningSteps: string[] = [
    `1. Classified Inquiry: ${initialMeta.category} (${initialMeta.sentiment} sentiment)`,
  ];
  const retrievedMap = new Map<string, RetrievedSourceRef>(
    nextContext.retrievedArticles.map((art) => [art.id, art])
  );

  let activePreviousId = previousInteractionId?.trim() || undefined;
  let currentInput: unknown = activePreviousId
    ? message
    : formatFallbackTranscript(history, message);

  let accumulatedResponseText = '';
  let finalInteractionId = activePreviousId;

  try {
    const MAX_TOOL_ROUNDS = 6;
    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      let stream;
      try {
        stream = await ai.interactions.create({
          model: GEMINI_MODEL,
          input: currentInput as string,
          ...(activePreviousId ? { previous_interaction_id: activePreviousId } : {}),
          system_instruction: SYSTEM_INSTRUCTION,
          tools: SUPPORT_TOOLS,
          stream: true,
        });
      } catch (chainErr) {
        // Fallback if previous_interaction_id expired (1-day free-tier TTL)
        const msg = chainErr instanceof Error ? chainErr.message : '';
        if (
          round === 0 &&
          activePreviousId &&
          (msg.includes('404') || msg.includes('400') || msg.toLowerCase().includes('interaction'))
        ) {
          activePreviousId = undefined;
          currentInput = formatFallbackTranscript(history, message);
          stream = await ai.interactions.create({
            model: GEMINI_MODEL,
            input: currentInput as string,
            system_instruction: SYSTEM_INSTRUCTION,
            tools: SUPPORT_TOOLS,
            stream: true,
          });
        } else {
          throw chainErr;
        }
      }

      let roundText = '';
      const activeStreamSteps = new Map<
        number,
        {
          type: string;
          id?: string;
          name?: string;
          rawArgs: string;
          initialArgs?: Record<string, unknown>;
        }
      >();
      const streamedFunctionCalls: Array<{
        type: string;
        id?: string;
        name?: string;
        arguments?: Record<string, unknown>;
      }> = [];

      let completedInteraction:
        | {
            id?: string;
            output_text?: string;
            steps?: Array<{
              type: string;
              id?: string;
              name?: string;
              arguments?: Record<string, unknown>;
              content?: Array<{ type?: string; text?: string }>;
            }>;
          }
        | undefined;

      for await (const event of stream) {
        const ev = event as {
          event_type?: string;
          index?: number;
          step?: {
            type?: string;
            id?: string;
            name?: string;
            arguments?: Record<string, unknown>;
          };
          delta?: {
            type?: string;
            text?: string;
            arguments?: string;
          };
          interaction?: typeof completedInteraction;
        };

        if (ev.event_type === 'interaction.created' && ev.interaction?.id) {
          finalInteractionId = ev.interaction.id;
        } else if (
          ev.event_type === 'step.start' &&
          typeof ev.index === 'number' &&
          ev.step
        ) {
          activeStreamSteps.set(ev.index, {
            type: ev.step.type ?? 'unknown',
            id: ev.step.id,
            name: ev.step.name,
            rawArgs: '',
            initialArgs: ev.step.arguments,
          });
        } else if (ev.event_type === 'step.delta' && ev.delta) {
          if (ev.delta.type === 'text' && typeof ev.delta.text === 'string') {
            roundText += ev.delta.text;
            accumulatedResponseText += ev.delta.text;
            sendSse(res, 'delta', { text: ev.delta.text });
          } else if (
            ev.delta.type === 'arguments_delta' &&
            typeof ev.delta.arguments === 'string' &&
            typeof ev.index === 'number'
          ) {
            const entry = activeStreamSteps.get(ev.index);
            if (entry) {
              entry.rawArgs += ev.delta.arguments;
            }
          }
        } else if (
          ev.event_type === 'step.stop' &&
          typeof ev.index === 'number'
        ) {
          const entry = activeStreamSteps.get(ev.index);
          if (entry && entry.type === 'function_call') {
            let parsedArgs: Record<string, unknown> = entry.initialArgs ?? {};
            if (entry.rawArgs.trim()) {
              try {
                parsedArgs = JSON.parse(entry.rawArgs) as Record<string, unknown>;
              } catch {
                // Keep initialArgs fallback if partial JSON
              }
            }
            streamedFunctionCalls.push({
              type: 'function_call',
              id: entry.id,
              name: entry.name,
              arguments: parsedArgs,
            });
          }
        } else if (ev.event_type === 'interaction.completed' && ev.interaction) {
          completedInteraction = ev.interaction;
          if (ev.interaction.id) {
            finalInteractionId = ev.interaction.id;
          }
        }
      }

      const steps = completedInteraction?.steps ?? [];
      const functionCalls =
        streamedFunctionCalls.length > 0
          ? streamedFunctionCalls
          : steps.filter((s) => s.type === 'function_call');

      if (functionCalls.length === 0) {
        // Ensure we emit text if model output arrived only on completedInteraction
        if (!roundText) {
          const fallbackText =
            completedInteraction?.output_text || extractTextFromSteps(steps);
          if (fallbackText) {
            accumulatedResponseText += fallbackText;
            sendSse(res, 'delta', { text: fallbackText });
          }
        }
        break;
      }

      // Execute each requested server-side tool
      const resultSteps = [];
      for (const call of functionCalls) {
        const toolName = call.name ?? 'unknownTool';
        const callArgs = call.arguments ?? {};

        const runningLabel =
          toolName === 'searchKnowledgeBase'
            ? `Searching knowledge base for "${String(callArgs.query ?? '')}"...`
            : toolName === 'getDemoAccountOverview'
              ? `Checking workspace "${String(callArgs.accountId ?? '')}"...`
              : toolName === 'getDemoPublishingJob'
                ? `Investigating publishing job ${String(callArgs.jobId ?? '')}...`
                : toolName === 'inspectDemoIntegration'
                  ? `Inspecting ${String(callArgs.platform ?? '')} integration...`
                  : toolName === 'inspectDemoTierAndLimits'
                    ? `Checking tier quotas for "${String(callArgs.accountId ?? '')}"...`
                    : toolName === 'createSupportTicket'
                      ? 'Creating support escalation ticket...'
                      : `Executing ${toolName}...`;

        sendSse(
          res,
          'activity',
          createActivity(
            conversationId,
            toolName === 'searchKnowledgeBase' ? 'knowledge_retrieval' : 'tool_call',
            runningLabel,
            `Arguments: ${JSON.stringify(callArgs)}`,
            'running',
            toolName
          )
        );

        const outcome = executeSupportTool(toolName, callArgs);
        toolTraceLabels.push(`${toolName}: ${outcome.summaryText}`);
        reasoningSteps.push(`${reasoningSteps.length + 1}. ${toolName}: ${outcome.summaryText}`);

        if (outcome.retrievedArticles) {
          for (const art of outcome.retrievedArticles) {
            retrievedMap.set(art.id, art);
          }
          nextContext.retrievedArticles = Array.from(retrievedMap.values());
          nextContext.confidence = outcome.retrievedArticles.length > 0 ? 'High' : 'Low';
        }

        if (outcome.inspectedAccount) {
          nextContext.accountId = outcome.inspectedAccount.accountId;
          nextContext.connectedPlatforms = outcome.inspectedAccount.platforms;
        }
        if (outcome.inferredCategory) {
          nextContext.category = outcome.inferredCategory;
        }
        if (outcome.inferredPriority) {
          nextContext.priority = outcome.inferredPriority;
        }
        if (outcome.escalationRecommended !== undefined) {
          nextContext.escalationRecommended = outcome.escalationRecommended;
        }
        if (outcome.detectedIssue) {
          nextContext.currentIssue = outcome.detectedIssue;
        }
        if (outcome.createdTicket) {
          sendSse(res, 'ticket_created', outcome.createdTicket);
        }
        if (outcome.toolRecord) {
          toolRecords.push(outcome.toolRecord);
          sendSse(res, 'tool_record', outcome.toolRecord);
        }

        sendSse(
          res,
          'activity',
          createActivity(
            conversationId,
            toolName === 'searchKnowledgeBase' ? 'knowledge_retrieval' : 'tool_result',
            outcome.summaryText,
            `Tool ${toolName} completed on server`,
            'completed',
            toolName
          )
        );
        sendSse(res, 'context', nextContext);

        resultSteps.push({
          type: 'function_result' as const,
          call_id: call.id ?? '',
          name: toolName,
          result: JSON.stringify(outcome.result),
        });
      }

      activePreviousId = completedInteraction?.id ?? finalInteractionId;
      currentInput = resultSteps;
    }

    reasoningSteps.push(
      `${reasoningSteps.length + 1}. Synthesized grounded response (${nextContext.retrievedArticles.length} KB source${nextContext.retrievedArticles.length === 1 ? '' : 's'} cited)`
    );

    sendSse(
      res,
      'activity',
      createActivity(
        conversationId,
        'response_generated',
        'Support response delivered',
        toolTraceLabels.length > 0
          ? `Executed ${toolTraceLabels.length} tool call${toolTraceLabels.length === 1 ? '' : 's'}`
          : 'Responded directly from model guidance',
        'completed'
      )
    );

    sendSse(res, 'done', {
      interactionId: finalInteractionId,
      context: nextContext,
      toolCallsSummary: toolTraceLabels,
      toolRecords,
      reasoningSteps,
      fullText: accumulatedResponseText,
    });
    res.end();
  } catch (err) {
    const classified = classifyGeminiError(err);
    sendSse(
      res,
      'activity',
      createActivity(
        conversationId,
        'error',
        `Gemini error (${classified.code})`,
        classified.message,
        'failed'
      )
    );
    sendSse(res, 'error', classified);
    res.end();
  }
}
