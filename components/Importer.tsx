"use client";

import { ChangeEvent, useState } from "react";
import { FileUp, Upload } from "lucide-react";
import { parseLeadCsv } from "@/lib/csv";
import type { ImportPreview, Lead } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

export function Importer({
  existingLeads,
  onImport
}: {
  existingLeads: Lead[];
  onImport: (leads: Lead[]) => void;
}) {
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setFileName(file.name);
    setError("");

    try {
      setPreview(await parseLeadCsv(file, existingLeads));
    } catch {
      setError("Could not parse that CSV. Check the file format and try again.");
      setPreview(null);
    }
  }

  return (
    <section className="panel">
      <div className="border-b border-line px-4 py-3">
        <h2 className="text-base font-semibold">CSV import</h2>
        <p className="mt-1 text-sm text-slate-600">
          Upload a CSV, review the first rows, then import. Duplicate phone/email/company records are skipped.
        </p>
      </div>
      <div className="space-y-4 p-4">
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-line bg-paper px-4 py-8 text-center hover:bg-slate-100">
          <FileUp size={28} aria-hidden="true" />
          <span className="font-medium">{fileName || "Choose CSV file"}</span>
          <span className="text-sm text-slate-500">Expected fields are flexible; extra columns become metadata.</span>
          <input className="sr-only" type="file" accept=".csv,text/csv" onChange={handleFile} />
        </label>

        {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}

        {preview ? (
          <div className="space-y-4">
            <div className="grid gap-2 text-sm sm:grid-cols-4">
              <div className="rounded-md border border-line bg-white p-3">
                <div className="text-slate-500">Rows found</div>
                <div className="text-xl font-semibold">{preview.totalRows}</div>
              </div>
              <div className="rounded-md border border-line bg-white p-3">
                <div className="text-slate-500">Ready to import</div>
                <div className="text-xl font-semibold">{preview.leads.length}</div>
              </div>
              <div className="rounded-md border border-line bg-white p-3">
                <div className="text-slate-500">Duplicates skipped</div>
                <div className="text-xl font-semibold">{preview.duplicates}</div>
              </div>
              <div className="rounded-md border border-line bg-white p-3">
                <div className="text-slate-500">Columns</div>
                <div className="text-xl font-semibold">{preview.headers.length}</div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-md border border-line">
              <table className="min-w-full divide-y divide-line text-sm">
                <thead className="bg-paper text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Company</th>
                    <th className="px-3 py-2">Contact</th>
                    <th className="px-3 py-2">Phone</th>
                    <th className="px-3 py-2">Email</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line bg-white">
                  {preview.leads.slice(0, 8).map((lead) => (
                    <tr key={lead.id}>
                      <td className="px-3 py-2 font-medium">{lead.companyName || "Unknown company"}</td>
                      <td className="px-3 py-2">{lead.contactName || "-"}</td>
                      <td className="px-3 py-2">{lead.phone || "-"}</td>
                      <td className="px-3 py-2">{lead.email || "-"}</td>
                      <td className="px-3 py-2"><StatusBadge status={lead.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              className="btn btn-primary w-full sm:w-auto"
              onClick={() => {
                onImport(preview.leads);
                setPreview(null);
                setFileName("");
              }}
              disabled={preview.leads.length === 0}
            >
              <Upload size={16} aria-hidden="true" />
              Import leads
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
