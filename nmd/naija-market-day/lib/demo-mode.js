// Demo fallback for the admin panel. When the live API is unreachable (server error or offline),
// admin screens show sample data recorded in /demo/api-fixtures.json instead, and changes are not saved.
// The fixtures are only fetched when the live API fails, so a working backend is never affected.

let active = false;
const listeners = new Set();
let fixturesPromise = null;

export function isDemoActive() {
  return active;
}

export function markDemo() {
  if (active) return;
  active = true;
  listeners.forEach((fn) => fn(true));
}

export function onDemoChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function loadFixtures() {
  if (!fixturesPromise) {
    fixturesPromise = fetch('/demo/api-fixtures.json')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return fixturesPromise;
}

// Only admin screens and their login use the fallback. Vendor and buyer flows never do.
export const DEMO_PATH = /^\/(admin|auth\/(me|login|logout))(\/|\?|$)/;
