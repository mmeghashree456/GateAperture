export type Profile = { name: string; email: string }

export async function accountRequest<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const response = await fetch('/api/' + path, {
    method, cache: 'no-store',
    ...(data ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}),
  })
  const body = await response.json()
  if (!response.ok) throw new Error(body.error ?? 'GateAperture could not complete the request.')
  return body as T
}
