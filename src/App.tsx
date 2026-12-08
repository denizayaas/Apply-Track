import ProfileWorkspace from './Profile'
import Tracker from './Tracker'

export default function App() {
  const params = new URLSearchParams(window.location.search)
  let personal = params.get('workspace') === 'personal'
  if (!personal && !params.has('demo')) {
    try {
      personal = localStorage.getItem('applytrack_session') === 'true'
    } catch {
      /* The sample works without a saved session. */
    }
  }
  return personal ? <ProfileWorkspace /> : <Tracker />
}
