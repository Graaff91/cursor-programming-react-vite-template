import { useCallback, useMemo, useRef, useState } from 'react'
import { ScheduleCalendar } from '../components/schedule-calendar'
import type { BatchFillPayload, DayEntry, DayId, TrainingEntry } from '../types'
import { generateTwoMonthCalendarSpan, toIsoDate } from '../utils/date'
import { useI18n } from '../../../lib/i18n'

const PRESETS: Array<{ title: string; description: string }> = [
  { title: 'Introductie', description: 'Kennismaking en kick-off' },
  { title: 'Techniekdag', description: 'Verdieping in gekozen technologie' },
  { title: 'Projectdag', description: 'Werken aan case of opdracht' },
]

export function SchedulePlanner() {
  const { t } = useI18n()
  const todayIso = useMemo(() => toIsoDate(new Date()), [])
  const [startIso, setStartIso] = useState<string>(todayIso)
  const [days, setDays] = useState<DayEntry[]>(() => generateTwoMonthCalendarSpan(todayIso))
  const [selected, setSelected] = useState<Set<DayId>>(new Set())

  const regenerate = useCallback((newStart: string) => {
    setDays(generateTwoMonthCalendarSpan(newStart))
    setSelected(new Set())
  }, [])

  const onToggle = useCallback((id: DayId) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const onAddTraining = useCallback((id: DayId, t: Omit<TrainingEntry, 'id'>) => {
    setDays((prev) => prev.map((d) => (d.id === id ? { ...d, trainings: [...d.trainings, { id: crypto.randomUUID(), ...t }] } : d)))
  }, [])

  const selectAllWorkdays = useCallback(() => {
    setSelected(new Set(days.filter((d) => d.isWorkday).map((d) => d.id)))
  }, [days])

  const clearSelection = useCallback(() => setSelected(new Set()), [])

  const applyBatch = useCallback((payload: BatchFillPayload) => {
    if (!payload.title) return
    setDays((prev) =>
      prev.map((d) =>
        selected.has(d.id) && d.isWorkday
          ? { ...d, trainings: [...d.trainings, { id: crypto.randomUUID(), title: payload.title!, description: payload.description }] }
          : d,
      ),
    )
  }, [selected])

  const onRemoveTraining = useCallback((dayId: DayId, trainingId: string) => {
    setDays((prev) => prev.map((d) => (d.id === dayId ? { ...d, trainings: d.trainings.filter((t) => t.id !== trainingId) } : d)))
  }, [])

  const clearSelectedTrainings = useCallback(() => {
    setDays((prev) => prev.map((d) => (selected.has(d.id) ? { ...d, trainings: [] } : d)))
  }, [selected])

  const printRef = useRef<HTMLDivElement | null>(null)

  const exportPdf = useCallback(async () => {
    const jsPdfModule = await import('jspdf')
    const { jsPDF } = jsPdfModule
    const html2canvas = (await import('html2canvas')).default
    const el = document.getElementById('root') as HTMLElement | null
    if (!el) return
    const canvas = await html2canvas(el, {
      scale: 2,
      backgroundColor: '#0000FF',
      useCORS: true,
      logging: false,
    })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' })
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = pageWidth
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    let y = 0
    while (y < imgHeight) {
      if (y > 0) pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, -y, imgWidth, imgHeight)
      y += pageHeight
    }
    pdf.save('trainingsprogramma.pdf')
  }, [])

  return (
    <section className="max-w-5xl mx-auto mt-6">
      <div className="rounded-lg bg-black p-4">
        <h2 className="text-white text-xl font-semibold mb-3">{t('plannerHeading')}</h2>
        <div className="flex flex-col md:flex-row gap-3 items-start md:items-end">
          <label className="text-white text-sm">
            {t('startDate')}
            <input
              type="date"
              className="block mt-1 rounded bg-white text-black px-2 py-1"
              value={startIso}
              onChange={(e) => {
                const v = e.target.value
                setStartIso(v)
                regenerate(v)
              }}
            />
          </label>
          <div className="flex gap-2">
            <button className="px-3 py-1 rounded bg-[#DA70D6] text-white hover:bg-[#E682DA]" onClick={selectAllWorkdays}>
              {t('selectWorkdays')}
            </button>
            <button className="px-3 py-1 rounded bg-[#DA70D6] text-white hover:bg-[#E682DA]" onClick={clearSelection}>
              {t('clearSelection')}
            </button>
            <button className="px-3 py-1 rounded bg-[#DA70D6] text-white hover:bg-[#E682DA]" onClick={clearSelectedTrainings}>
              {t('clearEvents')}
            </button>
            <button className="px-3 py-1 rounded bg-[#DA70D6] text-white hover:bg-[#E682DA]" onClick={exportPdf}>
              {t('exportPdf')}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-black p-4 mt-4">
        <h3 className="text-white font-semibold mb-2">{t('quickFill')}</h3>
        <BatchFillForm onApply={applyBatch} />
        <div className="flex gap-2 mt-3 flex-wrap">
          {PRESETS.map((p, idx) => (
            <button
              key={idx}
              className="px-3 py-1 rounded bg-[#DA70D6] text-white hover:bg-[#E682DA]"
              onClick={() => applyBatch(p)}
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      <div ref={printRef} className="mt-4">
        <ScheduleCalendar days={days} selected={selected} onToggle={onToggle} onAddTraining={onAddTraining} onRemoveTraining={onRemoveTraining} startIso={startIso} />
      </div>
    </section>
  )
}

function BatchFillForm({ onApply }: { onApply: (payload: BatchFillPayload) => void }) {
  const { t } = useI18n()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const submit = useCallback(() => {
    onApply({ title: title || undefined, description: description || undefined })
    setTitle('')
    setDescription('')
  }, [onApply, title, description])

  return (
    <div className="flex flex-col md:flex-row gap-3 items-end">
      <label className="text-white text-sm w-full md:w-64">
        {t('title')}
        <input
          type="text"
          className="block mt-1 rounded bg-white text-black px-2 py-1 w-full"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('title')}
        />
      </label>
      <label className="text-white text-sm w-full md:flex-1">
        {t('description')}
        <input
          type="text"
          className="block mt-1 rounded bg-white text-black px-2 py-1 w-full"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t('description')}
        />
      </label>
      <button className="px-4 py-2 rounded bg-[#DA70D6] text-white hover:bg-[#E682DA]" onClick={submit}>
        {t('applyToSelection')}
      </button>
    </div>
  )
}
