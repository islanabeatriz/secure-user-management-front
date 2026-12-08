import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, getCurrentUser, login, register, setUnauthorizedListener } from './api'
import { getToken, saveSession } from './session'

const user = { id: 1, email: 'ana@example.com', name: 'Ana', role: 'USER', balance: '10.50' }

function jsonResponse(status: number, body: unknown) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
  setUnauthorizedListener(null)
})

describe('api', () => {
  it('logs in, stores the token and loads the current user', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, { accessToken: 'tok', tokenType: 'Bearer', expiresIn: 3600 }))
      .mockResolvedValueOnce(jsonResponse(200, user))
    vi.stubGlobal('fetch', fetchMock)

    const result = await login(' ana@example.com ', 'Senha1234')

    expect(result).toMatchObject({ id: 1, name: 'Ana', balance: 10.5 })
    expect(getToken()).toBe('tok')
    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/login')
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      email: 'ana@example.com',
      password: 'Senha1234',
    })
    expect(fetchMock.mock.calls[1][0]).toBe('/api/users/me')
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe('Bearer tok')
  })

  it('reports invalid credentials', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(401, { detail: 'Invalid' })))
    await expect(login('a@b.com', 'x')).rejects.toMatchObject({
      status: 401,
      message: 'E-mail ou senha inválidos.',
    })
    expect(getToken()).toBeNull()
  })

  it('reports an email that is already registered', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(409, {})))
    await expect(register('Ana', 'a@b.com', 'Senha1234')).rejects.toMatchObject({ status: 409 })
  })

  it('clears the session and notifies when the token is rejected', async () => {
    saveSession('expired', 3600)
    const listener = vi.fn()
    setUnauthorizedListener(listener)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(401, {})))

    await expect(getCurrentUser()).rejects.toBeInstanceOf(ApiError)
    expect(getToken()).toBeNull()
    expect(listener).toHaveBeenCalledOnce()
  })

  it('reports network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(login('a@b.com', 'x')).rejects.toMatchObject({ status: 0 })
  })
})

describe('session', () => {
  it('discards expired tokens', () => {
    saveSession('tok', -1)
    expect(getToken()).toBeNull()
  })
})
