'use strict';
// Site pictures the admin can change (hero, upcoming market cards, homepage bands, About and News pages).
// Each picture is saved in the database as a data URL and served as a plain image file from
// /api/site-images/:id/file, so pages link to a small URL instead of carrying the whole picture.
// A slot with no pictures uploaded keeps the built-in design photo, so nothing on the site goes blank.

const crypto = require('crypto');
const db = require('./db');
const { HttpError, int, str, nowIso } = require('./util');

// key: [most pictures allowed]. Labels and the built-in photos live in lib/site-images.js on the web side.
const SLOTS = {
  hero: 6,         // homepage hero frame; several pictures take turns with the next-market card
  stops: 8,        // upcoming market cards, used when a market has no flyer of its own
  about: 1,        // homepage "About us" photo
  food: 1,         // homepage food band
  sell: 1,         // homepage "For vendors" band
  about_page: 1,   // top of the About page
  news_feature: 1, // featured story picture on the News page
};

const IMAGE_RE = /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/;
const MAX_LEN = 8 * 1024 * 1024; // about 6 MB of picture once decoded

function checkImage(dataUrl) {
  const v = String(dataUrl || '');
  if (!IMAGE_RE.test(v)) throw new HttpError(400, 'Upload a picture (PNG, JPG, WEBP, GIF or SVG).');
  if (v.length > MAX_LEN) throw new HttpError(400, 'That picture is too large (6 MB max).');
  return v;
}

// Short fingerprint of the picture, added to its URL so browsers fetch a replaced picture straight away.
function version(dataUrl) {
  return crypto.createHash('sha1').update(String(dataUrl || '')).digest('hex').slice(0, 10);
}

function view(row) {
  return { id: row.id, slot: row.slot, alt: row.alt, sort_order: row.sort_order, updated_at: row.updated_at, url: `/api/site-images/${row.id}/file?v=${version(row.image_url)}` };
}

function list() {
  return db.all('SELECT * FROM site_images ORDER BY slot, sort_order, id').map(view);
}

// Public: { hero: [{ url, alt }], stops: [...] } for the slots that have uploaded pictures.
function publicMap() {
  const out = {};
  for (const row of db.all('SELECT * FROM site_images ORDER BY slot, sort_order, id')) {
    if (!SLOTS[row.slot]) continue;
    (out[row.slot] = out[row.slot] || []).push({ url: view(row).url, alt: row.alt });
  }
  return out;
}

function add(actor, body) {
  const slot = String(body.slot || '');
  if (!SLOTS[slot]) throw new HttpError(400, 'Pick where the picture goes.');
  const image = checkImage(body.image_url);
  const count = db.get('SELECT COUNT(*) AS n FROM site_images WHERE slot = ?', slot).n;
  if (SLOTS[slot] === 1 && count) {
    // Single-picture places: a new upload replaces the old one.
    const row = db.get('SELECT id FROM site_images WHERE slot = ?', slot);
    return update(actor, row.id, { image_url: image, alt: body.alt });
  }
  if (count >= SLOTS[slot]) throw new HttpError(400, `This place holds up to ${SLOTS[slot]} pictures. Remove one first.`);
  const last = db.get('SELECT MAX(sort_order) AS m FROM site_images WHERE slot = ?', slot).m;
  const info = db.run(
    'INSERT INTO site_images (slot, image_url, alt, sort_order, updated_at) VALUES (?, ?, ?, ?, ?)',
    slot, image, str(body.alt, 200), (last == null ? -1 : last) + 1, nowIso()
  );
  logActivity(actor, 'site_image.added', slot);
  return view(db.get('SELECT * FROM site_images WHERE id = ?', info.lastInsertRowid));
}

function update(actor, id, body) {
  const row = db.get('SELECT * FROM site_images WHERE id = ?', int(id));
  if (!row) throw new HttpError(404, 'That picture was not found.');
  if (body.move === 'up' || body.move === 'down') {
    const siblings = db.all('SELECT id, sort_order FROM site_images WHERE slot = ? ORDER BY sort_order, id', row.slot);
    const i = siblings.findIndex((s) => s.id === row.id);
    const j = body.move === 'up' ? i - 1 : i + 1;
    if (j >= 0 && j < siblings.length) {
      db.tx(() => {
        siblings.forEach((s, k) => db.run('UPDATE site_images SET sort_order = ? WHERE id = ?', k, s.id));
        db.run('UPDATE site_images SET sort_order = ? WHERE id = ?', j, siblings[i].id);
        db.run('UPDATE site_images SET sort_order = ? WHERE id = ?', i, siblings[j].id);
      });
    }
  }
  if (body.image_url) db.run('UPDATE site_images SET image_url = ?, updated_at = ? WHERE id = ?', checkImage(body.image_url), nowIso(), row.id);
  if (body.alt !== undefined) db.run('UPDATE site_images SET alt = ? WHERE id = ?', str(body.alt, 200), row.id);
  if (body.image_url) logActivity(actor, 'site_image.replaced', row.slot);
  return view(db.get('SELECT * FROM site_images WHERE id = ?', row.id));
}

function remove(actor, id) {
  const row = db.get('SELECT slot FROM site_images WHERE id = ?', int(id));
  if (!row) throw new HttpError(404, 'That picture was not found.');
  db.run('DELETE FROM site_images WHERE id = ?', int(id));
  logActivity(actor, 'site_image.removed', row.slot);
  return { ok: true };
}

// Turns a stored data URL into { type, body } for sending as an image file.
function decode(dataUrl) {
  const m = /^data:(image\/[a-z0-9.+-]+);base64,(.*)$/s.exec(String(dataUrl || ''));
  if (!m) return null;
  return { type: m[1], body: Buffer.from(m[2], 'base64') };
}

// Sends a stored picture. Replaced pictures get a new ?v= in their URL, so long caching is safe.
function sendImage(res, dataUrl) {
  const file = decode(dataUrl);
  if (!file) throw new HttpError(404, 'That picture was not found.');
  res.set('Content-Type', file.type);
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  if (file.type === 'image/svg+xml') res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
  res.set('X-Content-Type-Options', 'nosniff');
  res.send(file.body);
}

function fileRow(id) {
  return db.get('SELECT image_url FROM site_images WHERE id = ?', int(id));
}

function logActivity(actor, action, detail) {
  db.run('INSERT INTO activity (actor_id, action, detail, created_at) VALUES (?, ?, ?, ?)', actor ? actor.id : null, action, detail, nowIso());
}

module.exports = { SLOTS, list, publicMap, add, update, remove, fileRow, sendImage, version, IMAGE_RE };
