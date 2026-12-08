import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { applications } from './data/applications'
import { stages, workTypes } from './types/application'
import type { Application, ApplicationStatus, WorkType } from './types/application'
import { readRows, toCsv, visibleRows } from './pipeline'
import './tracker.css'

const empty: Application[] = []
type Edit = { row: Application; isNew: boolean }
function localDate() {
  const d = new Date()
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
function blankRow(): Application {
  return {
    id: crypto.randomUUID(),
    company: '',
    position: '',
    location: '',
    workType: 'Remote',
    status: 'Applied',
    appliedDate: localDate(),
    notes: '',
  }
}
function prettyDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(date + 'T12:00:00'),
  )
}
function ApplicationEditor({
  edit,
  onClose,
  onChange,
}: {
  edit: Edit
  onClose: () => void
  onChange: (row: Application, action: 'add' | 'edit' | 'delete') => boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [row, setRow] = useState(edit.row)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  function submit(e: FormEvent) {
    e.preventDefault()
    if (removing) {
      if (!onChange(row, 'delete'))
        setError('Could not remove the record. Close and reopen it to see the latest changes.')
      return
    }
    const next = {
      ...row,
      company: row.company.trim(),
      position: row.position.trim(),
      location: row.location.trim(),
      notes: row.notes.trim(),
    }
    if (!next.company || !next.position) {
      setError('Enter a company and role.')
      return
    }
    if (!onChange(next, edit.isNew ? 'add' : 'edit'))
      setError(
        'Could not save this change. The record may have changed in another tab or browser storage may be full.',
      )
  }
  return (
    <dialog ref={dialog} className="record-editor" aria-labelledby="editor-title" onCancel={onClose}>
      <form onSubmit={submit}>
        <div className="editor-title">
          <h2 id="editor-title">
            {removing ? 'Delete this application?' : edit.isNew ? 'Add application' : 'Edit application'}
          </h2>
          <button type="button" className="plain" aria-label="Close editor" onClick={onClose}>
            ×
          </button>
        </div>
        {removing ? (
          <p>
            {row.company} · {row.position} will be removed from this browser.
          </p>
        ) : (
          <div className="editor-fields">
            <label>
              Company
              <input
                autoFocus
                required
                maxLength={90}
                value={row.company}
                onChange={(e) => setRow({ ...row, company: e.target.value })}
              />
            </label>
            <label>
              Role
              <input
                required
                maxLength={120}
                value={row.position}
                onChange={(e) => setRow({ ...row, position: e.target.value })}
              />
            </label>
            <label>
              Stage
              <select
                aria-label="Stage"
                value={row.status}
                onChange={(e) => setRow({ ...row, status: e.target.value as ApplicationStatus })}
              >
                {stages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Work model
              <select
                aria-label="Work model"
                value={row.workType}
                onChange={(e) => setRow({ ...row, workType: e.target.value as WorkType })}
              >
                {workTypes.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Location
              <input
                maxLength={100}
                value={row.location}
                onChange={(e) => setRow({ ...row, location: e.target.value })}
              />
            </label>
            <label>
              Date added
              <input
                required
                type="date"
                min="1900-01-01"
                max="9999-12-31"
                value={row.appliedDate}
                onChange={(e) => setRow({ ...row, appliedDate: e.target.value })}
              />
            </label>
            <label className="wide">
              Next step
              <textarea
                rows={2}
                maxLength={400}
                value={row.notes}
                onChange={(e) => setRow({ ...row, notes: e.target.value })}
              />
            </label>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="editor-actions">
          {!edit.isNew && !removing && (
            <button type="button" className="danger-link" onClick={() => setRemoving(true)}>
              Delete…
            </button>
          )}
          <button type="button" className="secondary" onClick={removing ? () => setRemoving(false) : onClose}>
            Cancel
          </button>
          <button className="primary" type="submit">
            {removing ? 'Delete application' : 'Save application'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

export default function Tracker({
  accountKey,
  accountName,
  actions,
}: {
  accountKey?: string
  accountName?: string
  actions?: ReactNode
}) {
  const example = !accountKey
  const storageKey = example ? 'applytrack.demo.v1' : 'applytrack.records.v1.' + accountKey!.toLowerCase()
  const initial = example ? applications : empty
  function load() {
    try {
      return { rows: readRows(localStorage.getItem(storageKey), initial), error: '' }
    } catch {
      return {
        rows: initial,
        error:
          'Browser storage is unavailable or unreadable. You can explore and export the visible records. Saved data is preserved.',
      }
    }
  }
  const [snapshot, setSnapshot] = useState(load)
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState<ApplicationStatus | 'All'>('All')
  const [edit, setEdit] = useState<Edit | null>(null)
  const [notice, setNotice] = useState('')
  const addButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    function sync(e: StorageEvent) {
      if (e.key !== storageKey && e.key !== null) return
      try {
        setSnapshot({ rows: readRows(localStorage.getItem(storageKey), initial), error: '' })
      } catch {
        setSnapshot((previous) => ({ ...previous, error: 'The saved workspace could not be read.' }))
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [storageKey, initial])
  function change(row: Application, action: 'add' | 'edit' | 'delete') {
    try {
      const fresh = readRows(localStorage.getItem(storageKey), initial)
      const stored = fresh.find((r) => r.id === row.id)
      if (action === 'add' ? !!stored : !stored || JSON.stringify(stored) !== JSON.stringify(edit?.row))
        return false
      const rows =
        action === 'add'
          ? [row, ...fresh]
          : action === 'delete'
            ? fresh.filter((r) => r.id !== row.id)
            : fresh.map((r) => (r.id === row.id ? row : r))
      localStorage.setItem(storageKey, JSON.stringify(rows))
      setSnapshot({ rows, error: '' })
      setEdit(null)
      setNotice(row.company + (action === 'delete' ? ' removed.' : ' saved.'))
      if (action === 'delete') addButton.current?.focus()
      return true
    } catch {
      return false
    }
  }
  const rows = snapshot.rows
  const shown = visibleRows(rows, query, stage)
  function exportCsv() {
    const url = URL.createObjectURL(new Blob(['\uFEFF' + toCsv(shown)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'applytrack-applications.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Exported ' + shown.length + ' records.')
  }
  const counts = [
    ['Applications', rows.length],
    ['In progress', rows.filter((r) => r.status === 'Applied' || r.status === 'Interview').length],
    ['Interviews', rows.filter((r) => r.status === 'Interview').length],
    ['Offers', rows.filter((r) => r.status === 'Offer').length],
  ]
  return (
    <main className="tracker">
      <header className="trackbar">
        <strong>
          <span className="track-mark" aria-hidden="true">
            ↗︎
          </span>
          ApplyTrack
        </strong>
        <div>{actions || <a href="?workspace=personal">Personal workspace</a>}</div>
      </header>
      <div className="track-main">
        <p className="context">{example ? 'Sample workspace' : accountName}</p>
        <div className="track-heading">
          <div>
            <h1>Application pipeline</h1>
            <p>
              {example
                ? 'Try the tracker with fictional applications. Changes stay in this browser.'
                : 'Track your applications and next steps in this browser.'}
            </p>
          </div>
          <button
            ref={addButton}
            className="primary"
            onClick={() => setEdit({ isNew: true, row: blankRow() })}
          >
            + Add application
          </button>
        </div>
        <dl className="track-counts">
          {counts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="track-toolbar">
          <label className="search-label">
            Search
            <input
              type="search"
              placeholder="Company, role or location"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label>
            Stage
            <select
              aria-label="Filter by stage"
              value={stage}
              onChange={(e) => setStage(e.target.value as typeof stage)}
            >
              <option value="All">All stages</option>
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <button className="secondary export" onClick={exportCsv}>
            Export CSV
          </button>
        </div>
        {snapshot.error && <p role="alert">{snapshot.error}</p>}
        <div className="track-list" aria-label="Applications">
          <div className="table-head" aria-hidden="true">
            <span>Company / role</span>
            <span>Stage</span>
            <span>Next step</span>
            <span>Date added</span>
          </div>
          {shown.map((row) => (
            <article className="track-row" key={row.id}>
              <div className="company">
                <span className="initial" aria-hidden="true">
                  {row.company[0]}
                </span>
                <div>
                  <h2>
                    <button onClick={() => setEdit({ isNew: false, row })} aria-label={'Edit ' + row.company}>
                      {row.company}
                    </button>
                  </h2>
                  <p>{row.position}</p>
                </div>
              </div>
              <span className={'stage stage-' + row.status.toLowerCase()}>{row.status}</span>
              <p className="next-step">{row.notes || '—'}</p>
              <time dateTime={row.appliedDate}>{prettyDate(row.appliedDate)}</time>
            </article>
          ))}
          {!shown.length && (
            <div className="no-records">
              <h2>{rows.length ? 'No matching applications' : 'Your pipeline is empty'}</h2>
              {rows.length ? (
                <button
                  className="secondary"
                  onClick={() => {
                    setQuery('')
                    setStage('All')
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <button className="secondary" onClick={() => setEdit({ isNew: true, row: blankRow() })}>
                  Add your first application
                </button>
              )}
            </div>
          )}
        </div>
        <footer className="track-foot">
          <span aria-live="polite">
            {shown.length} of {rows.length} applications
          </span>
          <a href="https://github.com/denizayaas/Apply-Track">View source ↗︎</a>
        </footer>
        <span className="visually-hidden" role="status">
          {notice}
        </span>
      </div>
      {edit && <ApplicationEditor edit={edit} onClose={() => setEdit(null)} onChange={change} />}
    </main>
  )
}
