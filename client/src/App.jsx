import React, { lazy, Suspense, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Atom,
  Braces,
  Check,
  ChevronDown,
  CloudSun,
  Code2,
  Database,
  GraduationCap,
  GitBranch,
  Github,
  FileDown,
  Linkedin,
  Lightbulb,
  Mail,
  Menu,
  Moon,
  MoveUpRight,
  Paintbrush,
  Server,
  Send,
  Sparkles,
  Sun,
  UserRound,
  Workflow,
  X,
} from 'lucide-react'

const Scene = lazy(() => import('./components/Scene.jsx'))
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000"
const resumeCandidate = import.meta.env.VITE_RESUME_URL || ''
const RESUME_URL = resumeCandidate.startsWith('/') && !resumeCandidate.startsWith('//')
  ? resumeCandidate
  : ''
const publicEmail = import.meta.env.VITE_PUBLIC_EMAIL?.trim() || ''
const PUBLIC_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(publicEmail) ? publicEmail : ''
const LINKEDIN_PROFILE = (() => {
  try {
    const url = new URL(import.meta.env.VITE_LINKEDIN_URL || 'https://www.linkedin.com/in/chandrasekhar-petla-402675437/')
    return url.protocol === 'https:' &&
      ['linkedin.com', 'www.linkedin.com'].includes(url.hostname) &&
      url.pathname !== '/'
      ? url.href
      : ''
  } catch {
    return ''
  }
})()
const EMPTY_CONTACT = { name: '', email: '', message: '', website: '' }
const THEME_ORDER = ['sky', 'sunset', 'night']
const profileImages = import.meta.glob('./assets/profile.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
})
const PROFILE_IMAGE = profileImages['./assets/profile.jpg']

function Reveal({ children, className, delay = 0, amount = 0.15 }) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    )
  } catch {
    return false
  }
}

const skills = [
  { icon: Database, title: 'MongoDB', category: 'DATABASE' },
  { icon: Workflow, title: 'Express.js', category: 'BACKEND' },
  { icon: Atom, title: 'React.js', category: 'FRONTEND' },
  { icon: Server, title: 'Node.js', category: 'BACKEND' },
  { icon: Braces, title: 'JavaScript', category: 'LANGUAGE' },
  { icon: Code2, title: 'HTML5', category: 'FRONTEND' },
  { icon: Paintbrush, title: 'CSS3', category: 'FRONTEND' },
  { icon: Code2, title: 'Python', category: 'LANGUAGE' },
  { icon: Database, title: 'SQL', category: 'DATABASE' },
  { icon: GitBranch, title: 'Git & GitHub', category: 'TOOLS' },
  { icon: Code2, title: 'Visual Studio Code', category: 'TOOLS' },
  { icon: Sparkles, title: 'Antigravity', category: 'AI TOOL' },
]

const FALLBACK_PROJECTS = [
  {
    repo: 'MERN-ITDA',
    category: 'FULL-STACK APPLICATION',
    title: 'Alluri Seetha Rama Raju',
    // TODO: verify wording
    description: 'A personal portfolio about Alluri Seetha Rama Raju, showcasing skills, projects, and experience.',
    stack: ['MongoDB', 'Express', 'React', 'Node.js'],
  },
  {
    repo: 'inventory-manager',
    category: 'INVENTORY MANAGEMENT',
    title: 'Inventory Manager',
    // TODO: verify wording
    description: 'A practical inventory tool for organizing products and tracking stock.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB'],
  },
  {
    repo: 'ITDA',
    category: 'WEB APPLICATION',
    title: 'Practice Coding',
    // TODO: verify wording
    description: 'A web experience for practicing coding on larger-scale projects.',
    stack: ['JavaScript', 'React', 'CSS3'],
  },
  {
    repo: 'companion-app-for-visually-impaired-users',
    category: 'ACCESSIBILITY · HEALTHCARE',
    title: 'Aarogya Drishti for Visually Impaired Users',
    description: 'Team of 2 · Full-stack developer · Sep–Oct 2026. An accessible oral-health platform with voice commands, screen-reader support, speech-to-text, text-to-speech, an AI voice assistant, and access to specialists.',
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'HTML5', 'CSS3', 'JavaScript'],
  },
  {
    repo: 'student-grade-portal',
    category: 'EDUCATION',
    title: 'Student Grade Portal',
    // TODO: verify wording
    description: 'A full-stack student portal for viewing grades and academic results.',
    stack: ['React', 'Express', 'MongoDB'],
  },
  {
    repo: 'aarogya',
    category: 'HEALTHCARE',
    title: 'Aarogya Drishti',
    // TODO: verify wording
    description: 'An AI-assisted oral-health screening platform that helps users understand symptoms, precautions, and available care.',
    stack: ['JavaScript', 'React', 'CSS3'],
  },
]

const navigation = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Journey', href: '#journey' },
  { label: 'Projects', href: '#projects' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'Contact', href: '#contact' },
]

function Header({ theme, onThemeChange }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  const nextTheme = THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length]

  return (
    <header className="site-header">
      <div className="header-inner section-shell">
        <a className="wordmark" href="#home" aria-label="CP. Chandrasekhar Petla, home" onClick={closeMenu}>
          CP<span>.</span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav
          className={menuOpen ? 'main-nav is-open' : 'main-nav'}
          id="primary-navigation"
          aria-label="Main navigation"
        >
          {navigation.map(({ label, href }) => (
            <a key={href} href={href} onClick={closeMenu}>{label}</a>
          ))}
        </nav>
        <button
          className="theme-toggle"
          type="button"
          aria-label={`Switch to ${nextTheme} theme`}
          title={`${nextTheme[0].toUpperCase()}${nextTheme.slice(1)} theme`}
          onClick={onThemeChange}
        >
          {nextTheme === 'sky' ? <CloudSun size={17} /> : nextTheme === 'sunset' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  )
}

function App() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem('portfolio-theme')
    return THEME_ORDER.includes(savedTheme) ? savedTheme : 'night'
  })
  const [projects, setProjects] = useState(FALLBACK_PROJECTS)
  const [contact, setContact] = useState(EMPTY_CONTACT)
  const [formState, setFormState] = useState('idle')
  const [formMessage, setFormMessage] = useState('')
  const [profileImageAvailable, setProfileImageAvailable] = useState(Boolean(PROFILE_IMAGE))
  const [webglAvailable, setWebglAvailable] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('portfolio-theme', theme)
  }, [theme])

  useEffect(() => {
    if (!supportsWebGL()) return undefined

    if ('requestIdleCallback' in window) {
      const idleHandle = window.requestIdleCallback(() => setWebglAvailable(true), { timeout: 1500 })
      return () => window.cancelIdleCallback(idleHandle)
    }

    const timeoutHandle = window.setTimeout(() => setWebglAvailable(true), 500)
    return () => window.clearTimeout(timeoutHandle)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    fetch(`${API_BASE}/api/projects`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Projects request failed.')
        return response.json()
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setProjects(data)
      })
      .catch(() => {})

    return () => controller.abort()
  }, [])

  function handleContactChange(event) {
    const { name, value } = event.target
    setContact((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormState('sending')
    setFormMessage('')

    try {
      const response = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contact),
      })

      if (!response.ok) {
        const messages = {
          400: 'Please check your name, email, and message, then try again.',
          413: 'Your message is too large. Please shorten it and try again.',
          429: 'Too many messages were sent. Please wait a little before trying again.',
          503: 'The contact service is temporarily unavailable. Please try again later.',
          500: 'We could not save your message. Please try again.',
        }
        setFormState('error')
        setFormMessage(messages[response.status] || 'Unable to send your message. Please try again.')
        return
      }

      setContact(EMPTY_CONTACT)
      setFormState('success')
      setFormMessage('Message sent successfully. Thank you!')
    } catch {
      setFormState('error')
      setFormMessage('Could not connect to the contact service. Please try again later.')
    }
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header
        theme={theme}
        onThemeChange={() => setTheme((current) => THEME_ORDER[(THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length])}
      />

      <main id="main-content" tabIndex="-1">
        <section className="hero section-shell" id="home" aria-labelledby="home-title">
          <div className="hero-copy">
            <Reveal className="eyebrow">
              <span className="status-dot" /> OPEN TO INTERNSHIPS &amp; FULL-TIME
            </Reveal>
            <Reveal delay={0.08}>
              <h1 id="home-title">
                Hi, I&apos;m
                <br />
                <span className="gradient-text">Chandrasekhar Petla</span>
              </h1>
            </Reveal>
            <Reveal className="hero-summary" delay={0.16}>
              <span className="hero-role">Aspiring Full-Stack Developer</span>
              <span className="hero-description">
                I build responsive, user-friendly applications and solve real-world problems with technology.
              </span>
            </Reveal>
            <Reveal className="hero-actions" delay={0.24}>
              <a className="button button-primary" href="#projects">
                View Projects <ArrowUpRight size={16} />
              </a>
              <a className="button button-secondary" href="#contact">
                Contact Me <ArrowUpRight size={16} />
              </a>
            </Reveal>
            <Reveal className="resume-action" delay={0.26}>
              {RESUME_URL ? (
                <a className="text-link" href={RESUME_URL} download>
                  <FileDown size={16} /> Download résumé (PDF)
                </a>
              ) : (
                <button className="text-link resume-pending" type="button" disabled aria-describedby="resume-note">
                  <FileDown size={16} /> Download résumé (PDF pending)
                </button>
              )}
              {!RESUME_URL && <span id="resume-note">Add a verified résumé PDF to enable this download.</span>}
            </Reveal>
            <Reveal className="hero-github" delay={0.28}>
              <a href="https://github.com/petlachandrasekhar" target="_blank" rel="noreferrer">
                <Github size={16} /> github.com/petlachandrasekhar
              </a>
            </Reveal>
            <Reveal className="hero-meta" delay={0.32}>
              <span>VISAKHAPATNAM, ANDHRA PRADESH</span>
              <span className="meta-divider" />
              <span>MERN STACK · PYTHON</span>
            </Reveal>
          </div>
          <div className="hero-art" aria-hidden="true">
            {webglAvailable ? (
              <Suspense fallback={<div className="scene-fallback" />}>
                <Scene reducedMotion={Boolean(reducedMotion)} theme={theme} />
              </Suspense>
            ) : <div className="scene-fallback" />}
            <div className="hero-portrait-orb">
              <img
                className="hero-portrait-image"
                src={PROFILE_IMAGE}
                alt=""
                loading="eager"
                decoding="async"
                fetchpriority="high"
              />
            </div>
            <div className="orb-label label-top">CREATIVE<br />DEVELOPMENT</div>
            <div className="orb-label label-bottom"><span>01</span> DIGITAL CRAFT</div>
            <div className="orbit-caption">DESIGN <span>×</span> ENGINEERING</div>
          </div>
          <a href="#about" className="scroll-cue" aria-label="Scroll to explore, about section">
            <span>SCROLL TO EXPLORE</span>
            <ArrowDown size={14} />
          </a>
          <div className="hero-index">01 <span>/</span> 06</div>
        </section>

        <section className="intro-section section-shell" id="about" aria-labelledby="about-title">
          <Reveal className="section-kicker">
            <span>01</span> A LITTLE ABOUT ME
          </Reveal>
          <div className="intro-grid">
            <Reveal className="profile-visual">
              <div className="profile-frame">
                {profileImageAvailable ? (
                  <img
                    className="profile-image"
                    src={PROFILE_IMAGE}
                    alt="Portrait of Chandrasekhar Petla"
                    loading="lazy"
                    decoding="async"
                    onError={() => setProfileImageAvailable(false)}
                  />
                ) : (
                  <div className="profile-placeholder" role="img" aria-label="Profile photo unavailable">
                    <UserRound size={60} strokeWidth={1} />
                    <span>PROFILE PHOTO</span>
                  </div>
                )}
              </div>
            </Reveal>
            <Reveal className="intro-copy">
              <h2 id="about-title">
                Building useful things.
                <br />
                <span className="muted-heading">Learning every day.</span>
              </h2>
              <p>
                I&apos;m an aspiring Full-Stack Developer passionate about building responsive,
                user-friendly web applications and solving real-world problems through technology.
              </p>
              <p>
                I work with HTML, CSS, JavaScript, React, Node.js, Express, MongoDB, Python, and SQL.
                I enjoy developing full-stack applications, working with REST APIs, and managing databases.
              </p>
              <p>
                My projects include an AI-assisted oral-health screening platform and a Student Grade Portal.
                I&apos;m continuing to improve my coding, problem-solving, and teamwork skills while looking
                for internship and full-time opportunities.
              </p>
              <div className="profile-facts">
                <div><span>EDUCATION</span> Intermediate (MPC), E.M.RS College · 2018–2020 · CGPA 8.2</div>
                <div><span>LANGUAGES</span> Telugu · English</div>
                <div><span>CAREEREZI</span> @sekhar</div>
              </div>
              <a className="inline-link" href="#skills">
                Explore my approach <ArrowDownRight size={16} />
              </a>
            </Reveal>
          </div>
          <div className="profile-stats" aria-label="CareerEzi profile statistics">
            <div><strong>17</strong><span>Problems solved</span></div>
            <div><strong>1</strong><span>Certificate</span></div>
            <div><strong>1,100</strong><span>Career points</span></div>
            <div><strong>3d</strong><span>Longest streak</span></div>
          </div>
        </section>

        <section className="capabilities-section section-shell" id="skills" aria-labelledby="skills-title">
          <div className="section-heading">
            <Reveal className="section-kicker">
              <span>02</span> WHAT I BRING
            </Reveal>
            <Reveal>
              <h2 id="skills-title">
                Tools for thoughtful,
                <br /><span className="muted-heading">full-stack work.</span>
              </h2>
            </Reveal>
          </div>
          <div className="skill-grid">
            {skills.map(({ icon: Icon, title, category }, index) => (
              <Reveal
                className="skill-card-reveal"
                key={title}
                amount={0.3}
                delay={index * 0.1}
              >
                <article className="skill-card glass-card">
                  <div className="skill-card-top"><span className="skill-icon"><Icon size={22} strokeWidth={1.7} /></span><span>0{index + 1}</span></div>
                  <h3>{title}</h3>
                  <p>{category}</p>
                  <div className="card-rule" />
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal className="focus-row glass-card">
            <div className="focus-heading">
              <Sparkles size={17} />
              <span>Current focus</span>
            </div>
            <div className="focus-items">
              <span>MERN stack</span>
              <span>Python &amp; SQL</span>
              <span>Open to internships &amp; full-time</span>
            </div>
          </Reveal>
          <Reveal className="statement glass-card">
            <Sparkles size={18} />
            <p>Good software should feel <span>simple</span> — even when the work behind it isn&apos;t.</p>
          </Reveal>
        </section>

        <section className="journey-section section-shell" id="journey" aria-labelledby="journey-title">
          <div className="journey-copy">
            <Reveal className="section-kicker">
              <span>03</span> MY JOURNEY
            </Reveal>
            <Reveal>
              <h2 id="journey-title">
                Different roots.
                <br /><span className="gradient-text">New direction.</span>
              </h2>
              <p>
                My learning journey is shaped by curiosity, practice, and a willingness to start
                somewhere new.
              </p>
            </Reveal>
          </div>
          <div className="journey-timeline">
            <Reveal className="journey-item">
              <div className="journey-marker" aria-hidden="true"><GraduationCap size={17} /></div>
              <details className="journey-card glass-card">
                <summary>
                  <div>
                    <span className="journey-category">EDUCATION</span>
                    <h3>Intermediate (MPC)</h3>
                    <p>Visakhapatnam</p>
                  </div>
                  <ChevronDown className="journey-chevron" size={16} aria-hidden="true" />
                </summary>
                <div className="journey-details">
                  E.M.RS College · 2018–2020 · CGPA 8.2
                </div>
              </details>
            </Reveal>
            <Reveal className="journey-item" delay={0.08}>
              <div className="journey-marker" aria-hidden="true"><Code2 size={17} /></div>
              <details className="journey-card glass-card">
                <summary>
                  <div>
                    <span className="journey-category">HANDS-ON LEARNING</span>
                    <h3>MERN Stack Development</h3>
                    <p>Learning by building</p>
                  </div>
                  <ChevronDown className="journey-chevron" size={16} aria-hidden="true" />
                </summary>
                <div className="journey-details">
                  Practicing full-stack development with MongoDB, Express.js, React.js, and Node.js,
                  alongside Python, SQL, and project-based learning.
                </div>
              </details>
            </Reveal>
            <Reveal className="journey-item" delay={0.16}>
              <div className="journey-marker" aria-hidden="true"><Lightbulb size={17} /></div>
              <details className="journey-card glass-card">
                <summary>
                  <div>
                    <span className="journey-category">EXPERIENCE &amp; TRAINING</span>
                    <h3>AAROHAN AI Fellowship</h3>
                    <p>2026 · 3-day hackathon · 4th place</p>
                  </div>
                  <ChevronDown className="journey-chevron" size={16} aria-hidden="true" />
                </summary>
                <div className="journey-details">
                  A practical learning experience with ITDA Paderu and Fynity Innovations LLP,
                  including debugging, React and GitHub challenges, and building an application
                  with AI-assisted tools.
                </div>
              </details>
            </Reveal>
          </div>
        </section>

        <section className="projects-section section-shell" id="projects" aria-labelledby="projects-title">
          <div className="section-heading">
            <Reveal className="section-kicker">
              <span>04</span> SELECTED WORK
            </Reveal>
            <Reveal>
              <h2 id="projects-title">
                A few things
                <br /><span className="muted-heading">I&apos;ve been building.</span>
              </h2>
            </Reveal>
          </div>
          <div className="project-grid">
            {projects.map(({ repo, category, title, description, stack }, index) => (
              <Reveal
                className="project-card-reveal"
                key={repo}
                amount={0.2}
                delay={(index % 3) * 0.08}
              >
                <article className="project-card glass-card">
                  <div className="project-card-top">
                    <span className="project-number">0{index + 1}</span>
                    <div className="project-links">
                      <a
                        className="project-source"
                        href={
                          repo === 'MERN-ITDA'
                            ? 'https://mern-itda.onrender.com'
                            : repo === 'aarogya'
                              ? 'https://github.com/petlachandrasekhar/aarogya.git'
                              : `https://github.com/petlachandrasekhar/${repo}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        aria-label={repo === 'MERN-ITDA' ? `Open ${title} live site` : `View ${title} source on GitHub`}
                      >
                        {repo === 'MERN-ITDA' ? <>Live <ArrowUpRight size={14} /></> : <><Github size={16} /> Source <ArrowUpRight size={14} /></>}
                      </a>
                      {repo === 'aarogya' && (
                        <a
                          className="project-source"
                          href="https://aarogya-frontend-8jkx.onrender.com/"
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${title} live site`}
                        >
                          Live <ArrowUpRight size={14} />
                        </a>
                      )}
                      {repo === 'inventory-manager' && (
                        <a
                          className="project-source"
                          href="https://inventory-manager-1-22kl.onrender.com"
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${title} live site`}
                        >
                          Live <ArrowUpRight size={14} />
                        </a>
                      )}
                      {repo === 'companion-app-for-visually-impaired-users' && (
                        <a
                          className="project-source"
                          href="https://companion-app-for-visually-impaired-n9tp.onrender.com"
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${title} live site`}
                        >
                          Live <ArrowUpRight size={14} />
                        </a>
                      )}
                      {repo === 'student-grade-portal' && (
                        <a
                          className="project-source"
                          href="https://student-grade-portal-frontend.onrender.com"
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${title} live site`}
                        >
                          Live <ArrowUpRight size={14} />
                        </a>
                      )}
                      <a
                        className="project-source"
                        href="https://github.com/petlachandrasekhar"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Visit GitHub profile"
                      >
                        <Github size={16} /> GitHub <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>
                  <p className="project-category">{category}</p>
                  <h3>{title}</h3>
                  <p className="project-description">{description}</p>
                  <div className="project-tags">
                    {stack.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="achievements-section section-shell" id="achievements" aria-labelledby="achievements-title">
          <div className="section-heading">
            <Reveal className="section-kicker">
              <span>05</span> RECOGNITION &amp; LEARNING
            </Reveal>
            <Reveal>
              <h2 id="achievements-title">
                Progress through
                <br /><span className="muted-heading">practice and teamwork.</span>
              </h2>
            </Reveal>
          </div>
          <div className="achievement-grid">
            <Reveal>
              <article className="project-card glass-card achievement-card">
                <p className="project-category">COURSE CERTIFICATE · NOV 19, 2026</p>
                <h3>Server-side Programming with Node.js for Beginners</h3>
                <p className="project-description">
                  <strong>Completed</strong><br />
                  Infosys Springboard · November 19, 2026
                  <br /><br />
                  Successfully completed the Server-side Programming with Node.js for Beginners
                  course offered by Infosys Springboard. Gained foundational knowledge of
                  server-side programming, Node.js concepts, backend development, and building
                  server-side applications.
                </p>
                <a
                  className="certificate-pdf-link"
                  href="/certificates/server-side-programming-nodejs.pdf"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="View Node.js course certificate PDF"
                >
                  <FileDown size={15} /> View certificate (PDF) <ArrowUpRight size={14} />
                </a>
              </article>
            </Reveal>
            <Reveal delay={0.04}>
              <article className="project-card glass-card achievement-card">
                <p className="project-category">COURSE CERTIFICATE · NOV 21, 2026</p>
                <h3>Learning MongoDB</h3>
                <p className="project-description">
                  <strong>Completed</strong><br />
                  Infosys Springboard · November 21, 2026
                  <br /><br />
                  Successfully completed the Learning MongoDB course offered by Infosys Springboard.
                  Developed foundational knowledge of MongoDB, NoSQL database concepts,
                  document-based data storage, database management, and handling data in modern
                  applications.
                </p>
                <a
                  className="certificate-pdf-link"
                  href="/certificates/learning-mongodb.pdf"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="View MongoDB course certificate PDF"
                >
                  <FileDown size={15} /> View certificate (PDF) <ArrowUpRight size={14} />
                </a>
              </article>
            </Reveal>
            <Reveal>
              <article className="project-card glass-card achievement-card">
                <p className="project-category">HACKATHON · ITDA PADERU · SEP 2026</p>
                <h3>AAROHAN AI Fellowship Hackathon</h3>
                <p className="project-description">
                  Completed the 3-day AAROHAN AI Fellowship Hackathon with Fynity Innovations LLP and earned 4th place.
                  Activities included debugging HTML, CSS, JavaScript, and React; React and GitHub challenges; and
                  building an application with AI-assisted tools.
                </p>
                <div className="project-tags">
                  <span>4th Place</span><span>React</span><span>Git &amp; GitHub</span><span>Teamwork</span>
                </div>
              </article>
            </Reveal>
            <Reveal delay={0.08}>
              <article className="project-card glass-card achievement-card">
                <p className="project-category">VERIFIED CERTIFICATE · NOV 2026</p>
                <h3>HTML · Fynity Innovations</h3>
                <p className="project-description">One HTML certificate, verified through CareerEzi.</p>
                <a
                  className="certificate-link"
                  href="https://api.careerezi.com/api/public/certificates/ad28dce992284fafa21c4686658f7d51.webp?w=480"
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    className="certificate-image"
                    src="https://api.careerezi.com/api/public/certificates/ad28dce992284fafa21c4686658f7d51.webp?w=480"
                    alt="HTML certificate from Fynity Innovations"
                    loading="lazy"
                  />
                  <span>View certificate <ArrowUpRight size={14} /></span>
                </a>
              </article>
            </Reveal>
          </div>
        </section>

        <section className="contact-section section-shell" id="contact" aria-labelledby="contact-title">
          <div className="contact-orb" aria-hidden="true" />
          <div className="contact-content">
            <Reveal className="section-kicker">
              <span>06</span> HAVE A PROJECT IN MIND?
            </Reveal>
            <Reveal>
              <h2 id="contact-title">
                Let&apos;s make
                <br />something <span className="gradient-text">matter.</span>
              </h2>
            </Reveal>
            <Reveal className="contact-lede">
              Have an idea, an opportunity, or just want to say hello? I&apos;d love to hear from you.
            </Reveal>
            <Reveal className="contact-form-reveal">
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="honeypot-field" aria-hidden="true">
                  <label htmlFor="contact-website">Leave this field empty</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    autoComplete="off"
                    tabIndex="-1"
                    value={contact.website}
                    onChange={handleContactChange}
                  />
                </div>
                <label>
                  <span>Your name</span>
                  <input name="name" type="text" placeholder="How should I call you?" required maxLength="80" value={contact.name} onChange={handleContactChange} />
                </label>
                <label>
                  <span>Email address</span>
                  <input name="email" type="email" placeholder="you@example.com" required maxLength="120" value={contact.email} onChange={handleContactChange} />
                </label>
                <label className="message-field">
                  <span>Your message</span>
                  <textarea name="message" rows="3" placeholder="Tell me a little about it..." required maxLength="2000" value={contact.message} onChange={handleContactChange} />
                </label>
                <div className="form-footer">
                  <p className={`form-status${formState === 'error' ? ' is-error' : ''}`} aria-live="polite">
                    {formState === 'success' && <Check size={14} />}
                    {formMessage}
                  </p>
                  <button className="button button-primary" type="submit" disabled={formState === 'sending'}>
                    {formState === 'sending' ? 'Sending...' : 'Send a message'}
                    {formState === 'sending' ? <span className="sending-dot" /> : <Send size={15} />}
                  </button>
                </div>
              </form>
              <p className="contact-privacy-note">
                I collect your name, email, and message to respond to your inquiry. If the contact database is connected, your message is stored so I can follow up.
              </p>
            </Reveal>
          </div>
          <div className="contact-aside">
            <span className="aside-label">THE NEXT STEP</span>
            <span className="aside-line" />
            <ArrowRight size={18} />
          </div>
        </section>
      </main>

      <footer className="site-footer section-shell">
        <a className="wordmark footer-mark" href="#home">CP<span>.</span></a>
        <p>Designed &amp; built with intention.<br /><span>© {new Date().getFullYear()} Chandrasekhar Petla</span></p>
        <div className="footer-verified-links" aria-label="Verified contact links">
          <span className="aside-label">VERIFIED LINKS</span>
          {PUBLIC_EMAIL
            ? <a href={`mailto:${PUBLIC_EMAIL}`}><Mail size={15} /> Email</a>
            : <span className="verified-placeholder">Email placeholder — not configured</span>}
          {LINKEDIN_PROFILE
            ? <a href={LINKEDIN_PROFILE} target="_blank" rel="noreferrer"><Linkedin size={15} /> LinkedIn</a>
            : <span className="verified-placeholder">LinkedIn placeholder — URL not verified</span>}
        </div>
        <div className="social-links">
          <a href="https://github.com/petlachandrasekhar" target="_blank" rel="noreferrer" aria-label="GitHub">
            <Github size={17} />
          </a>
          <a href="#home" aria-label="Back to top"><MoveUpRight size={16} /></a>
        </div>
      </footer>
    </>
  )
}

export default App
