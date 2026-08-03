"use client";
import { type Appointment } from "@/lib/db";

const toMin = (t: string) => { const m = t.match(/(\d+):(\d+)\s*(am|pm)/i); if (!m) return 0; let h = Number(m[1]) % 12; if (/pm/i.test(m[3])) h += 12; return h * 60 + Number(m[2]); };
const dayLabel = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

export default function WeekSchedule({ appts }: { appts: Appointment[] }) {
  const active = appts.filter((a) => a.status !== "Cancelled");
  const days = [...new Set(active.map((a) => a.date))].sort();
  if (days.length === 0) return <div className="text-muted text-sm py-10 text-center">No upcoming appointments. Bookings appear here as a daily agenda.</div>;

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {days.slice(0, 6).map((d) => {
        const items = active.filter((a) => a.date === d).sort((x, y) => toMin(x.time) - toMin(y.time));
        return (
          <div key={d} className="rounded-xl border border-line overflow-hidden">
            <div className="bg-sand px-4 py-2.5 text-sm font-bold text-ink">{dayLabel(d)}</div>
            <div className="divide-y divide-line">
              {items.map((a) => (
                <div key={a.id} className="flex items-start gap-3 px-4 py-3">
                  <div className="text-[13px] font-bold text-clay-dark w-16 flex-none">{a.time}</div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink truncate">{a.service}</div>
                    <div className="text-xs text-muted">{a.name} · {a.provider}</div>
                  </div>
                  <span className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full flex-none ${a.mode === "In-person" ? "bg-olive-soft text-[#5c6149]" : "bg-clay-soft text-clay-dark"}`}>{a.mode === "In-person" ? "In-person" : "Virtual"}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
