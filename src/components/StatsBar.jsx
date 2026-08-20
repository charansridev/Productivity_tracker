import { Panel } from './ui'

function Stat({ label, value, accent }) {
  return (
    <Panel className="flex min-w-0 flex-1 flex-col items-start gap-1 px-5 py-4">
      <span className="font-dot text-sm uppercase tracking-[0.25em] text-smoke-3">{label}</span>
      <span
        className={`stat-number text-5xl md:text-6xl ${accent ? 'text-accent' : 'text-bone'}`}
        style={{ textShadow: accent ? '3px 3px 0 rgba(234,21,20,0.35)' : '3px 3px 0 rgba(255,255,255,0.12)' }}
      >
        {value}
      </span>
    </Panel>
  )
}

export default function StatsBar({ current, longest, activeDays, successRate }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat label="CURRENT STREAK" value={current} accent />
      <Stat label="LONGEST STREAK" value={longest} />
      <Stat label="ACTIVE DAYS" value={activeDays} />
      <Stat label="SUCCESS RATE" value={`${successRate}%`} accent={successRate > 0} />
    </div>
  )
}