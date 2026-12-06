import { useMemo, useState } from 'react'
import korokLogo from './assets/korok-logo.png'
import { TopworksPanel } from './components/TopworksPanel'
import {
  DOCUMENT_SF,
  PRESSURE_CLASSES,
  SIZES,
  calculateTorque,
  fmt,
  fmtInt,
} from './lib/torque'

const fieldClass =
  'w-full rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-2.5 text-[15px] outline-none transition focus:border-[var(--steel)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--steel)_25%,transparent)]'

function StatusPill({
  ok,
  okText,
  failText,
  warnText,
  warn,
}: {
  ok: boolean | null
  okText: string
  failText: string
  warn?: boolean
  warnText?: string
}) {
  if (ok == null) return <span className="text-[var(--muted)]">—</span>
  if (warn) {
    return (
      <span className="inline-flex rounded-full bg-[#fff1d6] px-2.5 py-1 text-sm font-semibold text-[var(--warn)]">
        {warnText}
      </span>
    )
  }
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-sm font-semibold ${
        ok
          ? 'bg-[#e5f6ec] text-[var(--ok)]'
          : 'bg-[#fde8eb] text-[var(--fail)]'
      }`}
    >
      {ok ? okText : failText}
    </span>
  )
}

export default function App() {
  const [nps, setNps] = useState(20)
  const [pressureClass, setPressureClass] = useState(150)
  const [pressurePsi, setPressurePsi] = useState(200)
  const [customerSf, setCustomerSf] = useState(DOCUMENT_SF)
  const [minTempF, setMinTempF] = useState(70)

  const result = useMemo(
    () =>
      calculateTorque({
        nps,
        pressureClass,
        pressurePsi,
        customerSf,
        minTempF,
      }),
    [nps, pressureClass, pressurePsi, customerSf, minTempF],
  )

  const trimLabel =
    result.model == null
      ? 'B4D / B5 soft seat (ES-90002)'
      : result.model === 'B4D'
        ? 'B4D soft seat (W-SB4D-D0101)'
        : 'B5 soft seat (W-SB5-D0101)'

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 flex items-start justify-between gap-4 sm:gap-8">
        <div className="min-w-0">
          <p className="mb-2 text-sm font-semibold tracking-[0.14em] text-[var(--gold)] uppercase">
            Grove B4D / B5
          </p>
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-[var(--page-ink)] sm:text-4xl">
            Trunnion valve torque calculator
          </h1>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[var(--page-muted)]">
            Actuator sizing torque from Cooper Cameron ES-90002 Rev01 for soft
            seated B4D / B5 with standard drivetrains. Formula:{' '}
            <span className="mono font-semibold text-[var(--page-ink)]">
              T = C + PF × DP
            </span>{' '}
            (ft-lb)
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-center pt-0.5">
          <img
            src={korokLogo}
            alt="Korok Actuators"
            className="h-16 w-16 object-contain sm:h-[4.75rem] sm:w-[4.75rem]"
          />
          <span className="brand-wordmark mt-2 text-[11px] sm:text-xs">
            KOROK
          </span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <section className="rounded-xl border border-[var(--line)] bg-white/90 p-5 shadow-[0_10px_30px_rgba(16,32,51,0.06)] backdrop-blur sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-[var(--steel-deep)]">
            Inputs
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Pipe size (NPS, in)
              </span>
              <select
                className={fieldClass}
                value={nps}
                onChange={(e) => setNps(Number(e.target.value))}
              >
                {SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Pressure class
              </span>
              <select
                className={fieldClass}
                value={pressureClass}
                onChange={(e) => setPressureClass(Number(e.target.value))}
              >
                {PRESSURE_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    ASME {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-medium">
                Differential pressure DP (psi)
              </span>
              <input
                className={fieldClass}
                type="number"
                min={0}
                step={1}
                value={pressurePsi}
                onChange={(e) => setPressurePsi(Number(e.target.value))}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-medium">Trim</span>
              <input
                className={`${fieldClass} bg-[#f3f6f9]`}
                value={trimLabel}
                readOnly
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Customer safety factor
              </span>
              <input
                className={fieldClass}
                type="number"
                min={1}
                step={0.01}
                value={customerSf}
                onChange={(e) => setCustomerSf(Number(e.target.value))}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Operating temperature (°F)
              </span>
              <input
                className={fieldClass}
                type="number"
                step={1}
                value={minTempF}
                onChange={(e) => setMinTempF(Number(e.target.value))}
              />
            </label>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
            Document power-sizing SF is 1.33 minimum. The larger of that and your
            customer SF is applied. Below 70 °F, Figure 1 low-temperature
            multiplier is applied before the SF.
          </p>
        </section>

        <section className="rounded-xl border border-[var(--line)] bg-white/90 p-5 shadow-[0_10px_30px_rgba(16,32,51,0.06)] backdrop-blur sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[var(--steel-deep)]">
              Results
            </h2>
            <StatusPill
              ok={result.available}
              okText="Data available"
              failText="Size/class not in chart"
            />
          </div>

          <div className="mb-5 grid gap-3">
            <p className="text-sm font-semibold tracking-wide text-[var(--steel-deep)] uppercase">
              Main torque requirements (with SF)
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <TorqueHighlight
                code="BTO"
                title="Break to open"
                detail="C + PF×DP, then TM × SF"
                ftlb={result.btoFtlb}
                accent="steel"
              />
              <TorqueHighlight
                code="RUN"
                title="Running"
                detail="Constant C, then TM × SF"
                ftlb={result.runFtlb}
                accent="slate"
              />
              <TorqueHighlight
                code="ETC"
                title="End to close"
                detail="0.8 × BTO (factored)"
                ftlb={result.etcFtlb}
                accent="accent"
              />
            </div>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2">
            <ResultRow
              label="Torque expression"
              value={result.expressionText}
              wide
            />
            <ResultRow label="Valve model" value={result.model ?? '—'} />
            <ResultRow label="Lookup key" value={result.lookupKey} />
            <ResultRow
              label="Constant C"
              value={
                result.constantFtlb == null
                  ? '—'
                  : `${fmt(result.constantFtlb)} ft-lb`
              }
            />
            <ResultRow
              label="Pressure factor PF"
              value={
                result.pressureFactor == null
                  ? '—'
                  : `${fmt(result.pressureFactor, 4)} ft-lb/psi`
              }
            />
            <ResultRow
              label="DP used"
              value={
                result.pUsed == null
                  ? '—'
                  : `${fmtInt(result.pUsed)} psi${result.pressureCapped ? ' (capped at Max DP)' : ''}`
              }
            />
            <ResultRow
              label="Expression at DP"
              value={
                result.expressionFtlb == null
                  ? '—'
                  : `${fmt(result.expressionFtlb, 1)} ft-lb`
              }
            />
            <ResultRow
              label="Temp multiplier TM"
              value={fmt(result.tempMultiplier, 3)}
            />
            <ResultRow
              label="Applied safety factor"
              value={`${fmt(result.appliedSf, 2)} (doc ${fmt(result.documentSf, 2)})`}
            />
            <ResultRow
              label="MAST"
              value={
                result.mastFtlb == null
                  ? '—'
                  : `${fmtInt(result.mastFtlb)} ft-lb`
              }
            />
            <ResultRow
              label="Max DP / Cv"
              value={
                result.maxDp == null || result.cv == null
                  ? '—'
                  : `${fmtInt(result.maxDp)} psi · Cv ${fmtInt(result.cv)}`
              }
            />
          </dl>

          <div className="mt-5 flex flex-wrap gap-3">
            <div className="rounded-lg border border-[var(--line)] px-3 py-2">
              <p className="text-xs font-medium tracking-wide text-[var(--muted)] uppercase">
                Pressure check
              </p>
              <div className="mt-1">
                <StatusPill
                  ok={result.pressureOk}
                  okText="DP ≤ Max DP"
                  failText="DP exceeds Max DP"
                  warn={result.pressureCapped}
                  warnText="DP capped at Max DP"
                />
              </div>
            </div>
            <div className="rounded-lg border border-[var(--line)] px-3 py-2">
              <p className="text-xs font-medium tracking-wide text-[var(--muted)] uppercase">
                MAST check
              </p>
              <div className="mt-1">
                <StatusPill
                  ok={result.mastOk}
                  okText="BTO ≤ MAST"
                  failText="BTO exceeds MAST"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      <footer className="mt-8 rounded-xl border border-[var(--line)] bg-white/70 p-5 text-sm leading-relaxed text-[var(--muted)]">
        <p className="font-semibold text-[var(--ink)]">ES-90002 Rev01 notes</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            Soft-seated Grove B4D (typically ≤4″) and B5 (≥6″) with standard
            drivetrains; ambient tables are the base case.
          </li>
          <li>
            Break torque: T = C + PF × DP. Apply Figure 1 temperature multiplier
            below 70 °F, then power SF ≥ 1.33.
          </li>
          <li>
            Running torque equals Constant C, then the same TM and SF. Reseating
            / ETC is 0.8 × factored break torque.
          </li>
          <li>
            Confirm special trims, damaged valves, and project service factors
            with Cameron/SLB before release.
          </li>
        </ul>
      </footer>

      <TopworksPanel nps={nps} pressureClass={pressureClass} />
    </div>
  )
}

function ResultRow({
  label,
  value,
  wide,
}: {
  label: string
  value: string
  wide?: boolean
}) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="text-xs font-medium tracking-wide text-[var(--muted)] uppercase">
        {label}
      </dt>
      <dd className="mono mt-1 text-[15px] font-medium text-[var(--ink)] break-words">
        {value}
      </dd>
    </div>
  )
}

function TorqueHighlight({
  code,
  title,
  detail,
  ftlb,
  accent,
}: {
  code: 'BTO' | 'RUN' | 'ETC'
  title: string
  detail: string
  ftlb: number | null
  accent: 'steel' | 'slate' | 'accent'
}) {
  const styles =
    accent === 'steel'
      ? {
          wrap: 'border-[var(--steel)]/35 bg-[color-mix(in_srgb,var(--steel)_8%,white)]',
          code: 'bg-[var(--steel)] text-white',
        }
      : accent === 'accent'
        ? {
            wrap: 'border-[var(--accent)]/40 bg-[color-mix(in_srgb,var(--accent)_9%,white)]',
            code: 'bg-[var(--accent)] text-white',
          }
        : {
            wrap: 'border-[var(--line)] bg-[var(--panel)]',
            code: 'bg-[var(--steel-deep)] text-white',
          }

  return (
    <div
      className={`rounded-xl border-2 p-4 shadow-[0_8px_20px_rgba(16,32,51,0.05)] ${styles.wrap}`}
    >
      <div className="mb-2 flex items-center gap-2">
        <span
          className={`mono rounded-md px-2 py-0.5 text-sm font-bold tracking-wide ${styles.code}`}
        >
          {code}
        </span>
        <span className="text-sm font-semibold text-[var(--ink)]">{title}</span>
      </div>
      <p className="mono text-2xl font-semibold tracking-tight text-[var(--steel-deep)]">
        {ftlb == null ? '—' : `${fmt(ftlb, 1)} ft-lb`}
      </p>
      <p className="mono mt-1 text-sm text-[var(--muted)]">
        {ftlb == null
          ? ''
          : `${fmtInt(ftlb * 12)} in-lb · ${fmt(ftlb * 1.3558179483, 1)} N·m`}
      </p>
      <p className="mt-2 text-xs leading-snug text-[var(--muted)]">{detail}</p>
    </div>
  )
}
