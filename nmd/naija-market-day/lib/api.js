// Browser-side client for the API. Every call goes through /api on the same site.
import { DEMO_PATH, loadFixtures, markDemo } from './demo-mode';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function liveCall(path, { method, body, token }) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) headers['x-apply-token'] = token;
  let res;
  try {
    res = await fetch('/api' + path, {
      method,
      headers,
      credentials: 'same-origin',
      body: method === 'GET' ? undefined : JSON.stringify(body || {}),
    });
  } catch {
    throw new ApiError(0, 'You appear to be offline. Check your connection and try again.');
  }
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) throw new ApiError(res.status, (data && data.error) || `Something went wrong (${res.status}).`);
  return data;
}

// Sample answer for an admin call when the live API is down. Returns undefined when there is none.
async function demoAnswer(path, method) {
  const fixtures = await loadFixtures();
  if (method !== 'GET') {
    // Writes are not saved in demo mode; the screen still shows its success message.
    if (path === '/auth/login') return fixtures['/auth/me'];
    return { ok: true, demo: true };
  }
  return fixtures[path];
}

export async function api(path, { method = 'GET', body, token } = {}) {
  try {
    return await liveCall(path, { method, body, token });
  } catch (err) {
    const serverDown = !(err instanceof ApiError) || err.status === 0 || err.status >= 500;
    if (!serverDown || !DEMO_PATH.test(path)) throw err;
    const answer = await demoAnswer(path, method);
    if (answer === undefined) throw err;
    markDemo();
    return answer;
  }
}
