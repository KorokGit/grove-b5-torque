import data from '../data/torque-data.json'

export type TorqueInputs = {
  nps: number
  pressureClass: number
  pressurePsi: number
  customerSf: number
  minTempF: number
}

export type TorqueResult = {
  available: boolean
  lookupKey: string
  model: string | null
  constantFtlb: number | null
  pressureFactor: number | null
  maxDp: number | null
  mastFtlb: number | null
  cv: number | null
  kv: number | null
  documentSf: number
  appliedSf: number
  tempMultiplier: number
  pUsed: number | null
  expressionFtlb: number | null
  btoFtlb: number | null
  btoInlb: number | null
  btoNm: number | null
  runFtlb: number | null
  runInlb: number | null
  runNm: number | null
  etcFtlb: number | null
  etcInlb: number | null
  etcNm: number | null
  mastOk: boolean | null
  pressureOk: boolean | null
  pressureCapped: boolean
  expressionText: string
}

export const SIZES = data.sizes as number[]
export const PRESSURE_CLASSES = data.pressureClasses as number[]
export const DOCUMENT_SF = data.documentSf as number

type Coef = (typeof data.coefficients)[number]
const coefByKey = new Map(data.coefficients.map((c) => [c.key, c as Coef]))

const lowTempCurve = [...data.lowTempCurve].sort(
  (a, b) => a.tempF - b.tempF,
) as { tempF: number; multiplier: number }[]

/** Linear interpolate Figure 1 low-temperature multiplier (ES-90002). */
export function temperatureMultiplier(tempF: number): number {
  if (tempF >= 70) return 1
  if (tempF <= lowTempCurve[0].tempF) return lowTempCurve[0].multiplier

  for (let i = 1; i < lowTempCurve.length; i++) {
    const lo = lowTempCurve[i - 1]
    const hi = lowTempCurve[i]
    if (tempF <= hi.tempF) {
      const t = (tempF - lo.tempF) / (hi.tempF - lo.tempF)
      return lo.multiplier + t * (hi.multiplier - lo.multiplier)
    }
  }
  return 1
}

function toInlb(ftlb: number): number {
  return ftlb * 12
}

function toNm(ftlb: number): number {
  return ftlb * 1.3558179483
}

export function calculateTorque(inputs: TorqueInputs): TorqueResult {
  const { nps, pressureClass, pressurePsi, customerSf, minTempF } = inputs
  const lookupKey = `${nps}|${pressureClass}`
  const coef = coefByKey.get(lookupKey)
  const documentSf = DOCUMENT_SF
  const appliedSf = Math.max(customerSf || 0, documentSf)
  const tempMultiplier = temperatureMultiplier(minTempF)

  if (!coef) {
    return {
      available: false,
      lookupKey,
      model: null,
      constantFtlb: null,
      pressureFactor: null,
      maxDp: null,
      mastFtlb: null,
      cv: null,
      kv: null,
      documentSf,
      appliedSf,
      tempMultiplier,
      pUsed: null,
      expressionFtlb: null,
      btoFtlb: null,
      btoInlb: null,
      btoNm: null,
      runFtlb: null,
      runInlb: null,
      runNm: null,
      etcFtlb: null,
      etcInlb: null,
      etcNm: null,
      mastOk: null,
      pressureOk: null,
      pressureCapped: false,
      expressionText: 'N/A — size/class not in ES-90002',
    }
  }

  const maxDp = coef.maxDp
  const pUsed = Math.min(pressurePsi, maxDp)
  const pressureCapped = pressurePsi > maxDp
  const expressionFtlb = coef.constantFtlb + coef.pressureFactor * pUsed
  const btoFtlb = expressionFtlb * tempMultiplier * appliedSf
  const runFtlb = coef.constantFtlb * tempMultiplier * appliedSf
  const etcFtlb = data.reseatFactor * btoFtlb

  return {
    available: true,
    lookupKey,
    model: coef.model,
    constantFtlb: coef.constantFtlb,
    pressureFactor: coef.pressureFactor,
    maxDp,
    mastFtlb: coef.mastFtlb,
    cv: coef.cv,
    kv: coef.kv,
    documentSf,
    appliedSf,
    tempMultiplier,
    pUsed,
    expressionFtlb,
    btoFtlb,
    btoInlb: toInlb(btoFtlb),
    btoNm: toNm(btoFtlb),
    runFtlb,
    runInlb: toInlb(runFtlb),
    runNm: toNm(runFtlb),
    etcFtlb,
    etcInlb: toInlb(etcFtlb),
    etcNm: toNm(etcFtlb),
    mastOk: btoFtlb <= coef.mastFtlb,
    pressureOk: !pressureCapped,
    pressureCapped,
    expressionText: `T = ${fmt(coef.constantFtlb)} + ${fmt(coef.pressureFactor)} × DP`,
  }
}

export function fmt(n: number, digits = 2): string {
  return n.toLocaleString('en-US', {
    maximumFractionDigits: digits,
    minimumFractionDigits: Number.isInteger(n) ? 0 : Math.min(digits, 2),
  })
}

export function fmtInt(n: number): string {
  return Math.round(n).toLocaleString('en-US')
}
