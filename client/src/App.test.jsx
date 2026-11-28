import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'

const fallbackTitles = [
  'Alluri Seetha Rama Raju',
  'Inventory Manager',
  'Practice Coding',
  'Aarogya Drishti for Visually Impaired Users',
  'Student Grade Portal',
  'Aarogya Drishti',
]

const contactStatuses = [
  [400, 'Please check your name, email, and message, then try again.'],
  [413, 'Your message is too large. Please shorten it and try again.'],
  [429, 'Too many messages were sent. Please wait a little before trying again.'],
  [500, 'We could not save your message. Please try again.'],
  [503, 'The contact service is temporarily unavailable. Please try again later.'],
]

function useFailedProjectsFetch() {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('API unavailable')))
}

async function fillContactForm(user) {
  await user.type(screen.getByRole('textbox', { name: 'Your name' }), 'Chandra Petla')
  await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'chandra@example.com')
  await user.type(screen.getByRole('textbox', { name: 'Your message' }), 'Please get in touch.')
}

describe('Portfolio client', () => {
  beforeEach(() => {
    useFailedProjectsFetch()
  })

  it('(T-02) exposes in-page navigation links', () => {
    render(<App />)
    const navigation = screen.getByRole('navigation', { name: 'Main navigation' })

    for (const [label, href] of [
      ['About', '#about'],
      ['Skills', '#skills'],
      ['Journey', '#journey'],
      ['Projects', '#projects'],
      ['Achievements', '#achievements'],
      ['Contact', '#contact'],
    ]) {
      expect(within(navigation).getByRole('link', { name: label })).toHaveAttribute('href', href)
    }
  })

  it('(T-05) keeps all fallback projects when the projects request fails', async () => {
    render(<App />)

    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled())
    for (const title of fallbackTitles) {
      expect(screen.getByRole('heading', { name: title, level: 3 })).toBeInTheDocument()
    }
    expect(screen.getByText('A web experience for practicing coding on larger-scale projects.')).toBeInTheDocument()
  })

  it('keeps the résumé control disabled until a PDF is configured', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: /Download résumé \(PDF pending\)/i })).toBeDisabled()
    expect(screen.getByText('Add a verified résumé PDF to enable this download.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/chandrasekhar-petla-402675437/',
    )
    expect(screen.getByRole('link', { name: /github\.com\/petlachandrasekhar/i })).toHaveAttribute(
      'href',
      'https://github.com/petlachandrasekhar',
    )
  })

  it('switches between sunset and night themes', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem('portfolio-theme', 'sky')
    render(<App />)

    expect(document.documentElement.dataset.theme).toBe('sky')
    await user.click(screen.getByRole('button', { name: 'Switch to sunset theme' }))
    expect(document.documentElement.dataset.theme).toBe('sunset')
    await user.click(screen.getByRole('button', { name: 'Switch to night theme' }))
    expect(document.documentElement.dataset.theme).toBe('night')
    await user.click(screen.getByRole('button', { name: 'Switch to sky theme' }))
    expect(document.documentElement.dataset.theme).toBe('sky')
  })

  it('uses the original night theme when no preference has been saved', () => {
    window.localStorage.removeItem('portfolio-theme')
    render(<App />)

    expect(document.documentElement.dataset.theme).toBe('night')
  })

  it("renders Chandrasekhar Petla's supplied profile photo", () => {
    const { container } = render(<App />)
    expect(screen.getByRole('img', { name: 'Portrait of Chandrasekhar Petla' })).toHaveAttribute(
      'src',
      expect.stringContaining('profile.jpg'),
    )
    expect(container.querySelector('.hero-portrait-image')).toHaveAttribute(
      'src',
      expect.stringContaining('profile.jpg'),
    )
  })

  it('links the MERN-ITDA project to its live deployment', async () => {
    render(<App />)

    expect(await screen.findByRole('link', { name: 'Open Alluri Seetha Rama Raju live site' })).toHaveAttribute(
      'href',
      'https://mern-itda.onrender.com',
    )
    expect(screen.getByText('A personal portfolio about Alluri Seetha Rama Raju, showcasing skills, projects, and experience.')).toBeInTheDocument()
  })

  it('links Inventory Manager to its live deployment', async () => {
    render(<App />)

    expect(await screen.findByRole('link', { name: 'Open Inventory Manager live site' })).toHaveAttribute(
      'href',
      'https://inventory-manager-1-22kl.onrender.com',
    )
  })

  it('links the visually impaired users project to its live deployment', async () => {
    render(<App />)

    expect(await screen.findByRole('link', {
      name: 'Open Aarogya Drishti for Visually Impaired Users live site',
    })).toHaveAttribute(
      'href',
      'https://companion-app-for-visually-impaired-n9tp.onrender.com',
    )
  })

  it('links Aarogya Drishti to its live deployment and GitHub repository', async () => {
    render(<App />)
    const title = await screen.findByRole('heading', { name: 'Aarogya Drishti', level: 3 })
    const card = title.closest('article')

    expect(within(card).getByRole('link', { name: 'Open Aarogya Drishti live site' })).toHaveAttribute(
      'href',
      'https://aarogya-frontend-8jkx.onrender.com/',
    )
    expect(within(card).getByRole('link', { name: 'View Aarogya Drishti source on GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/petlachandrasekhar/aarogya.git',
    )
  })

  it('adds the GitHub profile link to every project card', async () => {
    render(<App />)
    const profileLinks = await screen.findAllByRole('link', { name: 'Visit GitHub profile' })

    expect(profileLinks).toHaveLength(fallbackTitles.length)
    for (const link of profileLinks) {
      expect(link).toHaveAttribute('href', 'https://github.com/petlachandrasekhar')
    }
  })

  it('shows the supplied profile details, achievements, and certificate', async () => {
    render(<App />)

    expect(screen.getByText('Aspiring Full-Stack Developer')).toBeInTheDocument()
    expect(screen.getByText('Intermediate (MPC), E.M.RS College · 2018–2020 · CGPA 8.2')).toBeInTheDocument()
    expect(screen.getByText('AAROHAN AI Fellowship Hackathon')).toBeInTheDocument()
    expect(screen.getByText(/earned 4th place/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'HTML certificate from Fynity Innovations' })).toHaveAttribute(
      'src',
      'https://api.careerezi.com/api/public/certificates/ad28dce992284fafa21c4686658f7d51.webp?w=480',
    )
  })

  it('links the Node.js and MongoDB course certificates to their PDFs', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Server-side Programming with Node.js for Beginners' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View Node.js course certificate PDF' })).toHaveAttribute(
      'href',
      '/certificates/server-side-programming-nodejs.pdf',
    )
    expect(screen.getByRole('heading', { name: 'Learning MongoDB' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View MongoDB course certificate PDF' })).toHaveAttribute(
      'href',
      '/certificates/learning-mongodb.pdf',
    )
    const nodeCard = screen.getByRole('heading', { name: 'Server-side Programming with Node.js for Beginners' }).closest('article')
    const mongoCard = screen.getByRole('heading', { name: 'Learning MongoDB' }).closest('article')
    expect(nodeCard).toHaveTextContent('Infosys Springboard · November 19, 2026')
    expect(nodeCard).toHaveTextContent(/foundational knowledge of server-side programming/)
    expect(mongoCard).toHaveTextContent('Infosys Springboard · November 21, 2026')
    expect(mongoCard).toHaveTextContent(/foundational knowledge of MongoDB/)
  })

  it('shows the education and learning timeline from the supplied journey', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Intermediate (MPC)' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'MERN Stack Development' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'AAROHAN AI Fellowship' })).toBeInTheDocument()

    await user.click(screen.getByText('Intermediate (MPC)'))
    expect(screen.getByText('E.M.RS College · 2018–2020 · CGPA 8.2')).toBeVisible()
  })

  it('(T-07) marks all contact fields required and does not submit an empty form', async () => {
    const user = userEvent.setup()
    render(<App />)

    const name = screen.getByRole('textbox', { name: 'Your name' })
    const email = screen.getByRole('textbox', { name: 'Email address' })
    const message = screen.getByRole('textbox', { name: 'Your message' })

    expect(name).toBeRequired()
    expect(email).toBeRequired()
    expect(message).toBeRequired()
    expect(name.closest('form').checkValidity()).toBe(false)

    await user.click(screen.getByRole('button', { name: 'Send a message' }))
    expect(globalThis.fetch.mock.calls.some(([url]) => String(url).endsWith('/api/contact'))).toBe(false)
  })

  it.each(contactStatuses)('(T-07) shows the correct message for HTTP %i', async (status, expectedMessage) => {
    globalThis.fetch.mockImplementation((url) => {
      if (String(url).endsWith('/api/projects')) return Promise.reject(new Error('API unavailable'))
      return Promise.resolve({ ok: false, status })
    })
    const user = userEvent.setup()
    render(<App />)
    await fillContactForm(user)
    await user.click(screen.getByRole('button', { name: 'Send a message' }))

    expect(await screen.findByText(expectedMessage)).toBeInTheDocument()
  })

  it('(T-07) reports success and clears contact fields after a 201 response', async () => {
    globalThis.fetch.mockImplementation((url) => {
      if (String(url).endsWith('/api/projects')) return Promise.reject(new Error('API unavailable'))
      return Promise.resolve({ ok: true, status: 201 })
    })
    const user = userEvent.setup()
    render(<App />)
    await fillContactForm(user)
    await user.click(screen.getByRole('button', { name: 'Send a message' }))

    expect(await screen.findByText('Message sent successfully. Thank you!')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveValue('')
    expect(screen.getByRole('textbox', { name: 'Email address' })).toHaveValue('')
    expect(screen.getByRole('textbox', { name: 'Your message' })).toHaveValue('')

    const contactRequest = globalThis.fetch.mock.calls.find(([url]) => String(url).endsWith('/api/contact'))
    expect(JSON.parse(contactRequest[1].body).website).toBe('')
  })
})
