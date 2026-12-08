import { stages, workTypes } from './types/application.ts'
import type { Application, ApplicationStatus } from './types/application.ts'

function validDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T12:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function isApplication(value: unknown): value is Application {
  if (typeof value !== 'object' || !value) return false
  const row = value as Record<string, unknown>
  return (
    ['id', 'company', 'position', 'location', 'notes'].every((k) => typeof row[k] === 'string') &&
    ['id', 'company', 'position'].every((k) => (row[k] as string).trim().length > 0) &&
    validDate(row.appliedDate) &&
    stages.some((s) => s === row.status) &&
    workTypes.some((t) => t === row.workType)
  )
}

export function readRows(raw: string | null, initial: Application[]): Application[] {
  if (raw === null) return initial
  const rows: unknown = JSON.parse(raw)
  if (!Array.isArray(rows) || !rows.every(isApplication)) throw new Error('Invalid saved workspace')
  if (new Set(rows.map((r) => r.id)).size !== rows.length) throw new Error('Duplicate records')
  return rows
}

function fold(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('ı', 'i')
}

export function visibleRows(rows: Application[], query: string, stage: ApplicationStatus | 'All') {
  const needle = fold(query.trim())
  return rows
    .filter(
      (row) =>
        (stage === 'All' || stage === row.status) &&
        fold([row.company, row.position, row.location].join(' ')).includes(needle),
    )
    .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate) || a.company.localeCompare(b.company))
}

export function toCsv(rows: Application[]) {
  const escape = (value: string) => {
    const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value
    return '"' + safe.replaceAll('"', '""') + '"'
  }
  const header = ['Company', 'Position', 'Stage', 'Work model', 'Location', 'Date added', 'Next step']
  const values = rows.map((r) => [
    r.company,
    r.position,
    r.status,
    r.workType,
    r.location,
    r.appliedDate,
    r.notes,
  ])
  return [header, ...values].map((cells) => cells.map(escape).join(',')).join('\r\n') + '\r\n'
}
