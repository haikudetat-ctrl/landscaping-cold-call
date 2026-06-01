import { BarChart3 } from "lucide-react";
import type { Lead } from "@/lib/types";

function stat(label: string, value: number | string) {
  return (
    <div className="border-b border-line px-4 py-3 sm:border-b-0 sm:border-r last:sm:border-r-0">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-ink">{value}</div>
    </div>
  );
}

export function Dashboard({ leads }: { leads: Lead[] }) {
  const total = leads.length;
  const notCalled = leads.filter((lead) => lead.status === "not_called").length;
  const callsMade = leads.reduce((sum, lead) => sum + lead.callCount, 0);
  const interested = leads.filter((lead) => lead.status === "interested").length;
  const qualified = leads.filter((lead) => lead.status === "qualified").length;
  const callbacks = leads.filter((lead) => lead.status === "callback_scheduled").length;
  const badNumbers = leads.filter((lead) => lead.status === "bad_number").length;
  const doNotCall = leads.filter((lead) => lead.status === "do_not_call").length;
  const completion = total ? Math.round(((total - notCalled) / total) * 100) : 0;

  return (
    <section className="panel">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <BarChart3 size={18} aria-hidden="true" />
        <h2 className="text-base font-semibold">Progress</h2>
      </div>
      <div className="grid sm:grid-cols-4 lg:grid-cols-9">
        {stat("Total", total)}
        {stat("Not called", notCalled)}
        {stat("Calls made", callsMade)}
        {stat("Interested", interested)}
        {stat("Qualified", qualified)}
        {stat("Callbacks", callbacks)}
        {stat("Bad numbers", badNumbers)}
        {stat("Do not call", doNotCall)}
        {stat("Complete", `${completion}%`)}
      </div>
    </section>
  );
}
