const GITHUB_API = 'https://api.github.com'
const CACHE_DURATION_MS = 15 * 60 * 1000
const OWNER = 'petlachandrasekhar'

export function createGithubMetadataService({
  fetchImpl = globalThis.fetch,
  getToken = () => process.env.GITHUB_TOKEN,
  cacheDurationMs = CACHE_DURATION_MS,
  now = () => Date.now(),
} = {}) {
  let cache
  let pending

  async function getJson(url) {
    const headers = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'chandrasekhar-portfolio',
      'X-GitHub-Api-Version': '2022-11-28',
    }
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`

    try {
      const response = await fetchImpl(url, {
        headers,
        signal: AbortSignal.timeout(8000),
      })
      if (!response.ok) {
        const error = new Error('GitHub metadata request failed.')
        const rateLimited = response.status === 429 ||
          (response.status === 403 && (
            response.headers.get('x-ratelimit-remaining') === '0' ||
            response.headers.get('retry-after') !== null
          ))
        if (rateLimited) {
          error.status = 429
          error.publicMessage = 'GitHub rate limit reached. Please try again later.'
          const resetAt = Number(response.headers.get('x-ratelimit-reset'))
          const retryAfter = Number(response.headers.get('retry-after'))
          error.retryAfter = retryAfter || (resetAt ? Math.max(1, resetAt - Math.floor(now() / 1000)) : undefined)
        } else {
          error.status = 502
          error.publicMessage = 'GitHub repository metadata is temporarily unavailable.'
        }
        throw error
      }
      return await response.json()
    } catch (error) {
      if (!error.status) {
        error.status = 502
        error.publicMessage = 'GitHub repository metadata is temporarily unavailable.'
      }
      throw error
    }
  }

  async function load(projects) {
    return Promise.all(projects.map(async ({ id, repo }) => {
      const base = `${GITHUB_API}/repos/${OWNER}/${encodeURIComponent(repo)}`
      const [repository, languages] = await Promise.all([
        getJson(base),
        getJson(`${base}/languages`),
      ])
      return {
        id,
        repo,
        stars: repository.stargazers_count,
        languages: Object.keys(languages),
        updatedAt: repository.updated_at,
      }
    }))
  }

  return {
    async getProjects(projects) {
      const key = JSON.stringify(projects.map(({ id, repo }) => [id, repo]))
      if (cache && cache.key === key && cache.expiresAt > now()) return cache.data
      if (pending && pending.key === key) return pending.promise

      const promise = load(projects)
        .then((data) => {
          cache = { key, data, expiresAt: now() + cacheDurationMs }
          return data
        })
        .finally(() => {
          if (pending && pending.promise === promise) pending = undefined
        })
      pending = { key, promise }
      return promise
    },
  }
}
