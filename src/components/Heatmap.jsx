import { buildYearGrid, monthLabel } from '../lib/dates'
import { completedCountFor, totalCountFor } from '../lib/storage'

const LEVELS = ['#000000', '#1C1C1C', '#4A4A4A', '#A6A6A6', '#EA1514']

const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

function levelFor(count) {
  if (count <= 0) return 0
  if (count === 1) return 1
  if (count === 2) return 2
  if (count === 3) return 3
  return 4
}

export default function Heatmap({ logs, selected, onSelect }) {
  const { weeks, today } = buildYearGrid()

  const monthMarks = []
  let lastMonth = null
  weeks.forEach((week, wi) => {
    const m = monthLabel(week[0])
    if (m !== lastMonth) {
      monthMarks.push({ wi, label: m.toUpperCase() })
      lastMonth = m
    }
  })

  return (
    <div className="overflow-x-auto">
      <div className="inline-block min-w-full">
        <div className="flex gap-[3px] pl-[34px]">
          {weeks.map((week, wi) => {
            const mark = monthMarks.find((m) => m.wi === wi)
            return (
              <div key={wi} className="w-[11px] text-center font-dot text-[10px] leading-none text-smoke-3">
                {mark ? mark.label : ''}
              </div>
            )
          })}
        </div>

        <div className="mt-1 flex gap-[3px]">
          <div className="mr-2 flex flex-col gap-[3px]">
            {DAY_NAMES.map((d) => (
              <div key={d} className="flex h-[11px] items-center font-dot text-[9px] leading-none text-smoke-3">
                {d}
              </div>
            ))}
          </div>

          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((iso) => {
                const done = completedCountFor(logs, iso)
                const total = totalCountFor(logs, iso)
                const level = levelFor(done)
                const isToday = iso === today
                const isSelected = iso === selected

                let outlineColor = 'transparent'
                if (isSelected) outlineColor = '#FFFFFF'
                else if (isToday) outlineColor = '#EA1514'
                else if (level === 0) outlineColor = '#1C1C1C'

                return (
                  <button
                    key={iso}
                    title={`${iso} — ${done} of ${total} tasks done`}
                    aria-label={`${iso} — ${done} of ${total} tasks done`}
                    onClick={() => onSelect(iso)}
                    className={`heat-cell h-[11px] w-[11px] p-0 outline-offset-1 ${isSelected ? 'heat-selected' : ''} ${
                      isToday ? 'heat-today' : ''
                    }`}
                    style={{
                      backgroundColor: LEVELS[level],
                      outlineStyle: 'dotted',
                      outlineWidth: '1px',
                      outlineColor
                    }}
                  />
                )
              })}
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2 pl-[34px]">
          <span className="font-dot text-xs uppercase tracking-[0.2em] text-smoke-3">LESS</span>
          {LEVELS.map((c, i) => (
            <span
              key={c}
              className="h-[11px] w-[11px]"
              style={{ backgroundColor: c, border: i === 0 ? '1px dotted #1C1C1C' : 'none' }}
            />
          ))}
          <span className="font-dot text-xs uppercase tracking-[0.2em] text-smoke-3">MORE</span>
        </div>
      </div>
    </div>
  )
}