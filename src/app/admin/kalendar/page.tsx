"use client";

import { useEffect, useState, useMemo } from "react";
import AdminNav from "@/components/AdminNav";
import type { Appointment } from "@/lib/db";

const DAYS_CS = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];
const MONTHS_CS = [
  "Leden", "Únor", "Březen", "Duben", "Květen", "Červen",
  "Červenec", "Srpen", "Září", "Říjen", "Listopad", "Prosinec",
];

const STATUS_DOT: Record<string, string> = {
  new: "bg-blue-400",
  confirmed: "bg-emerald-400",
  done: "bg-gray-400",
  canceled: "bg-red-400",
};

export default function CalendarPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showNew, setShowNew] = useState(true);
  const [currentDate, setCurrentDate] = useState(() => new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    const monthStr = `${year}-${String(month + 1).padStart(2, "0")}`;
    fetch(`/api/admin/appointments?month=${monthStr}`)
      .then((r) => r.json())
      .then(setAppointments);
  }, [year, month]);

  // Group appointments by day
  const byDay = useMemo(() => {
    const map = new Map<number, Appointment[]>();
    for (const a of appointments) {
      if (!showNew && a.status === "new") continue;
      if (a.status === "canceled" || a.status === "done") continue;
      const day = new Date(a.created_at).getDate();
      if (!map.has(day)) map.set(day, []);
      map.get(day)!.push(a);
    }
    return map;
  }, [appointments, showNew]);

  // Calendar grid
  const firstDay = new Date(year, month, 1);
  // Monday-based: 0=Mon, 6=Sun
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const today = new Date();
  const isToday = (d: number) =>
    d === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear();

  function prev() {
    setCurrentDate(new Date(year, month - 1, 1));
  }
  function next() {
    setCurrentDate(new Date(year, month + 1, 1));
  }

  return (
    <>
      <AdminNav />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Kalendář</h1>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={showNew}
              onChange={(e) => setShowNew(e.target.checked)}
              className="rounded border-gray-300 text-sky-500 focus:ring-sky-500"
            />
            Zobrazit nové
          </label>
        </div>

        {/* Month navigation */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={prev}
            className="px-3 py-1.5 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            ← Předchozí
          </button>
          <h2 className="text-lg font-semibold text-gray-900">
            {MONTHS_CS[month]} {year}
          </h2>
          <button
            onClick={next}
            className="px-3 py-1.5 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            Další →
          </button>
        </div>

        {/* Grid */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {/* Day headers */}
          <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
            {DAYS_CS.map((d) => (
              <div
                key={d}
                className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Calendar cells */}
          <div className="grid grid-cols-7 divide-x divide-y divide-gray-100">
            {cells.map((day, i) => (
              <div
                key={i}
                className={`min-h-[80px] p-1.5 ${
                  day === null ? "bg-gray-50" : "bg-white"
                }`}
              >
                {day !== null && (
                  <>
                    <div
                      className={`text-xs font-medium mb-1 ${
                        isToday(day)
                          ? "w-6 h-6 flex items-center justify-center bg-sky-500 text-white rounded-full"
                          : "text-gray-500"
                      }`}
                    >
                      {day}
                    </div>
                    <div className="space-y-0.5">
                      {(byDay.get(day) || []).slice(0, 3).map((a) => (
                        <div
                          key={a.id}
                          className="flex items-center gap-1 text-[11px] text-gray-700 truncate"
                          title={`${a.patient_name} – ${a.phone}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              STATUS_DOT[a.status] || "bg-gray-300"
                            }`}
                          />
                          <span className="truncate">{a.patient_name}</span>
                        </div>
                      ))}
                      {(byDay.get(day)?.length || 0) > 3 && (
                        <div className="text-[10px] text-gray-400">
                          +{(byDay.get(day)?.length || 0) - 3} další
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 flex gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-400" /> Nová
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Potvrzená
          </span>
        </div>
      </div>
    </>
  );
}
