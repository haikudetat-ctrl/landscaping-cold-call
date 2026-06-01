export const CALL_STATUSES = [
  "not_called",
  "called",
  "left_voicemail",
  "no_answer",
  "bad_number",
  "not_interested",
  "interested",
  "callback_scheduled",
  "qualified",
  "do_not_call"
] as const;

export type CallStatus = (typeof CALL_STATUSES)[number];

export type CallHistoryEntry = {
  id: string;
  timestamp: string;
  status: CallStatus;
  note: string;
};

export type Lead = {
  id: string;
  originalRowIndex: number;
  companyName: string;
  contactName: string;
  title: string;
  phone: string;
  email: string;
  website: string;
  city: string;
  state: string;
  industry: string;
  source: string;
  status: CallStatus;
  notes: string;
  lastContactedAt: string | null;
  callbackAt: string | null;
  callCount: number;
  callHistory: CallHistoryEntry[];
  originalRow: Record<string, string>;
  metadata: Record<string, string>;
};

export type LeadFilter = CallStatus | "all";

export type LeadSort =
  | "original"
  | "last_contacted"
  | "status"
  | "company"
  | "random";

export type ImportPreview = {
  leads: Lead[];
  duplicates: number;
  totalRows: number;
  headers: string[];
};

export const STATUS_LABELS: Record<CallStatus, string> = {
  not_called: "Not called",
  called: "Called",
  left_voicemail: "Left voicemail",
  no_answer: "No answer",
  bad_number: "Bad number",
  not_interested: "Not interested",
  interested: "Interested",
  callback_scheduled: "Callback scheduled",
  qualified: "Qualified",
  do_not_call: "Do not call"
};
