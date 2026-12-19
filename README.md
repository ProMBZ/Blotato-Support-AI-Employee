# Blotato Support AI Employee

An independent, full-stack AI support employee prototype built specifically for **Sabrina Ramonov and the Blotato team to review my AI engineering capabilities**. It demonstrates how an AI support employee could help a social-media SaaS team investigate publishing problems, diagnose workspace issues, answer product questions, and prepare support escalations.

**Live demo:** https://blotato-support.vercel.app/

> **Prototype disclosure:** This project is an independent demonstration. It is not an official Blotato product and is not affiliated with, endorsed by, or operated by Blotato. Customer workspaces, publishing jobs, connection diagnostics, plan information, usage figures, and tickets shown in the app are fictional demo data. The application does not connect to Blotato's internal systems or real customer accounts.

## What it demonstrates

The application is designed as an AI-assisted support workspace rather than a basic question-and-answer chatbot.

- **Support overview:** A dashboard with demo support metrics, a prioritized review queue, and a workspace overview containing sample plan, usage, and API-limit information.
- **AI support workspace:** A conversational support interface with streamed Gemini responses, conversation history, suggested prompts, optional customer context, diagnostic traces, and support macros.
- **Server-side tool calling:** The Gemini agent can request backend tools to search documentation, inspect a demo workspace, investigate a simulated publishing job, inspect a simulated social integration, check demo tier and rate-limit information, and create an approved support ticket.
- **Ticket management:** Searchable and filterable support queue, ticket details, priority and status updates, and escalation from an AI conversation.
- **Knowledge base:** Searchable product-support reference material with source links that point to publicly available Blotato resources.
- **Tools and macros:** A workspace for running available demo diagnostics and managing reusable support prompts.
- **Activity logs and settings:** A chronological view of agent activity, demo-data reset controls, and Gemini connection-health checks.

## Demo scenarios

Try these prompts in the AI Support Workspace:

1. **Investigate a failed post:** `Inspect publishing job JOB-1042 for mayalin_studio and explain the root cause and fix.`
2. **Check an expired connection:** `Check Instagram integration health for northstar_ops and JOB-1045.`
3. **Investigate API throttling:** `Inspect tier quotas and rate limits for veloce_labs and check JOB-1046.`
4. **Search product guidance:** `How do Blotato MCP and webhook automations work with Make, Zapier, and n8n?`
5. **Escalate an issue:** Ask the agent to create a support ticket after it has investigated the issue. The agent is instructed to request explicit approval before creating an escalation.

The identifiers above refer only to the fictional records bundled with this prototype.

## Architecture

| Layer | Implementation |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| UI | Tailwind CSS 4, Lucide icons |
| Backend | Express |
| AI | Google Gemini through the official `@google/genai` SDK |
| Agent tools | Gemini function calling with server-side tool execution |
| Streaming | Server-Sent Events (SSE) |
| Demo persistence | Browser `localStorage` |
| Deployment | Vercel serverless API function and static frontend |

### Request flow

1. The browser sends a support message to the Express API.
2. The backend sends the message and conversation context to Gemini.
3. Gemini can request one or more declared support tools.
4. The backend executes the requested tool against the local demo knowledge base or fictional demo records.
5. Tool results are returned to the model so it can produce a grounded response.
6. The backend streams response events and tool activity to the browser.

The Gemini API key is read from the server-side `GEMINI_API_KEY` environment variable. It is not intended to be placed in frontend code.

### Available support tools

| Tool | Purpose |
| --- | --- |
| `searchKnowledgeBase` | Retrieve relevant articles from the bundled support knowledge base. |
| `getDemoAccountOverview` | Inspect a fictional customer workspace and its connected-channel status. |
| `getDemoPublishingJob` | Inspect a fictional publishing job, its status, and sample diagnostic details. |
| `inspectDemoIntegration` | Inspect a simulated social-platform connection and its diagnostic findings. |
| `inspectDemoTierAndLimits` | Inspect fictional plan allowances, usage, and API/MCP rate-limit data. |
| `createSupportTicket` | Create a demo escalation ticket after explicit customer approval. |

### API routes

The Express application exposes these routes:

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/config` | Non-secret application and model configuration. |
| `GET` | `/api/health/gemini` | Check Gemini connection status. |
| `POST` | `/api/health/gemini/test` | Run an explicit Gemini connectivity test. |
| `GET` | `/api/knowledge` | List or search the bundled knowledge base. |
| `GET` | `/api/demo/records` | Return fictional demo accounts, jobs, diagnostics, and tiers. |
| `GET` | `/api/tools` | Return the available support-tool definitions. |
| `POST` | `/api/tools/run` | Execute an available demo support tool. |
| `POST` | `/api/support/chat` | Run a Gemini support conversation with streamed events. |

## Run locally

### Requirements

- Node.js with TypeScript support (Node.js 22 or newer recommended).
- npm.
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### 1. Clone and install

```bash
git clone https://github.com/ProMBZ/Blotato-Support-AI-Employee.git
cd Blotato-Support-AI-Employee
npm install
```

### 2. Configure the environment

Copy the example environment file:

**macOS / Linux**
```bash
cp .env.example .env
```

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

Set your Gemini API key in `.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=http://localhost:3000
```

Keep the real key private. The `.env` file is ignored by Git. The deployed Vercel application must receive `GEMINI_API_KEY` through Vercel's Environment Variables settings.

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Build and type-check

```bash
npm run lint
npm run build
```

## Deploy to Vercel

1. Import the repository into Vercel.
2. Add `GEMINI_API_KEY` to the project's Environment Variables for the environments you intend to use.
3. Deploy the project.
4. Open the deployed URL and check the Gemini connection status in the application.

The included `vercel.json` routes API requests to `api/index.ts` and serves the Vite frontend. Never add the Gemini key to a `VITE_*` variable or commit it to the repository.

## Data, privacy, and prototype boundaries

This project is a demonstration environment, not a production support system.

- **Fictional records only:** Workspace names, social handles, publishing jobs, diagnostics, plans, quotas, and sample support cases are seeded demonstration data.
- **No live Blotato connection:** Tool calls operate on the application's local demo data. They do not inspect, publish to, or modify real Blotato accounts or social platforms.
- **Local browser persistence:** Conversations, tickets, activity logs, and saved macros use browser `localStorage`. They are not shared across browsers or devices and are not stored in a production database.
- **Gemini processing:** Messages sent to the AI are sent from the backend to the Gemini API using the configured server-side key. Review Google's applicable terms and data controls before using sensitive information.
- **No production authentication:** The demo API routes are not protected by user authentication or production-grade rate limiting. Before any public or customer-facing production use, add authentication/authorization, abuse prevention and rate limits, request monitoring, data retention controls, and appropriate privacy/security reviews.
- **No production guarantees:** The prototype does not include real customer identity management, billing actions, refunds, or live publishing operations.

Do not enter real customer personal data, credentials, access tokens, or confidential company information.

## Project structure

```text
.
├── api/
│   └── index.ts                 # Vercel serverless API entry point
├── src/
│   ├── components/               # Dashboard, workspace, tickets, settings, and UI
│   ├── server/
│   │   ├── apiApp.ts             # Express API routes
│   │   ├── supportAgent.ts       # Gemini agent, tool loop, and streaming
│   │   └── tools.ts              # Server-side demo tool definitions and handlers
│   ├── shared/
│   │   ├── demoData.ts           # Fictional workspaces, jobs, and support data
│   │   ├── knowledgeBase.ts      # Searchable support reference articles
│   │   └── types.ts              # Shared TypeScript types
│   └── utils/
│       └── storage.ts            # Browser persistence helpers
├── .env.example
├── server.ts                     # Local Express/Vite development server
├── vercel.json
└── vite.config.ts
```

## References

The knowledge-base seed content links to public Blotato resources, including:

- [Blotato Help Center](https://help.blotato.com/)
- [Blotato MCP information](https://www.blotato.com/mcp)
- [Blotato MCP repository](https://github.com/blotato/blotato-mcp)

These links are provided as references for this independent prototype. The bundled articles are not official Blotato support documentation.

## About the Developer

**Muhammad Bin Zohaib** is an AI Automation Engineer focused on building practical AI agents, workflow automation systems, and API-driven integrations. His work includes n8n automation, AI agent workflows, MCP integrations, tool calling, and customer-facing AI systems.

This prototype was independently developed as a practical demonstration for **Sabrina Ramonov and the Blotato team** to review his engineering approach, technical execution, and ability to turn a real product-support problem into a working AI application.

- [LinkedIn](https://www.linkedin.com/in/mbz1415/)
- [GitHub](https://github.com/ProMBZ)
- [Live prototype](https://blotato-support.vercel.app/)

---

**License:** No license file is currently included in this repository. Unless the repository owner adds a license, the source remains under the default copyright terms; do not assume it is licensed for reuse.
