import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './icons'
import { pyqBook, resourceAuthor, resourcesFor, sourceNotes } from './resources'
import { topics, subjects, references, type Topic } from './syllabus'
import { isMatch, priorityQueue, statuses, type Status, type Study } from './study'
import { DateLabel, Empty, ExternalLink, Select, SubjectCode } from './ui'

type Filter = 'all' | 'pending' | 'revision' | Status
type Props = {
  study: Study
  today: string
  subjectId: string
  setSubject: (id: string) => void
  openTopic: (topic: Topic) => void
  openRevision: (topic: Topic) => void
  onCheck: (topic: Topic, value: boolean) => void
  onStatus: (topic: Topic, value: Status) => void
  onPriority: (topic: Topic) => void
  overview: ReactNode
}

function StudyRow({ topic, props }: { topic: Topic; props: Props }) {
  const entry = props.study.entries[topic.id]
  const revision = props.study.revisions[topic.id]
  const links = resourcesFor(topic)
  return <tr className={entry.status === 'completed' ? 'done-row' : ''}>
    <td className="check-cell"><input className="completion-check" type="checkbox"
      aria-label={'Complete ' + topic.title} checked={entry.status === 'completed'} onChange={event => props.onCheck(topic, event.target.checked)} /></td>
    <th scope="row">
      <button type="button" className="topic-title" onClick={() => props.openTopic(topic)}>{topic.title}</button>
      <span className="topic-detail">{topic.coverage.length} subtopics</span>
    </th>
    <td><button type="button" className="resource-link" aria-label={'Notes for ' + topic.title} onClick={() => props.openTopic(topic)}>
      <Icon name="file" size={15} /><span>Notes</span>
    </button></td>
    <td><ExternalLink className="resource-link" icon="play"
      link={{ label: links.video.url.includes('/playlist?') ? 'Playlist' : 'Lecture', url: links.video.url }}
      title={links.video.label} ariaLabel={links.video.label + ' for ' + topic.title} /></td>
    <td><ExternalLink className="resource-link" icon="layers" link={{ label: 'PYQs', url: links.pyqs[0] }}
      ariaLabel={'Previous-year questions for ' + topic.title} /></td>
    <td><Select className={'row-status status-' + entry.status} label={'Status for ' + topic.title} value={entry.status}
      onChange={status => props.onStatus(topic, status as Status)}>
      {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </Select></td>
    <td><button className={'revision-link' + (revision ? ' scheduled' : '')} type="button"
      aria-label={(revision ? 'Edit revision for ' : 'Plan revision for ') + topic.title} onClick={() => props.openRevision(topic)}>
      <Icon name="calendar" size={15} />
      {revision ? <DateLabel date={revision.date} today={props.today} /> : <span>Plan</span>}
    </button></td>
    <td className="flag-cell"><button className={'icon-button row-flag' + (entry.high ? ' flagged' : '')}
      type="button" aria-pressed={entry.high} aria-label={'High priority for ' + topic.title}
      title={entry.high ? 'Remove high priority' : 'Mark high priority'} onClick={() => props.onPriority(topic)}>
      <Icon name="flag" size={16} />
    </button></td>
  </tr>
}

export function Sheet(props: Props) {
  const { study, subjectId, setSubject } = props
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [priorityOnly, setPriorityOnly] = useState(false)
  const rows = useRef<HTMLDivElement>(null)
  useEffect(() => { if (rows.current) rows.current.scrollTop = 0 }, [subjectId, filter, priorityOnly, search])
  const queue = priorityOnly ? priorityQueue(study) : topics
  const visible = queue.filter(topic => {
    const status = study.entries[topic.id].status
    const isSelected = filter === 'all'
      || (filter === 'pending' && status !== 'completed')
      || (filter === 'revision' && Boolean(study.revisions[topic.id]))
      || filter === status
    return isSelected && (subjectId === 'all' || subjectId === topic.subject.id)
      && (!priorityOnly || study.entries[topic.id].high) && isMatch(topic, search)
  })
  const selected = subjects.find(subject => subject.id === subjectId)
  const groups = subjects.filter(subject => visible.some(topic => topic.subject.id === subject.id))
  const labels = [
    ['all', 'All statuses'], ['pending', 'Pending'], ['not-started', 'Not started'],
    ['in-progress', 'In progress'], ['completed', 'Completed'], ['revision', 'Needs revision'],
  ]
  const reset = () => { setSearch(''); setFilter('all'); setSubject('all'); setPriorityOnly(false) }

  return <>
    <div className="view-heading">
      <div><h1>Preparation sheet</h1><p>Check off syllabus topics, open study resources and plan your next revision.</p></div>
      <details className="source-menu">
        <summary className="button secondary"><Icon name="book" size={16} /> Resource sources <Icon name="down" size={14} /></summary>
        <div className="source-popover">
          {references.map(item => <ExternalLink key={item.url} icon="file" link={{ label: item.name + ' syllabus', url: item.url }} />)}
          {[sourceNotes, pyqBook, resourceAuthor].map(item => <ExternalLink key={item.url} link={item} />)}
        </div>
      </details>
    </div>

    {props.overview}

    <section className="surface sheet-surface" aria-label="Preparation sheet topics">
      <div className="sheet-toolbar">
        <div className="sheet-title"><h2>{selected?.name ?? 'All subjects'}</h2><span>{visible.length} {visible.length === 1 ? 'topic' : 'topics'}</span></div>
        <div className="sheet-controls">
          <label className="search"><Icon name="search" size={17} /><input type="search" aria-label="Search topics or subtopics"
            placeholder="Search topics…" value={search} onChange={event => setSearch(event.target.value)} /></label>
          <Select className="subject-select" label="Filter by subject" value={subjectId} onChange={setSubject}>
            <option value="all">All subjects</option>
            {subjects.map(subject => <option value={subject.id} key={subject.id}>{subject.shortName}</option>)}
          </Select>
          <Select label="Filter by status" value={filter} onChange={value => setFilter(value as Filter)}>
            {labels.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </Select>
          <button type="button" className={'button secondary filter-flag' + (priorityOnly ? ' selected' : '')}
            aria-pressed={priorityOnly} onClick={() => setPriorityOnly(value => !value)}><Icon name="flag" size={15} /> Priority</button>
        </div>
      </div>

      {visible.length ? <div className="table-scroll sheet-scroll" ref={rows} tabIndex={0} role="region" aria-label="Syllabus rows">
        <table className="worksheet">
          <thead><tr>
            <th scope="col" className="check-cell">Done</th><th scope="col">Topic</th>
            <th scope="col">Notes</th><th scope="col">Lectures</th><th scope="col">Practice</th>
            <th scope="col">Status</th><th scope="col">Revision</th><th scope="col" className="flag-cell"><span className="sr-only">Priority</span><Icon name="flag" size={15} /></th>
          </tr></thead>
          {groups.map(subject => {
            const groupTopics = topics.filter(topic => topic.subject.id === subject.id)
            const count = groupTopics.filter(topic => study.entries[topic.id].status === 'completed').length
            return <tbody key={subject.id}>
              <tr className="group-row"><th colSpan={8} scope="rowgroup">
                <span className="group-title"><SubjectCode subject={subject} /><span>{subject.name}</span>
                  <span className="group-count">{count} / {groupTopics.length} done</span></span>
              </th></tr>
              {visible.filter(topic => topic.subject.id === subject.id).map(topic => <StudyRow key={topic.id} topic={topic} props={props} />)}
            </tbody>
          })}
        </table>
      </div> : <Empty icon="search" title="No matching topics" description="Change the search or clear your filters.">
        <button className="button secondary" type="button" onClick={reset}>Clear filters</button>
      </Empty>}
    </section>
  </>
}
