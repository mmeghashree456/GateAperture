import { StrictMode, useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrandMark, Icon, type IconName } from './icons'
import { subjects, topics, type Topic } from './syllabus'
import { completeRevision, dayKey, forgetImportedStudy, legacyStudy, loadProgress, normalizeStudy, setTopicStatus, statuses, updateStudy, type Mock, type Status, type Study } from './study'
import { resourcesFor, sourceNotes } from './resources'
import { reviewNotes } from './topic-notes'
import { Dialog, ExternalLink, SubjectCode } from './ui'
import { Dashboard, Overview } from './dashboard'
import { Sheet } from './sheet'
import { RevisionSchedule, RevisionView } from './revision'
import { MockEditor, MockView } from './mocks'
import { accountRequest, type Profile } from './account'
import { Welcome } from './welcome'
import { PracticeCenter } from './practice'
import { Mentor, type MentorContext } from './mentor'
import { grade, type ExamResult, type Question } from './mock-exam'
import { draftQuestions, pauseTopic, type MockDraft } from './mock-draft'
import { collectMistakes, recordRetry } from './mistakes'
import { MistakeBook } from './mistake-book'
import './style.css'
import './experience.css'

type View = 'sheet' | 'dashboard' | 'revision' | 'mocks' | 'mistakes'
type Modal = { type: 'topic' | 'revision'; topic: Topic } | { type: 'mock'; mock?: Mock }
const views: { id: View; label: string; icon: IconName }[] = [
  { id: 'sheet', label: 'Prep sheet', icon: 'grid' },
  { id: 'dashboard', label: 'Dashboard', icon: 'chart' },
  { id: 'revision', label: 'Revision', icon: 'calendar' },
  { id: 'mocks', label: 'Mock tests', icon: 'clipboard' },
  { id: 'mistakes', label: 'Mistake Book', icon: 'book' },
]

function linkLabel(url: string) {
  const segment = new URL(url).pathname.split('/').filter(Boolean).at(-1) ?? ''
  return segment.split('-').map(term => {
    const known: Record<string, string> = { bcp: 'BCP', bst: 'BST', pda: 'PDA', tcp: 'TCP', udp: 'UDP', ip: 'IP', ipv4: 'IPv4',
      io: 'I/O', dma: 'DMA', alu: 'ALU', ll: 'LL', lr: 'LR', sql: 'SQL', er: 'ER', nat: 'NAT', avl: 'AVL' }
    return known[term] ?? term
  }).join(' ').replace(/^[a-z]/, char => char.toUpperCase())
}

function TopicNotes({ topic, close, plan }: { topic: Topic; close: () => void; plan: () => void }) {
  const resources = resourcesFor(topic)
  const [concept, technique] = reviewNotes[topic.id]

  return <Dialog title={topic.title} subtitle={topic.subject.name} drawer onClose={close}>
    <div className="topic-notes">
      <section><h3>Quick notes</h3><p>{concept}</p><p>{technique}</p></section>
      <section><h3>Syllabus checklist</h3><ul className="coverage-list">{topic.coverage.map(item => <li key={item}>{item}</li>)}</ul></section>
      <section><h3>Reading and notes</h3><div className="resource-list">
        {resources.notes.map(url => <ExternalLink link={{ label: linkLabel(url), url }} icon="file" key={url} />)}
        <ExternalLink link={sourceNotes} icon="file" />
      </div></section>
      <section><h3>Video lectures</h3><div className="resource-list">
        {resources.videos.map(link => <ExternalLink link={link} icon="play" key={link.url} />)}
      </div></section>
      <section><h3>Previous-year questions and practice</h3><div className="resource-list">
        {resources.pyqs.map(url => <ExternalLink link={{ label: linkLabel(url), url }} icon="layers" key={url} />)}
        <ExternalLink link={resources.practice} icon="clipboard" />
      </div></section>
      <button type="button" className="button primary" onClick={plan}><Icon name="calendar" size={16} /> Plan revision</button>
    </div>
  </Dialog>
}

function App({ profile, initial, existing }: { profile: Profile; initial: Study | null; existing: boolean }) {
  const [study, setStudy] = useState(() => normalizeStudy(initial))
  const [legacy, setLegacy] = useState(() => existing ? null : legacyStudy())
  const [mentorContext, setMentorContext] = useState<MentorContext>({ question: null, result: null })
  const [savedAttempt, setSavedAttempt] = useState<{ title: string; result: ExamResult } | null>(null)
  const [reviewKey, setReviewKey] = useState(0)
  const onContext = useCallback((question: Question | null, result: ExamResult | null) => setMentorContext({ question, result }), [])
  const [view, setView] = useState<View>('sheet')
  const [subjectId, setSubjectId] = useState('all')
  const [modal, setModal] = useState<Modal | null>(null)
  const [today, setToday] = useState(dayKey)
  const [saveError, setSaveError] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    const syncDay = () => setToday(dayKey())
    const timer = window.setInterval(syncDay, 60_000)
    window.addEventListener('focus', syncDay)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', syncDay)
    }
  }, [])

  async function change(transform: (draft: Study) => void, message: string) {
    try {
      const next = await updateStudy(transform)
      setStudy(next)
      setSaveError(false)
      if (message) setAnnouncement(message)
      return true
    } catch {
      setSaveError(true)
      return false
    }
  }

  async function importLegacy() {
    if (!legacy) return
    let imported = false
    const saved = await change(draft => {
      // Avoid replacing data added in this account while the import prompt was open.
      if (draft.history.length || draft.mocks.length || draft.completions.length || Object.keys(draft.revisions).length ||
        topics.some(topic => draft.entries[topic.id].status !== 'not-started' || draft.entries[topic.id].high !== topic.high)) {
        throw new Error('The account already has progress.')
      }
      Object.assign(draft, legacy)
      imported = true
    }, 'Browser study progress imported.')
    if (saved && imported) {
      try { forgetImportedStudy() } catch { /* Saving to the account already succeeded. */ }
      setLegacy(null)
    }
  }

  async function saveTest(id: string) {
    let result: ExamResult | null = null
    const saved = await change(study => {
      const existing = study.mocks.find(item => item.id === id)
      if (existing?.result) {
        result = existing.result
        return
      }
      const draft = study.mockDraft
      if (draft?.id !== id) throw new Error('This draft changed in another tab.')
      const selected = draftQuestions(draft)
      if (!selected.length) throw new Error('No questions in this draft.')
      result = grade(selected, draft.answers)
      study.mocks.unshift({ id, title: draft.title, date: dayKey(), score: result.score, max: result.max, result })
      study.mockDraft = null
    }, 'Mock score saved.')
    return saved ? result : null
  }

  function editMockDraft(expectedId: string | null, edit: (draft: MockDraft | null) => MockDraft | null) {
    return change(study => {
      if ((study.mockDraft?.id ?? null) !== expectedId) throw new Error('This draft changed in another tab.')
      study.mockDraft = edit(study.mockDraft)
    }, '')
  }

  function pauseMockOnExit() {
    const current = study.mockDraft
    if (!current || current.clock.mode !== 'topics' || current.clock.deadline === null) return
    const leftAt = Date.now()
    void editMockDraft(current.id, latest => latest && pauseTopic(latest, leftAt))
  }

  function navigate(next: View, subject = 'all') {
    if (view === 'mocks' && next !== 'mocks') pauseMockOnExit()
    if (next === 'sheet') setSubjectId(subject)
    if (next !== view || next === 'sheet') window.scrollTo(0, 0)
    setView(next)
  }

  const openTopic = (topic: Topic) => setModal({ type: 'topic', topic })
  const openRevision = (topic: Topic) => setModal({ type: 'revision', topic })
  const clearModal = () => setModal(null)
  const changeStatus = (topic: Topic, status: Status) => void change(draft => setTopicStatus(draft, topic, status),
    topic.title + ' marked ' + statuses[status].toLowerCase() + '.')
  const markRevision = (topic: Topic) => void change(draft => completeRevision(draft, topic.id), 'Revision completed for ' + topic.title + '.')

  return <div className="app-shell">
    <a className="skip-link" href="#workspace-content">Skip to workspace</a>
    <aside className="sidebar">
      <div className="brand"><BrandMark /><div><strong>GateAperture</strong><span>GATE CSE 2027</span></div></div>
      <nav className="main-nav" aria-label="Workspace">
        <p className="nav-label">WORKSPACE</p>
        {views.map(item => <button key={item.id} type="button" className={'nav-button' + (view === item.id ? ' active' : '')}
          aria-current={view === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}>
          <Icon name={item.icon} size={17} /><span>{item.label}</span>
        </button>)}
      </nav>
      <nav className="subject-nav" aria-label="Subjects">
        <p className="nav-label">SUBJECTS</p>
        <button type="button" className={'nav-button' + (view === 'sheet' && subjectId === 'all' ? ' subject-current' : '')}
          aria-pressed={view === 'sheet' && subjectId === 'all'} onClick={() => navigate('sheet')}>
          <Icon name="layers" size={16} /><span>All subjects</span>
        </button>
        {subjects.map(subject => {
          const subjectTopics = topics.filter(topic => topic.subject.id === subject.id)
          const count = subjectTopics.filter(topic => study.entries[topic.id].status === 'completed').length
          const active = view === 'sheet' && subjectId === subject.id
          return <button key={subject.id} type="button" className={'nav-button' + (active ? ' subject-current' : '')}
            aria-pressed={active} onClick={() => navigate('sheet', subject.id)}>
            <SubjectCode subject={subject} /><span>{subject.shortName}</span><small title={count + ' topics completed'}>{count}/{subjectTopics.length}</small>
          </button>
        })}
      </nav>
      <div className="private-note"><Icon name="shield" size={15} /> Private study profile</div>
    </aside>

    <main id="workspace-content" className="workspace-main">
      <header className="topbar">
        <div className="location"><span>Workspace</span><Icon name="right" size={14} /><strong>{views.find(item => item.id === view)?.label}</strong></div>
        <div className="topbar-actions">
          <div className="storage-label"><Icon name={saveError ? 'clock' : 'circleCheck'} size={16} />
            {saveError ? 'Sync issue' : 'Saved to your account'}</div>
          <a href="/login.html" className="account-link"><Icon name="user" size={15} /> Account</a>
        </div>
      </header>
      <div className="workspace-content">
        <Welcome name={profile.name} />
        {saveError && <p className="storage-error" role="alert">Changes could not be saved. Check your session and try again.</p>}
        {legacy && <div className="import-strip surface">
          <p>Bring this browser’s previous study progress into this profile.</p>
          <button type="button" className="button secondary" onClick={() => void importLegacy()}>Import progress</button>
          <button type="button" className="button quiet" onClick={() => setLegacy(null)}>Later</button>
        </div>}
        <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
        {view === 'sheet' && <Sheet study={study} today={today} subjectId={subjectId} setSubject={setSubjectId}
            openTopic={openTopic} openRevision={openRevision} onStatus={changeStatus}
            onCheck={(topic, checked) => changeStatus(topic, checked ? 'completed' : 'not-started')}
            onPriority={topic => void change(draft => { draft.entries[topic.id].high = !draft.entries[topic.id].high }, 'Priority updated for ' + topic.title + '.')}
            overview={<Overview study={study} today={today} revisionAction={() => navigate('revision')} />} />}
        {view === 'dashboard' && <Dashboard study={study} today={today}
          openSubject={id => navigate('sheet', id)} openRevision={() => navigate('revision')}
          openMocks={() => navigate('mocks')} openTopic={openTopic} editRevision={openRevision} completeRevision={markRevision} />}
        {view === 'revision' && <RevisionView study={study} today={today} onComplete={markRevision} onEdit={openRevision}
          onTopic={openTopic} openSheet={() => navigate('sheet')} />}
        {view === 'mocks' && <MockView study={study} onAdd={() => setModal({ type: 'mock' })} onEdit={mock => setModal({ type: 'mock', mock })}
          onReview={mock => {
            if (mock.result) {
              pauseMockOnExit()
              setSavedAttempt({ title: mock.title, result: mock.result })
              setReviewKey(value => value + 1)
              window.scrollTo(0, 0)
            }
          }}
          practice={<PracticeCenter key={reviewKey} onContext={onContext} onSave={saveTest} savedAttempt={savedAttempt}
            savedDraft={study.mockDraft} onDraftChange={editMockDraft} mistakes={study.mistakes}
            onCollect={rows => {
              const savedAt = new Date().toISOString()
              return change(draft => collectMistakes(draft.mistakes, rows, savedAt), 'Saved to Mistake Book.')
            }} clearSaved={() => setSavedAttempt(null)} />} />}
        {view === 'mistakes' && <MistakeBook mistakes={study.mistakes}
          openMocks={() => { setSavedAttempt(null); navigate('mocks') }}
          onReason={(id, reason) => void change(draft => { if (draft.mistakes[id]) draft.mistakes[id].reason = reason }, 'Reason saved.')}
          onRetry={(question, answer) => change(draft => {
            const item = draft.mistakes[question.id]
            if (item) recordRetry(item, question, answer)
          }, 'Retry saved.')}
          onReopen={id => void change(draft => { if (draft.mistakes[id]) draft.mistakes[id].resolved = false }, 'Question reopened.')} />}
      </div>
    </main>
    <Mentor context={mentorContext} study={study} />
    {modal?.type === 'topic' && <TopicNotes topic={modal.topic} close={clearModal} plan={() => openRevision(modal.topic)} />}
    {modal?.type === 'revision' && <RevisionSchedule topic={modal.topic} task={study.revisions[modal.topic.id]} today={today} onClose={clearModal}
      onSave={date => change(draft => { draft.revisions[modal.topic.id] = { date } }, 'Revision scheduled for ' + modal.topic.title + '.')}
      onRemove={() => change(draft => { delete draft.revisions[modal.topic.id] }, 'Revision task removed.')} />}
    {modal?.type === 'mock' && <MockEditor initial={modal.mock} today={today} onClose={clearModal}
      onSave={mock => change(draft => { draft.mocks = [mock, ...draft.mocks.filter(item => item.id !== mock.id)] }, 'Mock score saved.')} />}
  </div>
}

function WorkspaceEntry() {
  const [loaded, setLoaded] = useState<{ profile: Profile; study: Study | null; existing: boolean } | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    async function start() {
      try {
        const { profile } = await accountRequest<{ profile: Profile | null }>('session')
        if (!active) return
        if (!profile) {
          window.location.replace('/login.html')
          return
        }
        const snapshot = await loadProgress()
        if (active) setLoaded({ profile, study: snapshot.study, existing: snapshot.version > 0 })
      } catch (error) {
        if (active) setError(error instanceof Error ? error.message : 'Could not open your workspace.')
      }
    }
    void start()
    return () => { active = false }
  }, [])
  if (loaded) return <App profile={loaded.profile} initial={loaded.study} existing={loaded.existing} />
  return <main className="workspace-loading">
    <BrandMark />
    <p role={error ? 'alert' : 'status'}>{error || 'Opening your prep sheet…'}</p>
    {error && <a href="/login.html" className="button secondary">Open sign-in page</a>}
  </main>
}

createRoot(document.getElementById('root')!).render(<StrictMode><WorkspaceEntry /></StrictMode>)
