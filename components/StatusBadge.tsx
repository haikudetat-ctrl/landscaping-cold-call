import { STATUS_LABELS, type CallStatus } from "@/lib/types";

const BADGE_CLASSES: Record<CallStatus, string> = {
  not_called: "bg-slate-100 text-slate-700 border-slate-200",
  called: "bg-blue-50 text-blue-700 border-blue-200",
  left_voicemail: "bg-violet-50 text-violet-700 border-violet-200",
  no_answer: "bg-amber-50 text-amber-700 border-amber-200",
  bad_number: "bg-rose-50 text-rose-700 border-rose-200",
  not_interested: "bg-stone-100 text-stone-700 border-stone-200",
  interested: "bg-emerald-50 text-emerald-700 border-emerald-200",
  callback_scheduled: "bg-cyan-50 text-cyan-700 border-cyan-200",
  qualified: "bg-teal-50 text-teal-700 border-teal-200",
  do_not_call: "bg-red-50 text-red-700 border-red-200"
};

export function StatusBadge({ status }: { status: CallStatus }) {
  return (
    <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-semibold ${BADGE_CLASSES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
