/**
 * Nexus API client
 * ─────────────────
 * Thin wrapper around fetch that:
 *  • Always sends credentials (httpOnly cookie)
 *  • Sets Content-Type: application/json
 *  • Throws an Error with the server's error message on non-2xx responses
 */

async function request<T>(
  method: string,
  url: string,
  body?: unknown,
): Promise<T> {
  const options: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  };

  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? 'Request failed');
  }

  return data as T;
}

export const api = {
  get:    <T = unknown>(url: string)               => request<T>('GET',    url),
  post:   <T = unknown>(url: string, body: unknown) => request<T>('POST',   url, body),
  put:    <T = unknown>(url: string, body: unknown) => request<T>('PUT',    url, body),
  delete: <T = unknown>(url: string)               => request<T>('DELETE', url),
};
