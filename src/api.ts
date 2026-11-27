import { fetchAuthSession } from 'aws-amplify/auth';

const BASE: string = import.meta.env.VITE_API_URL;

export async function getToken() {
  const { tokens } = await fetchAuthSession();
  return tokens?.idToken?.toString() ?? '';
}

export async function api(path: string, options: RequestInit = {}) {
  const r = await fetch(`${BASE.replace(/\/$/, '')}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: await getToken(),
      ...(options.headers ?? {}),
    },
  });
  if (!r.ok) throw new Error(`${r.status}: ${(await r.json().catch(() => ({}))).erro ?? 'erro'}`);
  return r.status === 204 ? null : r.json();
}