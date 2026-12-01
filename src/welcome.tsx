import { useEffect, useState } from 'react'
import { Icon } from './icons'

const quotes = [
  'Solve one more. Future you will thank you.',
  'A mistake in practice is a mark saved on exam day.',
  'Small study sessions add up. Keep showing up.',
  'A little revision today makes tomorrow easier.',
  'Work the problem. The confidence will follow.',
]

const examStart = Date.UTC(2027, 1, 6)
const lastExamDay = Date.UTC(2027, 1, 21)
const dayMs = 86_400_000
const istDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
})
function todayInIndia() {
  const parts = istDate.formatToParts(new Date())
  const get = (field: Intl.DateTimeFormatPartTypes) => Number(parts.find(part => part.type === field)?.value)
  return Date.UTC(get('year'), get('month') - 1, get('day'))
}

export function Welcome({ name }: { name: string }) {
  const [quote, setQuote] = useState(0)
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [today, setToday] = useState(todayInIndia)
  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => setQuote(value => (value + 1) % quotes.length), 3_000)
    return () => window.clearInterval(timer)
  }, [paused])
  useEffect(() => {
    const timer = window.setInterval(() => setToday(todayInIndia()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const days = Math.max(0, Math.round((examStart - today) / dayMs))
  const label = days > 0 ? days + ' ' + (days === 1 ? 'day' : 'days') + ' left'
    : today === examStart ? 'Starts today' : today <= lastExamDay ? 'Exam window open' : 'Exam window closed'

  return <section className="welcome-strip" aria-label="Welcome and exam countdown">
    <div className="welcome-copy">
      <h2>Hello, {name}!</h2>
      <div className="quote-line"><span aria-hidden="true">✦</span><span>{quotes[quote]}</span>
        <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Resume rotating quotes' : 'Pause rotating quotes'}>{paused ? '▶' : 'Ⅱ'}</button>
      </div>
    </div>
    <a className="exam-hint" href="https://gate2027.iitm.ac.in/important_dates" target="_blank" rel="noreferrer"
      title="Official GATE 2027 important dates">
      <Icon name="calendar" size={19} /><span><strong>{label}</strong><small>GATE 2027 begins 6 Feb · IST</small></span>
    </a>
  </section>
}
