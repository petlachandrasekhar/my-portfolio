import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import AdminApp from './AdminApp.jsx'

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

describe('Admin dashboard', () => {
  it('authenticates and loads the protected dashboard using its session cookie', async () => {
    const fetchMock = vi.fn(async (url) => {
      if (String(url).endsWith('/session')) return jsonResponse(401, { error: 'Authentication required.' })
      if (String(url).endsWith('/login')) return jsonResponse(200, { authenticated: true })
      if (String(url).endsWith('/projects')) return jsonResponse(200, [])
      if (String(url).endsWith('/contacts')) return jsonResponse(200, [])
      throw new Error(`Unexpected request: ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<AdminApp />)

    await user.type(await screen.findByLabelText('Email address'), 'admin@example.com')
    await user.type(screen.getByLabelText('Password'), 'secret-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Portfolio dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Contact messages' })).toBeInTheDocument()
    const loginCall = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/login'))
    expect(loginCall[1].credentials).toBe('include')
    expect(JSON.parse(loginCall[1].body)).toEqual({
      email: 'admin@example.com',
      password: 'secret-password',
    })
  })
})
