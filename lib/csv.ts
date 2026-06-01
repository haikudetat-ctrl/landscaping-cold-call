import Papa from "papaparse";
import type { ImportPreview, Lead } from "./types";

type CsvRow = Record<string, unknown>;

const CORE_FIELDS = new Set([
  "company_name",
  "contact_name",
  "title",
  "phone",
  "email",
  "website",
  "city",
  "state",
  "industry",
  "source",
  "notes"
]);

const FIELD_ALIASES: Record<string, string[]> = {
  company_name: ["company_name", "company name", "company", "account name", "organization", "company name for emails"],
  contact_name: ["contact_name", "contact name", "name", "full name", "person", "prospect"],
  title: ["title", "job title", "position"],
  phone: [
    "phone",
    "phone number",
    "work direct phone",
    "mobile phone",
    "corporate phone",
    "company phone",
    "home phone",
    "other phone"
  ],
  email: ["email", "email address", "primary email", "secondary email"],
  website: ["website", "web site", "company website", "url"],
  city: ["city", "company city", "account city"],
  state: ["state", "company state", "account state"],
  industry: ["industry", "sector"],
  source: ["source", "lead source", "lists", "list"],
  notes: ["notes", "note", "comments"]
};

function normalizeHeader(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function normalizeText(value: unknown) {
  return String(value ?? "").trim().replace(/^'/, "");
}

function normalizedRow(row: CsvRow) {
  const entries = Object.entries(row).map(([key, value]) => [
    normalizeHeader(key),
    normalizeText(value)
  ]);

  return new Map(entries as [string, string][]);
}

function getValue(row: CsvRow, normalized: Map<string, string>, field: string) {
  const aliases = FIELD_ALIASES[field] ?? [field];
  for (const alias of aliases) {
    const value = normalized.get(normalizeHeader(alias));
    if (value) {
      return value;
    }
  }

  return "";
}

function getContactName(row: CsvRow, normalized: Map<string, string>) {
  const direct = getValue(row, normalized, "contact_name");
  if (direct) {
    return direct;
  }

  const first = normalized.get(normalizeHeader("First Name")) ?? "";
  const last = normalized.get(normalizeHeader("Last Name")) ?? "";
  return [first, last].filter(Boolean).join(" ");
}

function cleanRow(row: CsvRow) {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [key, normalizeText(value)])
  );
}

function leadKey(lead: Pick<Lead, "phone" | "email" | "companyName">) {
  const phone = lead.phone.replace(/\D/g, "");
  if (phone) {
    return `phone:${phone}`;
  }

  const email = lead.email.toLowerCase();
  if (email) {
    return `email:${email}`;
  }

  const company = lead.companyName.toLowerCase().replace(/[^a-z0-9]+/g, "");
  return company ? `company:${company}` : "";
}

function createLead(row: CsvRow, rowIndex: number): Lead {
  const clean = cleanRow(row);
  const normalized = normalizedRow(row);
  const metadata = Object.fromEntries(
    Object.entries(clean).filter(([key]) => {
      const normalizedKey = normalizeHeader(key);
      return !Array.from(CORE_FIELDS).some((field) =>
        FIELD_ALIASES[field].some((alias) => normalizeHeader(alias) === normalizedKey)
      );
    })
  );

  return {
    id: crypto.randomUUID(),
    originalRowIndex: rowIndex,
    companyName: getValue(row, normalized, "company_name"),
    contactName: getContactName(row, normalized),
    title: getValue(row, normalized, "title"),
    phone: getValue(row, normalized, "phone"),
    email: getValue(row, normalized, "email"),
    website: getValue(row, normalized, "website"),
    city: getValue(row, normalized, "city"),
    state: getValue(row, normalized, "state"),
    industry: getValue(row, normalized, "industry"),
    source: getValue(row, normalized, "source"),
    status: "not_called",
    notes: getValue(row, normalized, "notes"),
    lastContactedAt: null,
    callbackAt: null,
    callCount: 0,
    callHistory: [],
    originalRow: clean,
    metadata
  };
}

export function parseLeadCsv(file: File, existingLeads: Lead[]) {
  return new Promise<ImportPreview>((resolve, reject) => {
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (result) => {
        const seen = new Set(existingLeads.map(leadKey).filter(Boolean));
        const leads: Lead[] = [];
        let duplicates = 0;

        result.data.forEach((row, index) => {
          const lead = createLead(row, index + 1);
          const key = leadKey(lead);
          if (key && seen.has(key)) {
            duplicates += 1;
            return;
          }

          if (key) {
            seen.add(key);
          }
          leads.push(lead);
        });

        resolve({
          leads,
          duplicates,
          totalRows: result.data.length,
          headers: result.meta.fields ?? []
        });
      },
      error: (error) => reject(error)
    });
  });
}

export function exportLeadsCsv(leads: Lead[]) {
  const originalHeaders = Array.from(
    new Set(leads.flatMap((lead) => Object.keys(lead.originalRow)))
  );
  const appHeaders = [
    "app_status",
    "app_notes",
    "app_last_contacted_at",
    "app_callback_at",
    "app_call_count",
    "app_call_history_summary"
  ];

  const rows = leads.map((lead) => {
    const base = Object.fromEntries(
      originalHeaders.map((header) => [header, lead.originalRow[header] ?? ""])
    );

    return {
      ...base,
      app_status: lead.status,
      app_notes: lead.notes,
      app_last_contacted_at: lead.lastContactedAt ?? "",
      app_callback_at: lead.callbackAt ?? "",
      app_call_count: String(lead.callCount),
      app_call_history_summary: lead.callHistory
        .map((entry) => `${entry.timestamp} ${entry.status}${entry.note ? `: ${entry.note}` : ""}`)
        .join(" | ")
    };
  });

  return Papa.unparse(rows, {
    columns: [...originalHeaders, ...appHeaders]
  });
}
