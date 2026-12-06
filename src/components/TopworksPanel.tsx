import topworks from '../data/topworks.json'

type GroveRow = {
  A: number
  K: number
  M: number
  H: number
  flangeOd?: number
  flangeThk?: number
}

function fmtIn(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—'
  const rounded = Math.round(n * 1000) / 1000
  return `${rounded} in`
}

function DimRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-[var(--line)] py-1.5 last:border-0">
      <dt className="text-sm text-[var(--muted)]">{label}</dt>
      <dd className="mono text-sm font-medium text-[var(--ink)] whitespace-nowrap">
        {value}
      </dd>
    </div>
  )
}

function CircularFlangeDrawing() {
  const cx = 160
  const cy = 145
  const odR = 112
  const bossR = 48

  return (
    <svg viewBox="0 0 320 300" className="h-auto w-full max-w-md" aria-hidden>
      <rect width="320" height="300" fill="#fafbfc" rx="8" />
      <text x="16" y="22" fontSize="11" fill="#5a6a7a" fontFamily="system-ui, sans-serif">
        Plan · adapter / mounting flange
      </text>
      <circle cx={cx} cy={cy} r={odR} fill="#fff" stroke="#1a2a3a" strokeWidth="2" />
      <circle
        cx={cx}
        cy={cy}
        r={bossR}
        fill="#f3f1ea"
        stroke="#1a2a3a"
        strokeWidth="1.5"
      />
      <circle cx={cx} cy={cy} r={26} fill="#1a2a3a" />
      <rect x={cx - 5} y={cy - 32} width={10} height={64} fill="#c4a35a" />
      {/* OD */}
      <line x1={cx - odR} y1={272} x2={cx + odR} y2={272} stroke="#1a2a3a" strokeWidth="1" />
      <line x1={cx - odR} y1={264} x2={cx - odR} y2={280} stroke="#1a2a3a" strokeWidth="1" />
      <line x1={cx + odR} y1={264} x2={cx + odR} y2={280} stroke="#1a2a3a" strokeWidth="1" />
      <text
        x={cx}
        y={292}
        textAnchor="middle"
        fontSize="11"
        fill="#1a2a3a"
        fontFamily="ui-monospace, monospace"
      >
        Flange OD (A)
      </text>
      <text
        x={16}
        y={cy}
        fontSize="10"
        fill="#8a7340"
        fontFamily="ui-monospace, monospace"
      >
        K
      </text>
    </svg>
  )
}

export function TopworksPanel({
  nps,
  pressureClass,
}: {
  nps: number
  pressureClass: number
}) {
  const byNps = topworks.byNpsClass as Record<string, Record<string, GroveRow>>
  const row = byNps[String(nps)]?.[String(pressureClass)] ?? null

  const items: { label: string; value: string }[] = []
  if (row) {
    items.push(
      { label: 'Drive', value: 'Keyed stem (stem key)' },
      {
        label: 'Mounting flange OD (A)',
        value: fmtIn(row.flangeOd ?? row.A),
      },
      { label: 'Adapter envelope (K)', value: fmtIn(row.K) },
      {
        label: 'Flange thickness (M)',
        value: fmtIn(row.flangeThk ?? row.M),
      },
      { label: 'Stem / adapter height (H)', value: fmtIn(row.H) },
      { label: 'Bolt circle (BCD)', value: '— (not in brochure)' },
      { label: 'Bolt hole Ø', value: '— (not in brochure)' },
      { label: 'Stem Ø / key width', value: '— (not in brochure)' },
      { label: 'Alignment boss Ø / depth', value: '— (not in brochure)' },
    )
  }

  return (
    <section className="mt-8 rounded-xl border border-[var(--line)] bg-white/90 p-5 shadow-[0_10px_30px_rgba(16,32,51,0.06)] sm:p-6">
      <div className="mb-1 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-lg font-semibold text-[var(--steel-deep)]">
          Topworks / mounting dimensions
        </h2>
        <p className="text-xs text-[var(--muted)]">Grove B5 brochure · inches</p>
      </div>
      <p className="mb-5 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">
        Adapter-plate dimensions A / K / M and stem height H for the selected
        NPS and ASME class. Full bolt pattern is not published in the brochure.
      </p>

      {row == null ? (
        <p className="rounded-lg border border-dashed border-[var(--line)] bg-[var(--panel)] px-4 py-6 text-sm text-[var(--muted)]">
          No adapter-plate row for this size / class (A / K / M not listed, or
          size upon request). Confirm with Cameron/SLB drawings.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <CircularFlangeDrawing />
          <dl>
            {items.map((it) => (
              <DimRow key={it.label} label={it.label} value={it.value} />
            ))}
          </dl>
        </div>
      )}

      <ul className="mt-5 list-disc space-y-1 pl-5 text-xs leading-relaxed text-[var(--muted)]">
        {topworks.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </section>
  )
}
