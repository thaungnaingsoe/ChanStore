export function QtyStepper({
  value,
  min = 1,
  max,
  onChange,
}: {
  value: number
  min?: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <div className="qty-stepper">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}>
        -
      </button>
      <span>{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}>
        +
      </button>
    </div>
  )
}
