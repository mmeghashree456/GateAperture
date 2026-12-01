import { StrictMode, useEffect, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { BrandMark, Icon } from './icons'
import { accountRequest, type Profile } from './account'
import './style.css'
import './login.css'

function RecoveryCode() {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function createCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    setBusy(true)
    setError('')
    try {
      const password = new FormData(form).get('password')
      const result = await accountRequest<{ code: string }>('recovery-code', 'POST', { password })
      setCode(result.code)
      form.reset()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not create a recovery code.')
    } finally {
      setBusy(false)
    }
  }

  return <details className="recovery-settings">
    <summary>Password recovery</summary>
    <p>Save a one-time code if your GateAperture email differs from your ChatGPT email. Creating a new code replaces the previous one.</p>
    {code && <div className="account-notice" role="status">
      <strong>Save this code somewhere private.</strong>
      <code className="recovery-code">{code}</code>
    </div>}
    <form className="account-actions" onSubmit={createCode}>
      <label className="field">Current password<input name="password" type="password" autoComplete="current-password" required maxLength={128} /></label>
      <button className="button secondary" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create recovery code'}</button>
    </form>
    {error && <p className="form-error" role="alert">{error}</p>}
  </details>
}

function LoginPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [connected, setConnected] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>(() =>
    new URLSearchParams(window.location.search).has('reset') ? 'reset' : 'signin')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const signup = mode === 'signup'
  const reset = mode === 'reset'

  useEffect(() => {
    let active = true
    accountRequest<{ profile: Profile | null; connected: boolean }>('session')
      .then(result => {
        if (active) {
          setProfile(result.profile)
          setConnected(result.connected)
        }
      })
      .catch(error => { if (active) setError(error.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const password = form.get('password')
    if (reset && password !== form.get('confirm')) {
      setError('The new passwords do not match.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (reset) {
        await accountRequest('password-reset', 'POST', { email: form.get('email'), password, code: form.get('code') })
        setProfile(null)
        setMode('signin')
        setNotice('Your password was reset. Sign in with your new password.')
        if (new URLSearchParams(window.location.search).has('reset')) window.history.replaceState(null, '', '/login.html')
        setBusy(false)
        return
      }
      await accountRequest(signup ? 'register' : 'login', 'POST', {
        name: form.get('name'), email: form.get('email'), password,
      })
      window.location.replace('/')
    } catch (error) {
      setError(error instanceof Error ? error.message : reset ? 'Could not reset your password.' : 'Could not sign in.')
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    setError('')
    try {
      await accountRequest('logout', 'POST')
      setProfile(null)
      setMode('signin')
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not sign out.')
    } finally {
      setBusy(false)
    }
  }

  return <main className="account-page">
    <section className="account-card surface" aria-labelledby="account-title">
      <div className="account-brand"><BrandMark /><div><strong>GateAperture</strong><span>GATE CSE 2027</span></div></div>
      <div className="account-content">
        <h1 id="account-title">{reset ? 'Reset your password' : profile ? 'Your study profile' : signup ? 'Create a study profile' : 'Sign in to GateAperture'}</h1>
        <p>{connected === false ? 'A prep sheet, timed GATE CS mocks, and a Mistake Book. Sign in to save your work to your study profile.'
          : reset ? 'Use the email on your GateAperture profile. If it differs from your signed-in ChatGPT email, enter your saved recovery code.'
          : profile ? profile.name + ' · ' + profile.email : 'Your prep sheet, revisions and mock scores are saved to your profile.'}</p>
        {notice && <p className="account-notice" role="status">{notice}</p>}
        {loading ? <p role="status">Checking your session…</p> : connected === false ? (
          <div className="account-actions">
            <a className="button primary" href={'/signin-with-chatgpt?return_to=' + encodeURIComponent(reset ? '/login.html?reset=1' : '/login.html')} target="_top">
              <Icon name="shield" size={16} /> Continue with ChatGPT
            </a>
            <small>GateAperture uses your ChatGPT account identifier and email to keep study profiles separate and support password recovery.</small>
          </div>
        ) : profile && !reset ? (
          <>
            <div className="account-actions">
              <a className="button primary" href="/">Back to prep sheet</a>
              <button className="button secondary" type="button" disabled={busy} onClick={() => void signOut()}>Sign out of study profile</button>
            </div>
            <RecoveryCode />
          </>
        ) : (
          <form className="account-actions" key={mode} onSubmit={submit}>
            {signup && <label className="field">Name<input name="name" autoComplete="name" required maxLength={80} /></label>}
            <label className="field">Email address<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
            {reset && <label className="field">Recovery code <small>(if your email differs)</small>
              <input name="code" type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={48} /></label>}
            <label className="field">{reset ? 'New password' : 'Password'}
              <input name="password" type="password" autoComplete={signup || reset ? 'new-password' : 'current-password'}
                required minLength={signup || reset ? 12 : undefined} maxLength={128}
                aria-describedby={signup || reset ? 'password-hint' : undefined} /></label>
            {(signup || reset) && <small id="password-hint">Use 12–128 characters. A long passphrase is easiest to remember.</small>}
            {reset && <label className="field">Confirm new password
              <input name="confirm" type="password" autoComplete="new-password" required minLength={12} maxLength={128} /></label>}
            {mode === 'signin' && <a href="/login.html?reset=1" className="account-text-link">Forgot password?</a>}
            <button className="button primary" type="submit" disabled={busy}>
              <Icon name="shield" size={16} />{busy ? 'Please wait…' : reset ? 'Reset password' : signup ? 'Create profile' : 'Sign in'}
            </button>
            {reset ? <a href="/login.html" className="button secondary">Back to sign in</a> :
              <button type="button" className="button secondary" disabled={busy} onClick={() => {
                setError('')
                setNotice('')
                setMode(signup ? 'signin' : 'signup')
              }}>{signup ? 'Back to sign in' : 'Create an account'}</button>}
          </form>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>
      <div className="account-footer"><p>Study progress is visible only to your profile.</p></div>
    </section>
  </main>
}

createRoot(document.getElementById('root')!).render(<StrictMode><LoginPage /></StrictMode>)
