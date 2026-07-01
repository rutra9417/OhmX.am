export function QuantitySelector({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="inline-flex items-center rounded-xl border border-line bg-card">
      <button className="px-4 py-3" onClick={() => onChange(Math.max(1, value - 1))}>-</button>
      <div className="min-w-12 text-center">{value}</div>
      <button className="px-4 py-3" onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
