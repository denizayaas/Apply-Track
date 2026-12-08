import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import Tracker from './Tracker'
import './App.css'

const accountKey = 'applytrack_user_account'
const sessionKey = 'applytrack_session'
type Profile = {
  fullName: string
  email: string
  title: string
  location: string
  avatar: string
  salt: string
  verifier: string
}
type LegacyProfile = Omit<Profile, 'salt' | 'verifier'> & { password: string }

async function verifyCode(code: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, [
    'deriveBits',
  ])
  const saltBytes = Uint8Array.from(atob(salt), (c) => c.charCodeAt(0))
  const result = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations: 210000 },
    key,
    256,
  )
  return btoa(String.fromCharCode(...new Uint8Array(result)))
}
async function createVerifier(code: string) {
  const salt = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))))
  return { salt, verifier: await verifyCode(code, salt) }
}
async function readProfile(): Promise<Profile | null> {
  const raw = localStorage.getItem(accountKey)
  if (!raw) return null
  const value: Profile | LegacyProfile = JSON.parse(raw)
  if ('password' in value) {
    const { password, ...record } = value
    const next = { ...record, ...(await createVerifier(password)) }
    if (localStorage.getItem(accountKey) === raw) {
      localStorage.setItem(accountKey, JSON.stringify(next))
      return next
    }
    return readProfile()
  }
  return value
}
export default function ProfileWorkspace() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [signedIn, setSignedIn] = useState(false)
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [avatar, setAvatar] = useState('')
  const [reset, setReset] = useState(false)
  useEffect(() => {
    let active = true
    readProfile()
      .then((value) => {
        if (!active) return
        setProfile(value)
        setSignedIn(!!value && localStorage.getItem(sessionKey) === 'true')
      })
      .catch(() => {
        if (active) setNotice('Saved profile unavailable. You can open the sample workspace below.')
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [])
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const field = (name: string) => String(data.get(name) || '').trim()
    setNotice('')
    setBusy(true)
    try {
      const present = await readProfile()
      const password = field('code')
      const email = field('email').toLowerCase()
      let next: Profile
      if (present) {
        if (
          present.email.toLowerCase() !== email ||
          (await verifyCode(password, present.salt)) !== present.verifier
        ) {
          setNotice('Check the email and local access code.')
          return
        }
        next = present
      } else {
        if (!field('name') || password.length < 4) {
          setNotice('Enter a name and an access code of at least four characters.')
          return
        }
        next = {
          fullName: field('name'),
          email,
          title: field('title'),
          location: field('location'),
          avatar,
          ...(await createVerifier(password)),
        }
        localStorage.setItem(accountKey, JSON.stringify(next))
      }
      localStorage.setItem(sessionKey, 'true')
      setProfile(next)
      setSignedIn(true)
    } catch {
      setNotice('The profile could not be opened. Check that browser storage is available.')
    } finally {
      setBusy(false)
    }
  }
  function avatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 512000) {
      setNotice('Choose a PNG, JPG or WebP image smaller than 500 KB.')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setAvatar(String(reader.result))
      setNotice('')
    }
    reader.readAsDataURL(file)
  }
  function signOut() {
    localStorage.removeItem(sessionKey)
    setSignedIn(false)
    setNotice('')
    setReset(false)
  }
  function erase() {
    if (!profile) return
    localStorage.removeItem('applytrack.records.v1.' + profile.email.toLowerCase())
    localStorage.removeItem(accountKey)
    signOut()
    setProfile(null)
    setAvatar('')
  }
  if (signedIn && profile) {
    const controls = (
      <span className="account-choices">
        <a href="?demo=1">Sample workspace</a> <button onClick={signOut}>Sign out</button>{' '}
        <button onClick={() => setReset(true)}>Reset profile</button>
      </span>
    )
    return (
      <>
        <Tracker
          accountKey={profile.email}
          accountName={[profile.fullName, profile.title, profile.location].filter(Boolean).join(' · ')}
          actions={controls}
        />
        {reset && (
          <div className="reset-prompt" role="alert">
            <p>Delete this profile and all its application records from this browser?</p>
            <button onClick={() => setReset(false)}>Keep profile</button>{' '}
            <button onClick={erase}>Delete local profile</button>
          </div>
        )}
      </>
    )
  }
  return (
    <main className="app-shell">
      <section className="page page-profile">
        <form className="profile-card" onSubmit={submit}>
          <div className="profile-heading">
            <span className="app-badge">ApplyTrack</span>
            <h1>{profile ? 'Open your workspace' : 'Create a local profile'}</h1>
            <p>Your profile and applications are saved on this device.</p>
          </div>
          {!ready ? (
            <p role="status">Opening profile…</p>
          ) : (
            <div className="profile-form-area">
              {!profile && (
                <label className="field">
                  Name
                  <input name="name" autoComplete="name" required maxLength={90} />
                </label>
              )}
              <label className="field">
                Email
                <input name="email" type="email" autoComplete="email" required />
              </label>
              <label className="field">
                Local access code
                <input
                  name="code"
                  type="password"
                  minLength={4}
                  autoComplete={profile ? 'current-password' : 'new-password'}
                  required
                />
              </label>
              {!profile && (
                <>
                  <label className="field">
                    Professional title
                    <input name="title" maxLength={100} />
                  </label>
                  <label className="field">
                    Location
                    <input name="location" maxLength={100} />
                  </label>
                  <label className="field">
                    Profile photo (optional)
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={avatarChange} />
                  </label>
                  {avatar && <img src={avatar} alt="Selected profile" width="48" height="48" />}
                </>
              )}
              <button type="submit" disabled={busy} className="primary-button">
                {profile ? 'Open workspace' : 'Create workspace'}
              </button>
            </div>
          )}
          {notice && (
            <p className="form-note" role="alert">
              {notice}
            </p>
          )}
          <p>
            <a className="sample-link" href="?demo=1">
              Explore the sample workspace
            </a>
          </p>
        </form>
      </section>
    </main>
  )
}
