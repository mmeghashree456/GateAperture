import { useRef, useState, type FormEvent } from 'react'
import { Icon } from './icons'
import { topics, type Topic } from './syllabus'
import { dayKey, formatDay, revisionQueue, revisionTiming, shiftedDay, type RevisionTask, type RevisionTiming, type Study } from './study'
import { DateLabel, Dialog, Empty, Select, SubjectCode, Surface } from './ui'

export function RevisionSchedule({ topic, task, today, onClose, onSave, onRemove }: {
  topic: Topic; task?: RevisionTask; today: string; onClose: () => void;
  onSave: (date: string) => Promise<boolean>; onRemove: () => Promise<boolean>
}) {
  const dateField = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  async function finish(action: () => Promise<boolean>) {
    setBusy(true)
    if (await action()) onClose()
    else { setBusy(false); setFailed(true) }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const selected = new FormData(event.currentTarget).get('date')
    if (typeof selected === 'string' && selected) void finish(() => onSave(selected))
  }
  return <Dialog title={task ? 'Edit revision' : 'Plan revision'} subtitle={topic.title} onClose={onClose}>
    <form className="editor" onSubmit={submit}>
      <label className="field">Revision date<input ref={dateField} type="date" name="date" required defaultValue={task?.date ?? shiftedDay(today, 1)} /></label>
      <div className="quick-dates" aria-label="Suggested revision dates">
        {[['Today', 0], ['Tomorrow', 1], ['In 7 days', 7]].map(([label, offset]) => <button key={label} type="button"
          className="button secondary" onClick={() => { if (dateField.current) dateField.current.value = shiftedDay(today, Number(offset)) }}>{label}</button>)}
      </div>
      {failed && <p className="form-error" role="alert">The revision task could not be saved in this browser.</p>}
      <div className="dialog-footer">
        {task && <button className="button danger" type="button" disabled={busy} onClick={() => void finish(onRemove)}>Remove task</button>}
        <button className="button secondary push-right" type="button" onClick={onClose}>Cancel</button>
        <button className="button primary" type="submit" disabled={busy}>Save revision</button>
      </div>
    </form>
  </Dialog>
}

export type QueuedRevision = ReturnType<typeof revisionQueue>[number]
export function RevisionTable({ tasks, today, onComplete, onEdit, onTopic }: {
  tasks: QueuedRevision[]; today: string; onComplete: (topic: Topic) => void; onEdit: (topic: Topic) => void;
  onTopic: (topic: Topic) => void
}) {
  return <div className="table-scroll" tabIndex={0} role="region" aria-label="Scheduled revisions">
    <table className="data-table revision-table">
      <thead><tr><th scope="col" className="check-cell">Done</th><th scope="col">Topic</th><th scope="col">Due</th><th scope="col">Date</th><th scope="col"><span className="sr-only">Edit</span></th></tr></thead>
      <tbody>{tasks.map(({ topic, date }) => <tr key={topic.id}>
        <td className="check-cell"><input className="completion-check" type="checkbox" checked={false} onChange={() => onComplete(topic)}
          aria-label={'Complete revision for ' + topic.title} /></td>
        <th scope="row"><button className="topic-title" type="button" onClick={() => onTopic(topic)}>{topic.title}</button>
          <span className="topic-detail">{topic.subject.shortName}</span></th>
        <td><span className={'timing timing-' + revisionTiming(date, today)}><DateLabel date={date} today={today} /></span></td>
        <td className="revision-date">{date ? <time dateTime={date}>{formatDay(date, true)}</time> : '—'}</td>
        <td><button className="button quiet" type="button" onClick={() => onEdit(topic)} aria-label={'Edit revision for ' + topic.title}>
          <Icon name="edit" size={15} /><span>Edit</span></button></td>
      </tr>)}</tbody>
    </table>
  </div>
}

export function RevisionView({ study, today, onComplete, onEdit, onTopic, openSheet }: {
  study: Study; today: string; onComplete: (topic: Topic) => void; onEdit: (topic: Topic) => void;
  onTopic: (topic: Topic) => void; openSheet: () => void
}) {
  const [filter, setFilter] = useState('all')
  const queue = revisionQueue(study)
  const selected = queue.filter(task => {
    const timing = revisionTiming(task.date, today)
    return filter === 'all' || filter === timing || (filter === 'due' && (timing === 'overdue' || timing === 'today'))
  })
  const due = queue.filter(task => task.date && task.date <= today).length

  return <>
    <div className="view-heading"><div><h1>Revision planner</h1><p>Schedule follow-up sessions and keep a record of each revision.</p></div>
      <button className="button primary" type="button" onClick={openSheet}><Icon name="book" size={16} /> Open prep sheet</button>
    </div>
    <Surface title="Revision schedule" subtitle={queue.length + ' open · ' + due + ' due now'}
      action={<Select label="Filter revision schedule" value={filter} onChange={setFilter}>
        <option value="all">All tasks</option><option value="due">Due now</option>
        <option value="upcoming">Upcoming</option><option value="unscheduled">Needs a date</option>
      </Select>}>
      {selected.length ? <RevisionTable tasks={selected} today={today} onComplete={onComplete} onEdit={onEdit} onTopic={onTopic} />
        : <Empty icon="calendar" title={queue.length ? 'No tasks in this view' : 'No revisions scheduled'}
          description={queue.length ? 'Change the filter to see other revision tasks.' : 'Use Plan on any topic in the preparation sheet to set a date.'} />}
    </Surface>
    <Surface title="Revision history" subtitle={study.history.length + ' completed sessions'}>
      {study.history.length ? <div className="table-scroll" tabIndex={0} role="region" aria-label="Revision history">
        <table className="data-table compact-table">
          <thead><tr><th scope="col">Topic</th><th scope="col">Scheduled for</th><th scope="col">Completed</th></tr></thead>
          <tbody>{study.history.map(record => {
            const topic = topics.find(item => item.id === record.topicId)
            if (!topic) return null
            const completed = dayKey(new Date(record.completedAt))
            return <tr key={record.id}>
              <th scope="row"><div className="inline-topic"><SubjectCode subject={topic.subject} />
                <button type="button" className="topic-title" onClick={() => onTopic(topic)}>{topic.title}</button></div></th>
              <td>{record.date ? <time dateTime={record.date}>{formatDay(record.date, true)}</time> : 'Unscheduled'}</td>
              <td><time dateTime={record.completedAt}>{formatDay(completed, true)}</time></td>
            </tr>
          })}</tbody>
        </table>
      </div> : <Empty icon="history" title="No completed revisions yet" description="Completed sessions appear here with the original scheduled date." />}
    </Surface>
  </>
}
