import { useState, type FormEvent, type ReactNode } from 'react'
import { Icon } from './icons'
import { mockResources } from './resources'
import { dayKey, formatDay, mockPercent, recentMocks, type Mock, type Study } from './study'
import { Dialog, Empty, ExternalLink, Surface } from './ui'

const scoreFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
const percentFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 })
export const displayPercent = (value: number) => percentFormat.format(value) + '%'

export function MockSummary({ mocks }: { mocks: Mock[] }) {
  const values = mocks.map(mockPercent)
  const count = values.length
  const latest = values[0]
  const metrics = [
    { name: 'Attempts', value: String(count) },
    { name: 'Latest score', value: count ? displayPercent(latest) : '—' },
    { name: 'Average score', value: count ? displayPercent(values.reduce((sum, score) => sum + score, 0) / count) : '—' },
    { name: 'Best score', value: count ? displayPercent(Math.max(...values)) : '—' },
  ]
  return <dl className="mock-summary">
    {metrics.map(metric => <div key={metric.name}><dt>{metric.name}</dt><dd>{metric.value}</dd></div>)}
  </dl>
}

export function MockTable({ mocks, onEdit, onReview }: { mocks: Mock[]; onEdit?: (mock: Mock) => void; onReview?: (mock: Mock) => void }) {
  return <div className="table-scroll" tabIndex={0} role="region" aria-label="Mock scores">
    <table className="data-table compact-table mock-table">
      <thead><tr><th scope="col">Mock test</th><th scope="col">Date</th><th scope="col">Marks</th>
        <th scope="col">Score</th>{onEdit && <th scope="col"><span className="sr-only">Actions</span></th>}</tr></thead>
      <tbody>{mocks.map(mock => <tr key={mock.id}>
        <th scope="row">{mock.title}</th><td><time dateTime={mock.date}>{formatDay(mock.date, true)}</time></td>
        <td className="number-cell">{scoreFormat.format(mock.score)} / {scoreFormat.format(mock.max)}</td>
        <td className="number-cell"><strong>{displayPercent(mockPercent(mock))}</strong></td>
        {onEdit && <td>{mock.result && onReview
          ? <button className="button quiet" type="button" onClick={() => onReview(mock)}>Review</button>
          : <button className="button quiet" type="button" aria-label={'Edit ' + mock.title}
              onClick={() => onEdit(mock)}><Icon name="edit" size={15} /><span>Edit</span></button>}</td>}
      </tr>)}</tbody>
    </table>
  </div>
}

export function MockView({ study, onAdd, onEdit, onReview, practice }: {
  study: Study; onAdd: () => void; onEdit: (mock: Mock) => void; onReview: (mock: Mock) => void; practice: ReactNode
}) {
  const mocks = recentMocks(study)
  return <>
    <div className="view-heading"><div><h1>Mock tests</h1><p>Log marks from full-length mocks, previous papers or subject tests.</p></div>
      <button type="button" className="button primary" onClick={onAdd}><Icon name="plus" size={17} /> Log mock score</button>
    </div>
    {practice}
    <Surface title="Performance overview" subtitle="Scores are shown as a percentage of the maximum marks."><MockSummary mocks={mocks} /></Surface>
    <Surface title="Mock score history" subtitle={mocks.length + (mocks.length === 1 ? ' attempt' : ' attempts')}>
      {mocks.length ? <MockTable mocks={mocks} onEdit={onEdit} onReview={onReview} />
        : <Empty icon="chart" title="No mock scores yet" description="Log a score to start comparing your attempts.">
          <button type="button" className="button secondary" onClick={onAdd}>Log first score</button>
        </Empty>}
    </Surface>
    <Surface title="Free mock tests">
      <div className="resource-list">{mockResources.map(link => <ExternalLink key={link.url} icon="clipboard" link={link} />)}</div>
    </Surface>
  </>
}

export function MockEditor({ initial, today, onClose, onSave }: {
  initial?: Mock; today: string; onClose: () => void; onSave: (mock: Mock) => Promise<boolean>
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = String(form.get('title') ?? '').trim()
    const date = String(form.get('date') ?? '')
    const score = String(form.get('score') ?? '')
    const max = String(form.get('max') ?? '')
    const earned = Number(score)
    const available = Number(max)
    if (!title || !date || date > dayKey() || !score.trim() || !max.trim() || !Number.isFinite(earned) ||
      !Number.isFinite(available) || available <= 0 || earned > available || earned < -available) {
      setError('Enter a name, a date no later than today, and marks within the test’s maximum.')
      return
    }
    setBusy(true)
    const entry: Mock = { id: initial?.id ?? crypto.randomUUID(), title, date, score: earned, max: available }
    if (await onSave(entry)) onClose()
    else { setError('The mock score could not be saved in this browser.'); setBusy(false) }
  }

  return <Dialog title={initial ? 'Edit mock score' : 'Log mock score'} onClose={onClose}>
    <form className="editor" onSubmit={submit}>
      <label className="field">Test name<input name="title" required maxLength={100} placeholder="e.g. GATE CS 2024 Set 1" defaultValue={initial?.title ?? ''} /></label>
      <label className="field">Test date<input type="date" name="date" required max={today} defaultValue={initial?.date ?? today} /></label>
      <div className="field-row">
        <label className="field">Marks earned<input type="number" name="score" required step="any" inputMode="decimal" defaultValue={initial?.score ?? ''} /></label>
        <label className="field">Maximum marks<input type="number" name="max" required min="0.01" step="any" inputMode="decimal" defaultValue={initial?.max ?? 100} /></label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-footer">
        <button className="button secondary push-right" type="button" onClick={onClose}>Cancel</button>
        <button className="button primary" type="submit" disabled={busy}>Save score</button>
      </div>
    </form>
  </Dialog>
}
