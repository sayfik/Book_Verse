import { auth } from './firebase';

export async function apiRequest<T>(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: unknown } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (auth.currentUser) {
    try {
      const token = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${token}`;
    } catch {
      // Proceed without token if unavailable
    }
  }

  const response = await fetch(path, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
    details?: string[];
  };

  if (!response.ok) {
    const detailText =
      Array.isArray(data.details) && data.details.length > 0
        ? ` (${data.details.join('; ')})`
        : '';
    throw new Error((data.error || `Request failed (${response.status})`) + detailText);
  }

  return data;
}
