"use client";

import { Download, Phone, Search, Shuffle } from "lucide-react";
import type { Lead, LeadFilter, LeadSort } from "@/lib/types";
import { CALL_STATUSES, STATUS_LABELS } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

export function filterAndSortLeads(leads: Lead[], filter: LeadFilter, sort: LeadSort, query: string) {
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = leads.filter((lead) => {
    const matchesFilter = filter === "all" || lead.status === filter;
    const haystack = [
      lead.companyName,
      lead.contactName,
      lead.phone,
      lead.email,
      lead.city,
      lead.state,
      lead.industry,
      lead.source
    ].join(" ").toLowerCase();

    return matchesFilter && (!normalizedQuery || haystack.includes(normalizedQuery));
  });

  if (sort === "random") {
    return [...filtered].sort(() => Math.random() - 0.5);
  }

  return [...filtered].sort((a, b) => {
    if (sort === "last_contacted") {
      return (b.lastContactedAt ?? "").localeCompare(a.lastContactedAt ?? "");
    }

    if (sort === "status") {
      return a.status.localeCompare(b.status);
    }

    if (sort === "company") {
      return (a.companyName || "\uffff").localeCompare(b.companyName || "\uffff");
    }

    return a.originalRowIndex - b.originalRowIndex;
  });
}

export function LeadList({
  leads,
  filter,
  sort,
  query,
  onFilterChange,
  onSortChange,
  onQueryChange,
  onOpenLead,
  onExport
}: {
  leads: Lead[];
  filter: LeadFilter;
  sort: LeadSort;
  query: string;
  onFilterChange: (filter: LeadFilter) => void;
  onSortChange: (sort: LeadSort) => void;
  onQueryChange: (query: string) => void;
  onOpenLead: (leadId: string) => void;
  onExport: () => void;
}) {
  const visibleLeads = filterAndSortLeads(leads, filter, sort, query);

  return (
    <section className="panel">
      <div className="space-y-3 border-b border-line px-4 py-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold">Leads</h2>
          <button className="btn" onClick={onExport} disabled={leads.length === 0}>
            <Download size={16} aria-hidden="true" />
            Export CSV
          </button>
        </div>

        <div className="grid gap-2 lg:grid-cols-[1fr_220px_220px]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={16} aria-hidden="true" />
            <input
              className="field pl-9"
              placeholder="Search leads"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </label>

          <select className="field" value={filter} onChange={(event) => onFilterChange(event.target.value as LeadFilter)}>
            <option value="all">All leads</option>
            {CALL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>

          <select className="field" value={sort} onChange={(event) => onSortChange(event.target.value as LeadSort)}>
            <option value="original">Original CSV order</option>
            <option value="last_contacted">Last contacted</option>
            <option value="status">Status</option>
            <option value="company">Company name</option>
            <option value="random">Randomized order</option>
          </select>
        </div>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-line text-sm">
          <thead className="bg-paper text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last contacted</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white">
            {visibleLeads.map((lead) => (
              <tr key={lead.id} className="cursor-pointer hover:bg-paper" onClick={() => onOpenLead(lead.id)}>
                <td className="px-4 py-3 font-medium">{lead.companyName || "Unknown company"}</td>
                <td className="px-4 py-3">{lead.contactName || "-"}</td>
                <td className="px-4 py-3">{lead.phone || "-"}</td>
                <td className="px-4 py-3">{lead.email || "-"}</td>
                <td className="px-4 py-3">{[lead.city, lead.state].filter(Boolean).join(", ") || "-"}</td>
                <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
                <td className="px-4 py-3">{lead.lastContactedAt ? new Date(lead.lastContactedAt).toLocaleDateString() : "-"}</td>
                <td className="px-4 py-3">{lead.notes ? "Yes" : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-line md:hidden">
        {visibleLeads.map((lead) => (
          <button key={lead.id} className="block w-full bg-white p-4 text-left hover:bg-paper" onClick={() => onOpenLead(lead.id)}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold">{lead.companyName || "Unknown company"}</div>
                <div className="mt-1 text-sm text-slate-600">{lead.contactName || "-"} {lead.title ? `· ${lead.title}` : ""}</div>
              </div>
              <StatusBadge status={lead.status} />
            </div>
            <div className="mt-3 grid gap-1 text-sm text-slate-600">
              <span>{lead.phone || "No phone"}</span>
              <span>{lead.email || "No email"}</span>
              <span>{[lead.city, lead.state].filter(Boolean).join(", ") || "No location"}</span>
            </div>
          </button>
        ))}
      </div>

      {visibleLeads.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-slate-500">
          <Shuffle size={24} aria-hidden="true" />
          <p>No leads match the current view.</p>
        </div>
      ) : null}

      <div className="border-t border-line px-4 py-3 text-sm text-slate-600">
        Showing {visibleLeads.length} of {leads.length} leads. Click a row to call.
      </div>
    </section>
  );
}
