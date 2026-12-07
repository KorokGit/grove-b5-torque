import topworks from '../data/topworks.json'

type GroveRow = {
  A: number
  B: number
  C: number
  D: number
  E: number
  F: number
  G: number
  H: number | null
  I: number | null
  L: number | null
  M: number
  O: number | null
  holes: number
  R: number | null
  S: number | null
  keyCount?: number
  flangeOd?: number | null
  bcd?: number | null
  boltHoleOd?: number
  flangeThk?: number
  stemOd?: number
  keyWidth?: number
  stemPlusKey?: number
  stemHeight?: number
  neckOd?: number
  pinOd?: number | null
}

function mmToIn(n: number | null | undefined): number | null {
  if (n == null || Number.isNaN(n)) return null
  return Math.round((n / 25.4) * 1000) / 1000
}

function fmtBoth(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—'
  const inches = mmToIn(n)
  const mm = Math.round(n * 10) / 10
  return `${inches} in · ${mm} mm`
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

function MountingDrawing({ holes }: { holes: number }) {
  const cx = 160
  const cy = 145
  const odR = 112
  const bcdR = 88
  const stemR = 28
  const holeR = 7
  const n = holes >= 8 ? 8 : 4
  // WM-11: 4-hole at 45° from vertical; 8-hole denser. Pins at 12/6.
  const start = n === 4 ? Math.PI / 4 : Math.PI / 8
  const angles = Array.from({ length: n }, (_, i) => start + (i * 2 * Math.PI) / n)

  return (
    <svg viewBox="0 0 320 300" className="h-auto w-full max-w-md" aria-hidden>
      <rect width="320" height="300" fill="#fafbfc" rx="8" />
      <text x="16" y="22" fontSize="11" fill="#5a6a7a" fontFamily="system-ui, sans-serif">
        Plan · WM-11 top mounting
      </text>
      <circle cx={cx} cy={cy} r={odR} fill="#fff" stroke="#1a2a3a" strokeWidth="2" />
      <circle
        cx={cx}
        cy={cy}
        r={bcdR}
        fill="none"
        stroke="#c4a35a"
        strokeWidth="1.25"
        strokeDasharray="4 3"
      />
      {angles.map((a, i) => (
        <circle
          key={i}
          cx={cx + bcdR * Math.cos(a)}
          cy={cy + bcdR * Math.sin(a)}
          r={holeR}
          fill="#fff"
          stroke="#1a2a3a"
          strokeWidth="1.25"
        />
      ))}
      {/* Alignment pins at 12 / 6 */}
      <circle cx={cx} cy={cy - bcdR} r={5} fill="#c4a35a" stroke="#1a2a3a" strokeWidth="1" />
      <circle cx={cx} cy={cy + bcdR} r={5} fill="#c4a35a" stroke="#1a2a3a" strokeWidth="1" />
      {/* Stem + single key */}
      <circle cx={cx} cy={cy} r={stemR} fill="#1a2a3a" />
      <rect
        x={cx + stemR - 2}
        y={cy - 7}
        width={18}
        height={14}
        fill="#c4a35a"
        stroke="#1a2a3a"
        strokeWidth="1"
      />
      <line
        x1={cx - odR}
        y1={272}
        x2={cx + odR}
        y2={272}
        stroke="#1a2a3a"
        strokeWidth="1"
      />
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
        Flange OD (ØL)
      </text>
      <text
        x={cx + bcdR + 6}
        y={cy - 36}
        fontSize="10"
        fill="#8a7340"
        fontFamily="ui-monospace, monospace"
      >
        BCD ØR
      </text>
      <text
        x={cx + stemR + 22}
        y={cy + 4}
        fontSize="10"
        fill="#8a7340"
        fontFamily="ui-monospace, monospace"
      >
        1 key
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
      { label: 'Drive', value: 'Keyed stem (1 parallel key)' },
      {
        label: 'Number of keys',
        value: String(row.keyCount ?? topworks.keyCount ?? 1),
      },
      { label: 'Stem Ø (A)', value: fmtBoth(row.stemOd ?? row.A) },
      { label: 'Key width (B)', value: fmtBoth(row.keyWidth ?? row.B) },
      {
        label: 'Stem + key (C)',
        value: fmtBoth(row.stemPlusKey ?? row.C),
      },
      {
        label: 'Stem height above flange (D)',
        value: fmtBoth(row.stemHeight ?? row.D),
      },
      {
        label: 'Mounting flange OD (L)',
        value: fmtBoth(row.flangeOd ?? row.L),
      },
      {
        label: 'Flange thickness (G)',
        value: fmtBoth(row.flangeThk ?? row.G),
      },
      { label: 'Bolt circle BCD (R)', value: fmtBoth(row.bcd ?? row.R) },
      {
        label: 'Bolt holes',
        value: `${row.holes} × Ø ${fmtBoth(row.boltHoleOd ?? row.M)}`,
      },
      {
        label: 'Alignment pins (2× ØS)',
        value: fmtBoth(row.pinOd ?? row.S),
      },
      { label: 'Neck OD (E)', value: fmtBoth(row.neckOd ?? row.E) },
      { label: 'Adapter height (F)', value: fmtBoth(row.F) },
      { label: 'Overall height (O)', value: fmtBoth(row.O) },
    )
    if (row.H != null) items.push({ label: 'Pattern offset (H)', value: fmtBoth(row.H) })
    if (row.I != null) items.push({ label: 'Feature ØI', value: fmtBoth(row.I) })
  }

  return (
    <section className="mt-8 rounded-xl border border-[var(--line)] bg-white/90 p-5 shadow-[0_10px_30px_rgba(16,32,51,0.06)] sm:p-6">
      <div className="mb-1 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-lg font-semibold text-[var(--steel-deep)]">
          Topworks / mounting dimensions
        </h2>
        <p className="text-xs text-[var(--muted)]">WM-11 Rev 20 · mm / in</p>
      </div>
      <p className="mb-5 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">
        Grove B4B / B5 top mounting for the selected NPS and ASME class —
        stem, single key, flange OD, BCD, and bolt pattern from WM-11.
      </p>

      {row == null ? (
        <p className="rounded-lg border border-dashed border-[var(--line)] bg-[var(--panel)] px-4 py-6 text-sm text-[var(--muted)]">
          No WM-11 top-mounting row for this size / class. Confirm with
          Cameron/SLB drawings.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <MountingDrawing holes={row.holes} />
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
