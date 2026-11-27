export function Gauge({ value, max, color, label }: {
  value: number
  max: number
  color?: string
  label?: string
}) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="gauge">
      <div className="gauge-fill" style={{ width: `${pct}%`, ...(color ? { background: color } : {}) }} />
      {label && <span className="gauge-label">{label}</span>}
    </div>
  )
}
