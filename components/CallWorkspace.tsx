"use client";

import { ChevronLeft, ChevronRight, List, Phone, Shuffle, SkipForward } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { CallStatus, Lead, LeadFilter, LeadSort } from "@/lib/types";
import { CALL_STATUSES, STATUS_LABELS } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { filterAndSortLeads } from "./LeadList";

const CALL_ACTIONS: CallStatus[] = [
  "not_called",
  "called",
  "no_answer",
  "left_voicemail",
  "bad_number",
  "not_interested",
  "interested",
  "callback_scheduled",
  "qualified",
  "do_not_call"
];

export function CallWorkspace({
  leads,
  currentLeadId,
  filter,
  sort,
  query,
  onBack,
  onLeadChange,
  onUpdateLead
}: {
  leads: Lead[];
  currentLeadId: string | null;
  filter: LeadFilter;
  sort: LeadSort;
  query: string;
  onBack: () => void;
  onLeadChange: (leadId: string | null) => void;
  onUpdateLead: (lead: Lead) => void;
}) {
  const visibleLeads = useMemo(() => filterAndSortLeads(leads, filter, sort, query), [leads, filter, sort, query]);
  const currentLead = leads.find((lead) => lead.id === currentLeadId) ?? visibleLeads[0] ?? null;
  const currentIndex = currentLead ? visibleLeads.findIndex((lead) => lead.id === currentLead.id) : -1;
  const [callNote, setCallNote] = useState("");
  const [callbackAt, setCallbackAt] = useState("");

  useEffect(() => {
    if (!currentLeadId && visibleLeads[0]) {
      onLeadChange(visibleLeads[0].id);
    }
  }, [currentLeadId, visibleLeads, onLeadChange]);

  useEffect(() => {
    setCallNote("");
    setCallbackAt(currentLead?.callbackAt ? currentLead.callbackAt.slice(0, 16) : "");
  }, [currentLead?.id, currentLead?.callbackAt]);

  function goTo(offset: number) {
    if (!visibleLeads.length) {
      onLeadChange(null);
      return;
    }

    const nextIndex = Math.min(Math.max(currentIndex + offset, 0), visibleLeads.length - 1);
    onLeadChange(visibleLeads[nextIndex]?.id ?? null);
  }

  function randomNext() {
    const pool = visibleLeads.filter((lead) => lead.id !== currentLead?.id);
    const next = pool[Math.floor(Math.random() * pool.length)] ?? visibleLeads[0] ?? null;
    onLeadChange(next?.id ?? null);
  }

  function nextNotCalled() {
    const sorted = [...leads].sort((a, b) => a.originalRowIndex - b.originalRowIndex);
    const afterCurrent = sorted.filter((lead) => lead.originalRowIndex > (currentLead?.originalRowIndex ?? 0));
    const next = [...afterCurrent, ...sorted].find((lead) => lead.status === "not_called" && lead.id !== currentLead?.id);
    onLeadChange(next?.id ?? null);
  }

  function nextByFilter() {
    goTo(1);
  }

  function updateNotes(notes: string) {
    if (!currentLead) {
      return;
    }

    onUpdateLead({ ...currentLead, notes });
  }

  function markStatus(status: CallStatus) {
    if (!currentLead) {
      return;
    }

    const timestamp = new Date().toISOString();
    const contacted = status !== "not_called";
    const updated: Lead = {
      ...currentLead,
      status,
      callbackAt: status === "callback_scheduled" && callbackAt ? new Date(callbackAt).toISOString() : currentLead.callbackAt,
      lastContactedAt: contacted ? timestamp : currentLead.lastContactedAt,
      callCount: contacted ? currentLead.callCount + 1 : currentLead.callCount,
      callHistory: contacted
        ? [
            {
              id: crypto.randomUUID(),
              timestamp,
              status,
              note: callNote.trim()
            },
            ...currentLead.callHistory
          ]
        : currentLead.callHistory
    };

    onUpdateLead(updated);
    setCallNote("");
    if (visibleLeads.length > 1) {
      const next = visibleLeads[currentIndex + 1] ?? visibleLeads[0];
      onLeadChange(next.id);
    }
  }

  if (!currentLead) {
    return (
      <section className="panel p-6 text-center">
        <p className="text-slate-600">No lead selected.</p>
        <button className="btn mt-4" onClick={onBack}>
          <List size={16} aria-hidden="true" />
          Return to list
        </button>
      </section>
    );
  }

  const metadataEntries = Object.entries(currentLead.metadata).filter(([, value]) => value);

  return (
    <section className="space-y-4">
      <div className="panel">
        <div className="flex flex-col gap-3 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button className="btn mb-3" onClick={onBack}>
              <List size={16} aria-hidden="true" />
              Lead list
            </button>
            <h2 className="text-2xl font-semibold">{currentLead.companyName || "Unknown company"}</h2>
            <p className="mt-1 text-slate-600">
              {[currentLead.contactName, currentLead.title].filter(Boolean).join(" · ") || "No contact name"}
            </p>
          </div>
          <StatusBadge status={currentLead.status} />
        </div>

        <div className="grid gap-4 p-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <a className="btn btn-primary min-h-14 text-base" href={currentLead.phone ? `tel:${currentLead.phone}` : undefined}>
                <Phone size={20} aria-hidden="true" />
                {currentLead.phone || "No phone number"}
              </a>
              <div className="rounded-md border border-line bg-paper p-3 text-sm">
                <div className="text-slate-500">Email</div>
                <div className="mt-1 break-all font-medium">{currentLead.email || "-"}</div>
              </div>
              <div className="rounded-md border border-line bg-paper p-3 text-sm">
                <div className="text-slate-500">Website</div>
                <div className="mt-1 break-all font-medium">
                  {currentLead.website ? (
                    <a className="text-accent underline" href={currentLead.website} target="_blank" rel="noreferrer">
                      {currentLead.website}
                    </a>
                  ) : "-"}
                </div>
              </div>
              <div className="rounded-md border border-line bg-paper p-3 text-sm">
                <div className="text-slate-500">Location</div>
                <div className="mt-1 font-medium">{[currentLead.city, currentLead.state].filter(Boolean).join(", ") || "-"}</div>
              </div>
            </div>

            <label className="block">
              <span className="text-sm font-medium">Lead notes</span>
              <textarea
                className="field mt-1 min-h-28"
                value={currentLead.notes}
                onChange={(event) => updateNotes(event.target.value)}
                placeholder="Persistent notes for this lead"
              />
            </label>

            <div>
              <h3 className="mb-2 text-sm font-semibold">Imported metadata</h3>
              {metadataEntries.length ? (
                <dl className="grid max-h-64 gap-2 overflow-auto rounded-md border border-line bg-paper p-3 text-sm sm:grid-cols-2">
                  {metadataEntries.slice(0, 40).map(([key, value]) => (
                    <div key={key}>
                      <dt className="text-xs uppercase tracking-wide text-slate-500">{key}</dt>
                      <dd className="break-words font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-sm text-slate-500">No extra metadata in this row.</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium">Call note</span>
              <textarea
                className="field mt-1 min-h-24"
                value={callNote}
                onChange={(event) => setCallNote(event.target.value)}
                placeholder="Optional note for this call attempt"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium">Callback date/time</span>
              <input
                className="field mt-1"
                type="datetime-local"
                value={callbackAt}
                onChange={(event) => setCallbackAt(event.target.value)}
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              {CALL_ACTIONS.map((status) => (
                <button
                  key={status}
                  className={`btn min-h-12 text-left ${status === "interested" || status === "qualified" ? "btn-primary" : ""}`}
                  onClick={() => markStatus(status)}
                >
                  {STATUS_LABELS[status]}
                </button>
              ))}
            </div>

            <div className="rounded-md border border-line">
              <div className="border-b border-line bg-paper px-3 py-2 text-sm font-semibold">Call history</div>
              <div className="max-h-56 divide-y divide-line overflow-auto">
                {currentLead.callHistory.length ? currentLead.callHistory.map((entry) => (
                  <div key={entry.id} className="p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={entry.status} />
                      <span className="text-xs text-slate-500">{new Date(entry.timestamp).toLocaleString()}</span>
                    </div>
                    {entry.note ? <p className="mt-2 text-slate-700">{entry.note}</p> : null}
                  </div>
                )) : (
                  <p className="p-3 text-sm text-slate-500">No calls logged yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 z-10 border-t border-line bg-white/95 px-4 py-3 shadow-[0_-1px_4px_rgba(23,32,42,0.08)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <div className="text-sm text-slate-600">
            Lead {Math.max(currentIndex + 1, 1)} of {visibleLeads.length || leads.length}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => goTo(-1)} disabled={currentIndex <= 0}>
              <ChevronLeft size={16} aria-hidden="true" />
              Previous
            </button>
            <button className="btn" onClick={nextByFilter}>
              <ChevronRight size={16} aria-hidden="true" />
              Next filtered
            </button>
            <button className="btn" onClick={nextNotCalled}>
              <SkipForward size={16} aria-hidden="true" />
              Next not called
            </button>
            <button className="btn" onClick={randomNext}>
              <Shuffle size={16} aria-hidden="true" />
              Random
            </button>
            <button className="btn" onClick={() => goTo(1)}>
              <ChevronRight size={16} aria-hidden="true" />
              Skip
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
