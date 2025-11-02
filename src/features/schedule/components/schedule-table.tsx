import { memo } from 'react';
import type { DayEntry, DayId } from "../types";

interface Props {
  days: DayEntry[];
  selected: Set<DayId>;
  onToggle: (id: DayId) => void;
  onChange: (id: DayId, field: 'title' | 'description', value: string) => void;
}

function ScheduleTableComponent({ days, selected, onToggle, onChange }: Props) {
  return (
    <section aria-label="Trainingsprogramma" className="mt-6">
      <div className="overflow-auto rounded-lg bg-white/10">
        <table className="min-w-full text-left">
          <thead className="bg-white/10 text-white">
            <tr>
              <th className="px-3 py-2 w-10">
                
              </th>
              <th className="px-3 py-2">Datum</th>
              <th className="px-3 py-2">Dag</th>
              <th className="px-3 py-2">Titel</th>
              <th className="px-3 py-2">Beschrijving</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {days.map((d) => (
              <tr key={d.id} className={d.isWorkday ? "" : "opacity-60"}>
                <td className="px-3 py-2 align-top">
                  <input
                    aria-label={`Selecteer ${d.date}`}
                    type="checkbox"
                    className="h-4 w-4"
                    checked={selected.has(d.id)}
                    onChange={() => onToggle(d.id)}
                  />
                </td>
                <td className="px-3 py-2 text-white align-top whitespace-nowrap">{d.date}</td>
                <td className="px-3 py-2 text-white align-top">{d.weekdayLabel}</td>
                <td className="px-3 py-2 align-top">
                  <input
                    type="text"
                    className="w-full rounded bg-white/80 text-black px-2 py-1"
                    value={d.title ?? ''}
                    onChange={(e) => onChange(d.id, 'title', e.target.value)}
                    disabled={!d.isWorkday}
                    placeholder={d.isWorkday ? 'Titel' : 'Geen trainingsdag'}
                  />
                </td>
                <td className="px-3 py-2 align-top">
                  <input
                    type="text"
                    className="w-full rounded bg-white/80 text-black px-2 py-1"
                    value={d.description ?? ''}
                    onChange={(e) => onChange(d.id, 'description', e.target.value)}
                    disabled={!d.isWorkday}
                    placeholder={d.isWorkday ? 'Korte beschrijving' : '—'}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export const ScheduleTable = memo(ScheduleTableComponent);



