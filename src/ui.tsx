import { useEffect, useRef, type ReactNode } from 'react'
import { Icon, type IconName } from './icons'
import { formatDay, revisionTiming, timingLabels } from './study'
import type { Link } from './resources'
import type { Subject } from './syllabus'

export function ExternalLink({ link, icon, className = '', title, ariaLabel }: {
  link: Link; icon?: IconName; className?: string; title?: string; ariaLabel?: string
}) {
  return <a href={link.url} target="_blank" rel="noopener noreferrer" className={className} title={title} aria-label={ariaLabel}>
    {icon && <Icon name={icon} size={15} />}<span>{link.label}</span>
  </a>
}

export function SubjectCode({ subject }: { subject: Subject }) {
  return <span className="subject-code" aria-hidden="true">{subject.code}</span>
}

export function Select({ label, value, onChange, children, className = '' }: {
  label: string; value: string; onChange: (value: string) => void; children: ReactNode; className?: string
}) {
  return <label className={'select ' + className}>
    <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>{children}</select>
    <Icon name="down" size={15} />
  </label>
}

export function Empty({ icon, title, description, children }: { icon: IconName; title: string; description: string; children?: ReactNode }) {
  return <div className="empty">
    <span className="empty-icon"><Icon name={icon} size={19} /></span>
    <h3>{title}</h3><p>{description}</p>{children}
  </div>
}

export function Surface({ title, subtitle, action, className = '', children }: {
  title: string; subtitle?: string; action?: ReactNode; className?: string; children: ReactNode
}) {
  return <section className={'surface ' + className}>
    <div className="surface-heading">
      <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      {action}
    </div>
    {children}
  </section>
}

export function Dialog({ title, subtitle, drawer, onClose, children }: {
  title: string; subtitle?: string; drawer?: boolean; onClose: () => void; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} className={drawer ? 'dialog drawer' : 'dialog'} aria-labelledby="dialog-heading"
    onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-inner">
      <div className="dialog-heading">
        <div>{subtitle && <span>{subtitle}</span>}<h2 id="dialog-heading">{title}</h2></div>
        <button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}><Icon name="x" size={20} /></button>
      </div>
      {children}
    </div>
  </dialog>
}

export function DateLabel({ date, today }: { date: string | null; today: string }) {
  const timing = revisionTiming(date, today)
  return <span className={'date-label date-' + timing}>
    <span>{timingLabels[timing]}</span>{date && <time dateTime={date}>{formatDay(date)}</time>}
  </span>
}

export function Progress({ completed, total, label }: { completed: number; total: number; label: string }) {
  return <progress className="meter" value={completed} max={total} aria-label={label} />
}
