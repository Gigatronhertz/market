import { inject } from 'light-my-request';
import { loadApi } from './load-api';

// When the API runs as its own service (API_URL set), server-rendered pages read it over HTTP.
// Otherwise the API runs inside this app and is called directly, with no network hop.
const API_URL = (process.env.API_URL || '').replace(/\/$/, '');

// Server-side reads for pages that render on the server.
// A failed read returns null, so the page still renders and shows its empty state.
export async function serverGet(path) {
  try {
    if (API_URL) {
      const res = await fetch(API_URL + '/api' + path, { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    }
    const res = await inject(loadApi(), { method: 'GET', url: '/api' + path });
    if (res.statusCode >= 400) return null;
    return JSON.parse(res.payload);
  } catch (err) {
    console.error('[serverGet]', path, err);
    return null;
  }
}
