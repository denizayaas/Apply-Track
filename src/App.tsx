import { useEffect, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import "./App.css"

type AppStep = "login" | "profile" | "entering" | "dashboard"

type UserAccount = {
  fullName: string
  email: string
  password: string
  title: string
  location: string
  avatar: string
}

type PendingLogin = {
  fullName: string
  email: string
  password: string
}

const ACCOUNT_STORAGE_KEY = "applytrack_user_account"
const SESSION_STORAGE_KEY = "applytrack_session"

function App() {
  const [step, setStep] = useState<AppStep>("login")
  const [account, setAccount] = useState<UserAccount | null>(null)
  const [pendingLogin, setPendingLogin] = useState<PendingLogin | null>(null)
  const [error, setError] = useState("")

  const [loginForm, setLoginForm] = useState({
    fullName: "",
    email: "",
    password: "",
  })

  const [profileForm, setProfileForm] = useState({
    title: "",
    location: "",
    avatar: "",
  })

  useEffect(() => {
    const savedAccount = getSavedAccount()
    const savedSession = localStorage.getItem(SESSION_STORAGE_KEY)

    if (savedAccount && savedSession === "true") {
      setAccount(savedAccount)
      setStep("dashboard")
    }
  }, [])

  function getSavedAccount() {
    const savedAccount = localStorage.getItem(ACCOUNT_STORAGE_KEY)

    if (!savedAccount) {
      return null
    }

    try {
      return JSON.parse(savedAccount) as UserAccount
    } catch {
      localStorage.removeItem(ACCOUNT_STORAGE_KEY)
      return null
    }
  }

  function startEntering(nextAccount: UserAccount) {
    setAccount(nextAccount)
    setStep("entering")

    window.setTimeout(() => {
      setStep("dashboard")
    }, 1400)
  }

  function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    const fullName = loginForm.fullName.trim()
    const email = loginForm.email.trim()
    const password = loginForm.password.trim()

    if (!fullName || !email || !password) {
      setError("Please fill in your name, email and password.")
      return
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters for this demo.")
      return
    }

    const savedAccount = getSavedAccount()

    if (savedAccount) {
      const isCorrectUser =
        savedAccount.email.toLowerCase() === email.toLowerCase() &&
        savedAccount.password === password

      if (!isCorrectUser) {
        setError("Email or password is incorrect.")
        return
      }

      localStorage.setItem(SESSION_STORAGE_KEY, "true")
      startEntering(savedAccount)
      return
    }

    setPendingLogin({
      fullName,
      email,
      password,
    })

    setStep("profile")
  }

  function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const reader = new FileReader()

    reader.onloadend = () => {
      setProfileForm((currentForm) => ({
        ...currentForm,
        avatar: String(reader.result),
      }))
    }

    reader.readAsDataURL(file)
  }

  function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!pendingLogin) {
      setStep("login")
      return
    }

    const newAccount: UserAccount = {
      fullName: pendingLogin.fullName,
      email: pendingLogin.email,
      password: pendingLogin.password,
      title: profileForm.title.trim() || "Job Seeker",
      location: profileForm.location.trim() || "Not specified",
      avatar: profileForm.avatar,
    }

    localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(newAccount))
    localStorage.setItem(SESSION_STORAGE_KEY, "true")

    startEntering(newAccount)
  }

  function handleLogout() {
    localStorage.removeItem(SESSION_STORAGE_KEY)
    setAccount(null)
    setStep("login")
  }

  function handleResetAccount() {
    localStorage.removeItem(ACCOUNT_STORAGE_KEY)
    localStorage.removeItem(SESSION_STORAGE_KEY)

    setAccount(null)
    setPendingLogin(null)
    setLoginForm({
      fullName: "",
      email: "",
      password: "",
    })
    setProfileForm({
      title: "",
      location: "",
      avatar: "",
    })
    setError("")
    setStep("login")
  }

  return (
    <main className="app-shell">
      <div className="app-grid" />
      <div className="orb orb-left" />
      <div className="orb orb-right" />

      {step === "login" && (
        <section className="page page-login">
          <div className="login-content">
            <div className="intro-area">
              <span className="app-badge">ApplyTrack</span>

              <h1>Build your personal job application archive.</h1>

              <p>
                Track companies, interviews, offers, salary expectations, benefits,
                work models and application outcomes in one clean dashboard.
              </p>

              <div className="feature-grid">
                <div className="feature-card">
                  <strong>01</strong>
                  <span>Create profile</span>
                </div>

                <div className="feature-card">
                  <strong>02</strong>
                  <span>Save applications</span>
                </div>

                <div className="feature-card">
                  <strong>03</strong>
                  <span>Track outcomes</span>
                </div>
              </div>
            </div>

            <form className="auth-card" onSubmit={handleLoginSubmit}>
              <div className="card-header">
                <h2>Welcome</h2>
                <p>Enter your details to continue.</p>
              </div>

              <label className="field">
                <span>Full Name</span>
                <input
                  value={loginForm.fullName}
                  onChange={(event) =>
                    setLoginForm((currentForm) => ({
                      ...currentForm,
                      fullName: event.target.value,
                    }))
                  }
                  placeholder="Example: Deniz Ayas"
                />
              </label>

              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(event) =>
                    setLoginForm((currentForm) => ({
                      ...currentForm,
                      email: event.target.value,
                    }))
                  }
                  placeholder="example@mail.com"
                />
              </label>

              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(event) =>
                    setLoginForm((currentForm) => ({
                      ...currentForm,
                      password: event.target.value,
                    }))
                  }
                  placeholder="Create or enter password"
                />
              </label>

              {error && <p className="error-message">{error}</p>}

              <button className="primary-button" type="submit">
                Continue
              </button>

              <p className="form-note">
                Demo login uses localStorage. Do not use a real password.
              </p>
            </form>
          </div>
        </section>
      )}

      {step === "profile" && (
        <section className="page page-profile">
          <form className="profile-card" onSubmit={handleProfileSubmit}>
            <div className="profile-heading">
              <span className="app-badge">Profile Setup</span>
              <h1>Create your application profile.</h1>
              <p>
                Add your title, location and profile photo. Your dashboard will be
                personalized with these details.
              </p>
            </div>

            <div className="profile-layout">
              <div className="avatar-card">
                <div className="avatar-preview">
                  {profileForm.avatar ? (
                    <img src={profileForm.avatar} alt="Profile preview" />
                  ) : (
                    <span>{pendingLogin?.fullName.charAt(0).toUpperCase() || "U"}</span>
                  )}
                </div>

                <label className="upload-button">
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                  />
                </label>

                <p>Your image is stored locally in your browser.</p>
              </div>

              <div className="profile-form-area">
                <label className="field">
                  <span>Professional Title</span>
                  <input
                    value={profileForm.title}
                    onChange={(event) =>
                      setProfileForm((currentForm) => ({
                        ...currentForm,
                        title: event.target.value,
                      }))
                    }
                    placeholder="Example: Front-end Developer"
                  />
                </label>

                <label className="field">
                  <span>Location</span>
                  <input
                    value={profileForm.location}
                    onChange={(event) =>
                      setProfileForm((currentForm) => ({
                        ...currentForm,
                        location: event.target.value,
                      }))
                    }
                    placeholder="Example: Izmir, Turkey"
                  />
                </label>

                <div className="account-preview">
                  <span>Account</span>
                  <strong>{pendingLogin?.fullName}</strong>
                  <p>{pendingLogin?.email}</p>
                </div>

                <div className="button-row">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setStep("login")}
                  >
                    Back
                  </button>

                  <button type="submit" className="primary-button">
                    Enter Dashboard
                  </button>
                </div>
              </div>
            </div>
          </form>
        </section>
      )}

      {step === "entering" && (
        <section className="entering-page">
          <div className="portal-glow" />

          <div className="entering-content">
            <div className="entering-avatar">
              {account?.avatar ? (
                <img src={account.avatar} alt={account.fullName} />
              ) : (
                <span>{account?.fullName.charAt(0).toUpperCase()}</span>
              )}
            </div>

            <p>Preparing your workspace</p>
            <h1>Welcome, {account?.fullName}</h1>
            <span>Loading your personal application archive...</span>
          </div>
        </section>
      )}

      {step === "dashboard" && (
        <section className="page dashboard-page">
          <header className="dashboard-header">
            <div className="profile-summary">
              <div className="dashboard-avatar">
                {account?.avatar ? (
                  <img src={account.avatar} alt={account.fullName} />
                ) : (
                  <span>{account?.fullName.charAt(0).toUpperCase()}</span>
                )}
              </div>

              <div>
                <span>ApplyTrack Dashboard</span>
                <h1>{account?.fullName}</h1>
                <p>
                  {account?.title} · {account?.location}
                </p>
              </div>
            </div>

            <div className="dashboard-actions">
              <button className="secondary-button" onClick={handleLogout}>
                Logout
              </button>

              <button className="danger-button" onClick={handleResetAccount}>
                Reset Account
              </button>
            </div>
          </header>

          <section className="stats-grid">
            <div className="stat-card">
              <span>Total Applications</span>
              <strong>0</strong>
            </div>

            <div className="stat-card">
              <span>Active Process</span>
              <strong>0</strong>
            </div>

            <div className="stat-card">
              <span>Offers</span>
              <strong>0</strong>
            </div>

            <div className="stat-card">
              <span>Rejected</span>
              <strong>0</strong>
            </div>
          </section>

          <section className="empty-state">
            <h2>Your application archive is empty.</h2>
            <p>
              Next step: we will add the application form here. You will be able
              to save company name, position, work type, salary expectation,
              offered salary, benefits, job location, source, link, notes and status.
            </p>

            <button className="primary-button">Add First Application</button>
          </section>

          <footer className="app-footer">
            ApplyTrack — Profile-based job application archive powered by React,
            TypeScript and localStorage.
          </footer>
        </section>
      )}
    </main>
  )
}

export default App