"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Database, PhoneCall, Trash2, Upload } from "lucide-react";
import { Dashboard } from "@/components/Dashboard";
import { Importer } from "@/components/Importer";
import { LeadList, filterAndSortLeads } from "@/components/LeadList";
import { CallWorkspace } from "@/components/CallWorkspace";
import { exportLeadsCsv } from "@/lib/csv";
import { clearLeads, loadLeads, saveLeads } from "@/lib/storage";
import type { Lead, LeadFilter, LeadSort } from "@/lib/types";

type View = "list" | "call" | "import";

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<View>("import");
  const [filter, setFilter] = useState<LeadFilter>("all");
  const [sort, setSort] = useState<LeadSort>("original");
  const [query, setQuery] = useState("");
  const [currentLeadId, setCurrentLeadId] = useState<string | null>(null);

  useEffect(() => {
    const stored = loadLeads();
    setLeads(stored);
    setView(stored.length ? "list" : "import");
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      saveLeads(leads);
    }
  }, [leads, hydrated]);

  const visibleLeads = useMemo(() => filterAndSortLeads(leads, filter, sort, query), [leads, filter, sort, query]);

  const updateLead = useCallback((updatedLead: Lead) => {
    setLeads((current) => current.map((lead) => (lead.id === updatedLead.id ? updatedLead : lead)));
  }, []);

  function importLeads(imported: Lead[]) {
    setLeads((current) => [...current, ...imported]);
    setView("list");
  }

  function openLead(leadId: string) {
    setCurrentLeadId(leadId);
    setView("call");
  }

  function startCalling() {
    const firstLead = visibleLeads[0] ?? leads[0] ?? null;
    setCurrentLeadId(firstLead?.id ?? null);
    setView("call");
  }

  function downloadCsv() {
    const csv = exportLeadsCsv(leads);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cold-calling-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function resetData() {
    const confirmed = window.confirm("Clear all imported leads and call progress from this browser?");
    if (!confirmed) {
      return;
    }

    clearLeads();
    setLeads([]);
    setCurrentLeadId(null);
    setView("import");
  }

  if (!hydrated) {
    return (
      <main className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4">
        <div className="text-sm font-medium text-slate-500">Loading workspace...</div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-4 px-0 py-4 sm:px-4">
      <header className="px-4 sm:px-0">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-normal sm:text-3xl">Cold Calling Workbench</h1>
            <p className="mt-1 text-sm text-slate-600">CSV in, calls out. Local-first progress for one focused operator.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={`btn ${view === "import" ? "btn-primary" : ""}`} onClick={() => setView("import")}>
              <Upload size={16} aria-hidden="true" />
              Import
            </button>
            <button className={`btn ${view === "list" ? "btn-primary" : ""}`} onClick={() => setView("list")} disabled={!leads.length}>
              <Database size={16} aria-hidden="true" />
              Leads
            </button>
            <button className={`btn ${view === "call" ? "btn-primary" : ""}`} onClick={startCalling} disabled={!leads.length}>
              <PhoneCall size={16} aria-hidden="true" />
              Call
            </button>
            <button className="btn" onClick={resetData} disabled={!leads.length}>
              <Trash2 size={16} aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>
      </header>

      {leads.length ? <Dashboard leads={leads} /> : null}

      {view === "import" ? <Importer existingLeads={leads} onImport={importLeads} /> : null}

      {view === "list" ? (
        <LeadList
          leads={leads}
          filter={filter}
          sort={sort}
          query={query}
          onFilterChange={setFilter}
          onSortChange={setSort}
          onQueryChange={setQuery}
          onOpenLead={openLead}
          onExport={downloadCsv}
        />
      ) : null}

      {view === "call" ? (
        <CallWorkspace
          leads={leads}
          currentLeadId={currentLeadId}
          filter={filter}
          sort={sort}
          query={query}
          onBack={() => setView("list")}
          onLeadChange={setCurrentLeadId}
          onUpdateLead={updateLead}
        />
      ) : null}
    </main>
  );
}
