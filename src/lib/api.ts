export async function api<T = Record<string, unknown>>(path: string, body?: unknown, method = body ? 'POST' : 'GET'): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' },
    body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
  }).catch(() => null)
  const data = res ? await res.json().catch(() => null) : null
  if (!res?.ok || !data) throw new Error(data?.error ?? 'Could not reach CleanCheck. Check your connection and try again.')
  return data as T
}

export const formValues = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Record<string, string>
