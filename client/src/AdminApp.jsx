import { useEffect, useState } from 'react'
import { ArrowLeft, LogOut, Plus, Save, Trash2 } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const EMPTY_PROJECT = {
  id: '',
  number: '',
  title: '',
  category: '',
  description: '',
  stack: '',
  repo: '',
}

async function adminRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}/api/admin/${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  const data = response.status === 204 ? undefined : await response.json()
  if (!response.ok) {
    const error = new Error(data?.error || 'Admin request failed.')
    error.status = response.status
    throw error
  }
  return data
}

function projectDraft(project) {
  return { ...project, stack: project.stack.join(', ') }
}

function AdminApp() {
  const [access, setAccess] = useState('checking')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [projects, setProjects] = useState([])
  const [contacts, setContacts] = useState([])
  const [draft, setDraft] = useState(EMPTY_PROJECT)
  const [editingId, setEditingId] = useState('')
  const [message, setMessage] = useState('')
  const [messageIsError, setMessageIsError] = useState(false)

  async function loadDashboard() {
    const [projectList, contactList] = await Promise.all([
      adminRequest('projects'),
      adminRequest('contacts'),
    ])
    setProjects(projectList)
    setContacts(contactList)
    setAccess('ready')
  }

  useEffect(() => {
    let active = true
    adminRequest('session')
      .then(() => Promise.all([adminRequest('projects'), adminRequest('contacts')]))
      .then(([projectList, contactList]) => {
        if (!active) return
        setProjects(projectList)
        setContacts(contactList)
        setAccess('ready')
      })
      .catch((error) => {
        if (!active) return
        if (error.status === 401) {
          setAccess('login')
        } else {
          setAccess('login')
          setMessage(error.message)
          setMessageIsError(true)
        }
      })
    return () => { active = false }
  }, [])

  async function handleLogin(event) {
    event.preventDefault()
    setMessage('')
    try {
      await adminRequest('login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      await loadDashboard()
      setPassword('')
      setMessage('Signed in successfully.')
      setMessageIsError(false)
    } catch (error) {
      setMessage(error.message)
      setMessageIsError(true)
    }
  }

  async function handleLogout() {
    try {
      await adminRequest('logout', { method: 'POST' })
      setAccess('login')
      setProjects([])
      setContacts([])
      setMessage('You have been signed out.')
      setMessageIsError(false)
    } catch (error) {
      setMessage(error.message)
      setMessageIsError(true)
    }
  }

  function updateDraft(event) {
    const { name, value } = event.target
    setDraft((current) => ({ ...current, [name]: value }))
  }

  async function saveProject(event) {
    event.preventDefault()
    const project = {
      ...draft,
      stack: draft.stack.split(',').map((item) => item.trim()).filter(Boolean),
    }
    try {
      const saved = await adminRequest(
        editingId ? `projects/${encodeURIComponent(editingId)}` : 'projects',
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify(project),
        },
      )
      setProjects((current) => {
        const remaining = current.filter((item) => item.id !== editingId && item.id !== saved.id)
        return [...remaining, saved].sort((a, b) => a.number.localeCompare(b.number))
      })
      setDraft(EMPTY_PROJECT)
      setEditingId('')
      setMessage(editingId ? 'Project updated.' : 'Project created.')
      setMessageIsError(false)
    } catch (error) {
      setMessage(error.message)
      setMessageIsError(true)
    }
  }

  async function deleteProject(id) {
    try {
      await adminRequest(`projects/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setProjects((current) => current.filter((project) => project.id !== id))
      if (editingId === id) {
        setDraft(EMPTY_PROJECT)
        setEditingId('')
      }
      setMessage('Project deleted.')
      setMessageIsError(false)
    } catch (error) {
      setMessage(error.message)
      setMessageIsError(true)
    }
  }

  async function deleteContact(id) {
    try {
      await adminRequest(`contacts/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setContacts((current) => current.filter((contact) => contact.id !== id))
      setMessage('Contact message deleted.')
      setMessageIsError(false)
    } catch (error) {
      setMessage(error.message)
      setMessageIsError(true)
    }
  }

  if (access === 'checking') {
    return <main className="admin-page"><p role="status">Checking admin session...</p></main>
  }

  if (access === 'login') {
    return (
      <main className="admin-page">
        <div className="admin-shell">
          <a className="admin-back-link" href="/"><ArrowLeft size={16} /> Portfolio</a>
          <section className="admin-panel">
            <p className="section-kicker">PRIVATE AREA</p>
            <h1>Admin sign in</h1>
            <p className="admin-intro">Sign in with the administrator account configured on the server.</p>
            <form className="admin-form" onSubmit={handleLogin}>
              <label>
                <span>Email address</span>
                <input type="email" autoComplete="username" required maxLength="254" value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
              <label>
                <span>Password</span>
                <input type="password" autoComplete="current-password" required maxLength="200" value={password} onChange={(event) => setPassword(event.target.value)} />
              </label>
              <button className="button button-primary" type="submit">Sign in</button>
            </form>
            {message && <p className={`admin-message${messageIsError ? ' is-error' : ''}`} role="status">{message}</p>}
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <header className="admin-header">
          <div>
            <a className="admin-back-link" href="/"><ArrowLeft size={16} /> Portfolio</a>
            <h1>Portfolio dashboard</h1>
          </div>
          <button className="button button-secondary" type="button" onClick={handleLogout}>
            <LogOut size={15} /> Sign out
          </button>
        </header>
        {message && <p className={`admin-message${messageIsError ? ' is-error' : ''}`} role="status">{message}</p>}

        <section className="admin-panel" aria-labelledby="admin-projects-title">
          <div className="admin-section-heading">
            <div><p className="section-kicker">CONTENT</p><h2 id="admin-projects-title">Projects</h2></div>
          </div>
          <form className="admin-form admin-project-form" onSubmit={saveProject}>
            {[
              ['id', 'Project ID', 'e.g. inventory-manager'],
              ['number', 'Number', 'e.g. 07'],
              ['title', 'Title', 'Project title'],
              ['category', 'Category', 'Project category'],
              ['repo', 'GitHub repository', 'repository-name'],
            ].map(([name, label, placeholder]) => (
              <label key={name}>
                <span>{label}</span>
                <input name={name} required maxLength={name === 'id' ? 80 : 100} placeholder={placeholder} value={draft[name]} onChange={updateDraft} />
              </label>
            ))}
            <label className="admin-wide">
              <span>Description</span>
              <textarea name="description" rows="3" required maxLength="1000" value={draft.description} onChange={updateDraft} />
            </label>
            <label className="admin-wide">
              <span>Stack tags (comma separated)</span>
              <input name="stack" required placeholder="React, Node.js, MongoDB" value={draft.stack} onChange={updateDraft} />
            </label>
            <div className="admin-form-actions admin-wide">
              <button className="button button-primary" type="submit">
                {editingId ? <Save size={15} /> : <Plus size={15} />}
                {editingId ? 'Save project' : 'Add project'}
              </button>
              {editingId && <button className="button button-secondary" type="button" onClick={() => { setEditingId(''); setDraft(EMPTY_PROJECT) }}>Cancel edit</button>}
            </div>
          </form>
          <div className="admin-project-list">
            {projects.map((project) => (
              <article className="admin-list-item" key={project.id}>
                <div><span className="admin-project-number">{project.number}</span><strong>{project.title}</strong><small>{project.repo}</small></div>
                <div className="admin-item-actions">
                  <button type="button" className="admin-text-button" onClick={() => { setDraft(projectDraft(project)); setEditingId(project.id) }}>Edit</button>
                  <button type="button" className="admin-icon-button" aria-label={`Delete ${project.title}`} onClick={() => deleteProject(project.id)}><Trash2 size={16} /></button>
                </div>
              </article>
            ))}
            {!projects.length && <p className="admin-empty">No projects yet. Seed the default list or add one above.</p>}
          </div>
        </section>

        <section className="admin-panel" aria-labelledby="admin-contacts-title">
          <p className="section-kicker">INBOX</p>
          <h2 id="admin-contacts-title">Contact messages</h2>
          <div className="admin-contact-list">
            {contacts.map((contact) => (
              <article className="admin-contact-item" key={contact.id}>
                <div className="admin-contact-heading">
                  <div><h3>{contact.name}</h3><a href={`mailto:${contact.email}`}>{contact.email}</a></div>
                  <button type="button" className="admin-icon-button" aria-label={`Delete message from ${contact.name}`} onClick={() => deleteContact(contact.id)}><Trash2 size={16} /></button>
                </div>
                <p>{contact.message}</p>
                <time dateTime={contact.createdAt}>{new Date(contact.createdAt).toLocaleString()}</time>
              </article>
            ))}
            {!contacts.length && <p className="admin-empty">No contact messages to show.</p>}
          </div>
        </section>
      </div>
    </main>
  )
}

export default AdminApp
