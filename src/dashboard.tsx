import { Icon } from './icons'
import { subjects, topics, type Topic } from './syllabus'
import { formatDay, formatWeekday, priorityQueue, recentMocks, revisionQueue, studyWeek, type Study } from './study'
import { Empty, Progress, SubjectCode, Surface } from './ui'
import { RevisionTable } from './revision'
import { MockSummary, MockTable } from './mocks'

type Props = {
  study: Study
  today: string
  openSubject: (id: string) => void
  openRevision: () => void
  openMocks: () => void
  openTopic: (topic: Topic) => void
  editRevision: (topic: Topic) => void
  completeRevision: (topic: Topic) => void
}

export function Overview({ study, today, revisionAction }: { study: Study; today: string; revisionAction: () => void }) {
  const completed = Object.values(study.entries).filter(entry => entry.status === 'completed').length
  const active = Object.values(study.entries).filter(entry => entry.status === 'in-progress').length
  const queue = revisionQueue(study)
  const due = queue.filter(task => task.date && task.date <= today).length
  const percent = Math.round(completed * 100 / topics.length)
  return <section className="overview surface" aria-label="Syllabus overview">
    <div className="overview-item overview-complete">
      <span>Syllabus completion</span><strong>{percent}%</strong>
      <Progress completed={completed} total={topics.length} label="Overall syllabus completion" />
    </div>
    <div className="overview-item"><span>Topics completed</span><strong>{completed}<small> / {topics.length}</small></strong></div>
    <div className="overview-item"><span>Topics pending</span><strong>{topics.length - completed}</strong><small>{active} in progress</small></div>
    <button type="button" className="overview-item overview-action" onClick={revisionAction}>
      <span>Need revision</span><strong>{queue.length}</strong><small>{due} due now</small>
    </button>
  </section>
}

function Activity({ study, today }: { study: Study; today: string }) {
  const week = studyWeek(study, today)
  const counts = week.reduce((sum, day) => ({
    topics: sum.topics + day.topics, revisions: sum.revisions + day.revisions, mocks: sum.mocks + day.mocks,
  }), { topics: 0, revisions: 0, mocks: 0 })
  const activeDays = week.filter(day => day.topics + day.revisions + day.mocks > 0).length
  const current = week[6]
  return <Surface title="Study activity" subtitle={'Last 7 days · ' + activeDays + ' active ' + (activeDays === 1 ? 'day' : 'days')}>
    <dl className="activity-summary">
      <div><dt>Today</dt><dd>{current.topics} completed <span>·</span> {current.revisions} revised <span>·</span> {current.mocks} {current.mocks === 1 ? 'mock' : 'mocks'}</dd></div>
      <div><dt>Last 7 days</dt><dd>{counts.topics} completed <span>·</span> {counts.revisions} revised <span>·</span> {counts.mocks} {counts.mocks === 1 ? 'mock' : 'mocks'}</dd></div>
    </dl>
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Daily study activity">
      <table className="data-table activity-table">
        <thead><tr><th scope="col">Activity</th>{week.map(day => <th scope="col" key={day.day} className={day.day === today ? 'is-today' : ''}>
          <time dateTime={day.day} title={formatDay(day.day, true)}>{day.day === today ? 'Today' : formatWeekday(day.day)}</time></th>)}</tr></thead>
        <tbody>{([['Topics done', 'topics'], ['Revisions', 'revisions'], ['Mock tests', 'mocks']] as const).map(([label, key]) => <tr key={key}>
          <th scope="row">{label}</th>{week.map(day => <td key={day.day} className={day.day === today ? 'is-today' : ''}>
            <span className={day[key] ? 'activity-value has-activity' : 'activity-value'}>{day[key]}</span>
          </td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </Surface>
}

export function Dashboard({ study, today, openSubject, openRevision, openMocks, openTopic, editRevision, completeRevision }: Props) {
  const upcoming = revisionQueue(study).slice(0, 5)
  const mocks = recentMocks(study)
  const priorities = priorityQueue(study).filter(topic => study.entries[topic.id].high).slice(0, 4)
  return <>
    <div className="view-heading"><div><h1>Dashboard</h1><p>Review your coverage, revision workload and recent test performance.</p></div>
      <button className="button primary" type="button" onClick={() => openSubject('all')}><Icon name="book" size={16} /> Open prep sheet</button>
    </div>
    <Overview study={study} today={today} revisionAction={openRevision} />
    <div className="dashboard-grid">
      <Surface title="Subject progress" subtitle="Completed topics by subject">
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Subject progress">
          <table className="data-table progress-table">
            <thead><tr><th scope="col">Subject</th><th scope="col">Done</th><th scope="col">Progress</th></tr></thead>
            <tbody>{subjects.map(subject => {
              const rows = topics.filter(topic => topic.subject.id === subject.id)
              const completed = rows.filter(topic => study.entries[topic.id].status === 'completed').length
              return <tr key={subject.id}>
                <th scope="row"><button type="button" className="inline-topic topic-title" onClick={() => openSubject(subject.id)}>
                  <SubjectCode subject={subject} />{subject.shortName}</button></th>
                <td className="number-cell">{completed} / {rows.length}</td>
                <td><div className="progress-cell"><Progress completed={completed} total={rows.length} label={subject.name + ' completion'} />
                  <span>{Math.round(completed * 100 / rows.length)}%</span></div></td>
              </tr>
            })}</tbody>
          </table>
        </div>
      </Surface>
      <div className="dashboard-column">
        <Surface title="Upcoming revision" subtitle="Overdue and due-today tasks appear first."
          action={<button className="button secondary" type="button" onClick={openRevision}>Revision planner</button>}>
          {upcoming.length ? <RevisionTable tasks={upcoming} today={today} onComplete={completeRevision} onEdit={editRevision} onTopic={openTopic} />
            : <Empty icon="calendar" title="No revisions on the schedule" description="Set a revision date from a topic in the preparation sheet." />}
        </Surface>
        <Activity study={study} today={today} />
        <Surface title="Recent mock-test scores" subtitle="Performance across your logged attempts"
          action={<button className="button secondary" type="button" onClick={openMocks}>Mock tests</button>}>
          <MockSummary mocks={mocks} />
          {mocks.length ? <MockTable mocks={mocks.slice(0, 5)} /> : <p className="simple-empty">Log a practice test to see recent scores here.</p>}
        </Surface>
        {priorities.length > 0 && <Surface title="Study priorities" subtitle="Flagged topics you haven’t completed">
          <ul className="priority-list">{priorities.map(topic => <li key={topic.id}>
            <button type="button" className="inline-topic topic-title" onClick={() => openTopic(topic)}>
              <SubjectCode subject={topic.subject} />{topic.title}</button>
          </li>)}</ul>
        </Surface>}
      </div>
    </div>
  </>
}
