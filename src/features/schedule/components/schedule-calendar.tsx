import { memo, useMemo, useState } from 'react'
import type { DayEntry, DayId, TrainingEntry } from '../types'
import { parseIsoLocal } from '../utils/date'
import { useI18n } from '../../..//lib/i18n'

interface Props {
  days: DayEntry[];
  selected: Set<DayId>;
  onToggle: (id: DayId) => void;
  onAddTraining: (id: DayId, training: Omit<TrainingEntry, 'id'>) => void;
  onRemoveTraining: (dayId: DayId, trainingId: string) => void;
  startIso: string;
}

function WeekdayHeader() {
  const { t } = useI18n()
  const labels = [
    t('weekdayShort_Ma'),
    t('weekdayShort_Di'),
    t('weekdayShort_Wo'),
    t('weekdayShort_Do'),
    t('weekdayShort_Vr'),
    t('weekdayShort_Za'),
    t('weekdayShort_Zo'),
  ]
  return (
    <>
      <div className="text-white text-xs mb-1 w-5" />
      <div className="grid grid-cols-7 gap-1 text-white text-xs mb-1 flex-1">
        {labels.map((l) => (
          <div key={l} className="text-center opacity-80">
            {l}
          </div>
        ))}
      </div>
    </>
  )
}

function DayCell({ d, selected, onToggle, onAdd, onRemove, isOddMonth }: { d: DayEntry; selected: boolean; onToggle: () => void; onAdd: (t: { title: string; description?: string }) => void; onRemove: (trainingId: string) => void; isOddMonth: boolean }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const dateNum = useMemo(() => Number(d.date.slice(-2)), [d.date])

  return (
    <div
      className={`rounded-md min-h-28 ${isOddMonth ? 'bg-white/20' : 'bg-white/10'} ${d.isWorkday ? '' : 'opacity-60'} ${selected ? 'ring-2 ring-white' : ''} p-2 flex flex-col gap-2`}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button, input, textarea')) return
        onToggle()
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-white text-sm">{dateNum}</span>
        <button
          className="text-xs px-2 py-0.5 rounded bg-[#DA70D6] text-white hover:bg-[#E682DA] disabled:opacity-50"
          disabled={!d.isWorkday}
          onClick={(e) => {
            e.stopPropagation()
            setOpen((v) => !v)
          }}
        >
          {open ? t('close') : t('add')}
        </button>
      </div>
      <div className="flex flex-col gap-1">
        {d.trainings.map((t) => (
          <div key={t.id} className="text-xs rounded bg-white text-black px-2 py-1 break-words relative pr-6">
            <button
              aria-label="Verwijder training"
              className="absolute right-1 top-1 h-4 w-4 rounded-full bg-[#DA70D6] text-white flex items-center justify-center leading-none hover:bg-[#E682DA]"
              onClick={(e) => {
                e.stopPropagation()
                onRemove(t.id)
              }}
            >
              ×
            </button>
            <div className="font-semibold">{t.title}</div>
            {t.description ? <div className="opacity-80">{t.description}</div> : null}
          </div>
        ))}
      </div>
      {open && d.isWorkday && (
        <div className="mt-auto flex flex-col gap-1">
          <input
            type="text"
            className="w-full rounded bg-white text-black px-2 py-1 text-xs"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('title')}
          />
          <input
            type="text"
            className="w-full rounded bg-white text-black px-2 py-1 text-xs"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={`${t('description')} (optioneel)`}
          />
          <button
            className="text-xs px-2 py-1 rounded bg-[#DA70D6] text-white hover:bg-[#E682DA] disabled:opacity-50"
            disabled={!title}
            onClick={(e) => {
              e.stopPropagation()
              onAdd({ title, description: description || undefined })
              setTitle('')
              setDescription('')
              setOpen(false)
            }}
          >
            {t('save')}
          </button>
        </div>
      )}
    </div>
  )
}

function ScheduleCalendarComponent({ days, selected, onToggle, onAddTraining, onRemoveTraining, startIso }: Props) {
  const weeks = useMemo(() => {
    const chunks: DayEntry[][] = []
    for (let i = 0; i < days.length; i += 7) chunks.push(days.slice(i, i + 7))
    return chunks
  }, [days])

  // Determine for each row whether it's fully inside a single month
  const rowMonthIndex: Array<number | undefined> = useMemo(() => {
    return weeks.map((row) => {
      const m0 = parseIsoLocal(row[0].date).getMonth()
      return row.every((d) => parseIsoLocal(d.date).getMonth() === m0) ? m0 : undefined
    })
  }, [weeks])

  // For each month index, find the first row index that is fully inside that month
  const firstFullRowForMonth: Record<number, number> = useMemo(() => {
    const map: Record<number, number> = {}
    rowMonthIndex.forEach((m, idx) => {
      if (m === undefined) return
      if (map[m] === undefined) map[m] = idx
    })
    return map
  }, [rowMonthIndex])

  const monthFormatter = useMemo(() => new Intl.DateTimeFormat('nl-NL', { month: 'long', year: 'numeric' }), [])

  return (
    <section className="mt-6">
      <div className="rounded-lg bg-black p-3">
        <div className="flex items-end">
          <WeekdayHeader />
        </div>
        <div className="flex flex-col gap-1">
          {weeks.map((row, idx) => {
            const fullMonthIdx = rowMonthIndex[idx]
            const showLabel = fullMonthIdx !== undefined && firstFullRowForMonth[fullMonthIdx] === idx
            const monthLabel = showLabel ? monthFormatter.format(parseIsoLocal(row[0].date)) : undefined
            return (
              <div key={idx} className="flex gap-1">
                <div className="w-5 flex items-center justify-center">
                  {monthLabel ? (
                    <span className="text-white text-[10px] opacity-80" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>{monthLabel}</span>
                  ) : null}
                </div>
                <div className="grid grid-cols-7 gap-1 flex-1">
                  {row.map((d) => {
                    const dMonth = parseIsoLocal(d.date).getMonth()
                    const isOddMonth = ((dMonth + 1) % 2) === 1
                    return (
                      <DayCell
                        key={d.id}
                        d={d}
                        selected={selected.has(d.id)}
                        onToggle={() => onToggle(d.id)}
                        onAdd={(t) => onAddTraining(d.id, t)}
                        onRemove={(trainingId) => onRemoveTraining(d.id, trainingId)}
                        isOddMonth={isOddMonth}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export const ScheduleCalendar = memo(ScheduleCalendarComponent)

