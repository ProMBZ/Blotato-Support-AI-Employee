import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquareText, Plus, Search, X } from 'lucide-react';
import { filterAndSortTickets } from '../shared/demoData.ts';
import type {
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from '../shared/types.ts';

interface TicketsViewProps {
  tickets: SupportTicket[];
  selectedTicketId: string | null;
  initialStatusFilter?: { status: TicketStatus | 'All'; version: number };
  onSelectTicket: (id: string | null) => void;
  onUpdateTicket: (
    id: string,
    patch: Partial<Pick<SupportTicket, 'status' | 'priority'>>
  ) => void;
  onCreateTicket: (input: {
    customer: string;
    subject: string;
    description: string;
    category: TicketCategory;
    priority: TicketPriority;
  }) => void;
  onInvestigateTicket: (ticket: SupportTicket) => void;
}

const STATUS_OPTIONS: Array<TicketStatus | 'All'> = [
  'All',
  'Open',
  'In Progress',
  'Waiting for Customer',
  'Escalated',
  'Resolved',
];

const PRIORITY_OPTIONS: Array<TicketPriority | 'All'> = [
  'All',
  'Urgent',
  'High',
  'Normal',
  'Low',
];

const CATEGORIES: TicketCategory[] = [
  'Publishing & Scheduling',
  'Social Integrations',
  'Comment & DM Automation',
  'Analytics',
  'MCP & AI Agents',
  'Webhooks & API',
  'Tiers & Quotas',
  'General Inquiry',
];

function getStatusColor(status: TicketStatus): string {
  switch (status) {
    case 'Resolved':
      return 'text-emerald-700';
    case 'Escalated':
      return 'text-red-700';
    case 'In Progress':
      return 'text-indigo-700';
    case 'Waiting for Customer':
      return 'text-amber-700';
    default:
      return 'text-slate-800';
  }
}

export function TicketsView({
  tickets,
  selectedTicketId,
  initialStatusFilter,
  onSelectTicket,
  onUpdateTicket,
  onCreateTicket,
  onInvestigateTicket,
}: TicketsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'All'>(
    initialStatusFilter?.status ?? 'All'
  );
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | 'All'>('All');
  const [sortBy, setSortBy] = useState<'updated_desc' | 'created_desc' | 'priority_desc'>('updated_desc');
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (initialStatusFilter && initialStatusFilter.version > 0) {
      setStatusFilter(initialStatusFilter.status);
    }
  }, [initialStatusFilter]);

  // Create form state
  const [customer, setCustomer] = useState('mayalin_studio');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TicketCategory>('Publishing & Scheduling');
  const [priority, setPriority] = useState<TicketPriority>('Normal');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredTickets = useMemo(
    () =>
      filterAndSortTickets(tickets, {
        search,
        status: statusFilter,
        priority: priorityFilter,
        sortBy,
      }),
    [tickets, search, statusFilter, priorityFilter, sortBy]
  );

  const activeTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? null,
    [tickets, selectedTicketId]
  );

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      setFormError('Subject and description are required.');
      return;
    }
    onCreateTicket({
      customer: customer.trim() || 'mayalin_studio',
      subject: subject.trim(),
      description: description.trim(),
      category,
      priority,
    });
    setSubject('');
    setDescription('');
    setFormError(null);
    setCreateOpen(false);
  };

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto px-4 py-7 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-5xl space-y-5">
          {/* Header & Primary Action */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Support Tickets
              </h1>
              <p className="mt-1 text-[13px] text-slate-500">
                Track active investigations, priority escalations, and AI-generated support tickets.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Ticket</span>
            </button>
          </div>

          {/* Filter & Search Bar */}
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <label htmlFor="tickets-search" className="sr-only">
                Search tickets
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="tickets-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, customer, subject..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="tickets-status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="tickets-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as TicketStatus | 'All')}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    Status: {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tickets-priority-filter" className="sr-only">
                Filter by priority
              </label>
              <select
                id="tickets-priority-filter"
                value={priorityFilter}
                onChange={(e) =>
                  setPriorityFilter(e.target.value as TicketPriority | 'All')
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    Priority: {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tickets-sort" className="sr-only">
                Sort tickets
              </label>
              <select
                id="tickets-sort"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'updated_desc' | 'created_desc' | 'priority_desc'
                  )
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option value="updated_desc">Sort: Last Updated</option>
                <option value="created_desc">Sort: Created Date</option>
                <option value="priority_desc">Sort: Highest Priority</option>
              </select>
            </div>
          </div>

          {/* Tickets Table / Empty State */}
          {filteredTickets.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <p className="text-sm font-medium text-slate-800">
                No matching support tickets
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Adjust your search or filters, or create a new support ticket.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                      <th className="px-5 py-3 whitespace-nowrap font-medium">Ticket ID</th>
                      <th className="px-5 py-3 whitespace-nowrap font-medium">Customer</th>
                      <th className="px-5 py-3 font-medium">Subject</th>
                      {!activeTicket && (
                        <th className="px-5 py-3 whitespace-nowrap font-medium">Category</th>
                      )}
                      <th className="px-5 py-3 whitespace-nowrap font-medium">Priority</th>
                      <th className="px-5 py-3 whitespace-nowrap font-medium">Status</th>
                      {!activeTicket && (
                        <th className="px-5 py-3 whitespace-nowrap text-right font-medium">Created</th>
                      )}
                      <th className="px-5 py-3 whitespace-nowrap text-right font-medium">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTickets.map((tkt) => {
                      const isSelected = tkt.id === selectedTicketId;
                      return (
                        <tr
                          key={tkt.id}
                          className={`transition-colors hover:bg-slate-50/70 ${
                            isSelected ? 'bg-indigo-50/50' : ''
                          }`}
                        >
                          <td className="px-3 py-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onSelectTicket(tkt.id)}
                              className="text-indigo-600 hover:underline"
                            >
                              {tkt.id}
                            </button>
                          </td>
                          <td className="px-3 py-3 font-mono text-slate-600 whitespace-nowrap">
                            {tkt.customer}
                          </td>
                          <td className="px-3 py-3 max-w-[230px]">
                            <button
                              type="button"
                              onClick={() => onSelectTicket(tkt.id)}
                              className="truncate block w-full text-left font-medium text-slate-900 hover:text-indigo-600"
                            >
                              {tkt.subject}
                            </button>
                          </td>
                          {!activeTicket && (
                            <td className="px-3 py-3 text-slate-600 whitespace-nowrap">
                              {tkt.category}
                            </td>
                          )}
                          <td className="px-3 py-3 font-medium text-slate-800 whitespace-nowrap">
                            {tkt.priority}
                          </td>
                          <td
                            className={`px-3 py-3 font-medium whitespace-nowrap ${getStatusColor(
                              tkt.status
                            )}`}
                          >
                            {tkt.status}
                          </td>
                          {!activeTicket && (
                            <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                              {new Date(tkt.createdAt).toLocaleDateString()}
                            </td>
                          )}
                          <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                            {new Date(tkt.updatedAt).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ticket Detail Panel */}
      {activeTicket && (
        <aside
          className="fixed inset-y-0 right-0 z-40 w-[380px] max-w-[92vw] overflow-y-auto border-l border-slate-200 bg-white p-5 shadow-xl lg:static lg:z-auto lg:shadow-none"
          aria-label="Ticket details"
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-900">
                  {activeTicket.id}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeTicket.category}</span>
              </div>
              <h3 className="mt-1 text-sm font-semibold text-slate-900">
                {activeTicket.subject}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectTicket(null)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close ticket details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="detail-ticket-status"
                  className="block text-[11px] font-medium text-slate-500"
                >
                  Status
                </label>
                <select
                  id="detail-ticket-status"
                  value={activeTicket.status}
                  onChange={(e) =>
                    onUpdateTicket(activeTicket.id, {
                      status: e.target.value as TicketStatus,
                    })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                >
                  {STATUS_OPTIONS.filter((s) => s !== 'All').map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-ticket-priority"
                  className="block text-[11px] font-medium text-slate-500"
                >
                  Priority
                </label>
                <select
                  id="detail-ticket-priority"
                  value={activeTicket.priority}
                  onChange={(e) =>
                    onUpdateTicket(activeTicket.id, {
                      priority: e.target.value as TicketPriority,
                    })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                >
                  {PRIORITY_OPTIONS.filter((p) => p !== 'All').map((prio) => (
                    <option key={prio} value={prio}>
                      {prio}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <dl className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex justify-between">
                <dt className="text-slate-500">Customer Account</dt>
                <dd className="font-mono text-slate-900">{activeTicket.customer}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Category</dt>
                <dd className="text-slate-800">{activeTicket.category}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Created</dt>
                <dd className="font-mono tabular-nums text-slate-600">
                  {new Date(activeTicket.createdAt).toLocaleString()}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Last Updated</dt>
                <dd className="font-mono tabular-nums text-slate-600">
                  {new Date(activeTicket.updatedAt).toLocaleString()}
                </dd>
              </div>
            </dl>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-[11px] font-semibold text-slate-500">
                Issue Description
              </p>
              <p className="mt-1 leading-relaxed text-slate-700">
                {activeTicket.description}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-[11px] font-semibold text-slate-500">
                Conversation & Diagnostic Summary
              </p>
              <p className="mt-1 leading-relaxed text-slate-700">
                {activeTicket.conversationSummary}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onInvestigateTicket(activeTicket)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
              >
                <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Investigate with AI</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Create Ticket Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create support ticket"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Create Support Ticket
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3 text-xs">
              {formError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                  {formError}
                </p>
              )}

              <div>
                <label htmlFor="new-ticket-customer" className="block font-medium text-slate-700">
                  Customer Account
                </label>
                <input
                  id="new-ticket-customer"
                  type="text"
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="new-ticket-subject" className="block font-medium text-slate-700">
                  Subject
                </label>
                <input
                  id="new-ticket-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of the support issue"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-ticket-category" className="block font-medium text-slate-700">
                    Category
                  </label>
                  <select
                    id="new-ticket-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TicketCategory)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="new-ticket-priority" className="block font-medium text-slate-700">
                    Priority
                  </label>
                  <select
                    id="new-ticket-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    {PRIORITY_OPTIONS.filter((p) => p !== 'All').map((prio) => (
                      <option key={prio} value={prio}>
                        {prio}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="new-ticket-description" className="block font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  id="new-ticket-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue, job ID, or troubleshooting notes..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
