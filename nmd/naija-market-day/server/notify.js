'use strict';
// Notifications: template rendering, the outbox, in-app bell items and SMS gating.
//
// Emails and SMS are written to the `outbox` table. Email is sent through Resend when RESEND_API_KEY is set
// (see deliver below); otherwise rows stay "logged" and the admin Messaging > Outbox screen shows what would be sent.

const db = require('./db');
const { nowIso, HttpError } = require('./util');

const APP_URL = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');

function appUrl(path) {
  return APP_URL + (path.startsWith('/') ? path : '/' + path);
}

function render(text, vars) {
  return String(text || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => (vars[k] == null ? '' : String(vars[k])));
}

function firstName(name, email) {
  const n = String(name || '').trim().split(/\s+/)[0];
  return n || String(email || '').split('@')[0] || 'there';
}

function getTemplate(key) {
  return db.get('SELECT * FROM notification_templates WHERE key = ?', key);
}

// Email sending (GEN-02). With RESEND_API_KEY set, email goes out through Resend and the
// outbox row is marked sent or failed. Without it, emails stay "logged" so the admin
// Messaging > Outbox screen still shows exactly what would be sent. MAIL_FROM is the sender
// address on the client domain, for example "Naija Market Day <hello@example.com>".
const RESEND_KEY = process.env.RESEND_API_KEY || '';
const MAIL_FROM = process.env.MAIL_FROM || 'Naija Market Day <onboarding@resend.dev>';

function setStatus(id, status) {
  db.run('UPDATE outbox SET status = ? WHERE id = ?', status, id);
}

function deliver(row) {
  if (row.channel !== 'email' || !RESEND_KEY) return 'logged';
  fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + RESEND_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: MAIL_FROM, to: [row.to_address], subject: row.subject || '(no subject)', text: row.body || '' }),
  })
    .then((r) => setStatus(row.id, r.ok ? 'sent' : 'failed'))
    .catch((err) => {
      console.error('[email] send failed', row.id, err && err.message);
      setStatus(row.id, 'failed');
    });
  return 'sending';
}

function queue({ channel = 'email', to, subject = '', body, templateKey = null }) {
  if (!to) return null;
  if (channel === 'sms' && !db.getSetting('sms_enabled', false)) {
    throw new HttpError(409, 'SMS is not enabled yet (open question 8). Turn it on in Settings once the client confirms.');
  }
  const info = db.run(
    'INSERT INTO outbox (channel, to_address, subject, body, template_key, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    channel,
    to,
    subject,
    body,
    templateKey,
    'logged',
    nowIso()
  );
  const row = db.get('SELECT * FROM outbox WHERE id = ?', info.lastInsertRowid);
  const status = deliver(row);
  if (status !== 'logged') db.run('UPDATE outbox SET status = ? WHERE id = ?', status, row.id);
  return row.id;
}

// Send a system template to an address. `vars` fills the {{placeholders}}.
function sendTemplate(key, to, vars = {}, options = {}) {
  const t = getTemplate(key);
  if (!t) throw new Error('Missing notification template: ' + key);
  if (!t.active) return null;
  const full = { first_name: firstName(vars.name, to), link_base: APP_URL, ...vars };
  return queue({
    channel: options.channel || 'email',
    to,
    subject: render(t.subject, full),
    body: render(t.body, full),
    templateKey: key,
  });
}

function userByEmail(email) {
  return db.get('SELECT * FROM users WHERE email = ? COLLATE NOCASE', email);
}

// Email a person and, if they have an account, also drop an item in their bell.
function notifyEmail(email, key, vars = {}, bell = null) {
  sendTemplate(key, email, vars);
  const user = userByEmail(email);
  if (user && bell) addBell(user.id, bell.title, bell.body || '', bell.link || '');
}

function addBell(userId, title, body = '', link = '') {
  db.run(
    'INSERT INTO notifications (user_id, title, body, link, read, created_at) VALUES (?, ?, ?, ?, 0, ?)',
    userId,
    title,
    body,
    link,
    nowIso()
  );
}

module.exports = { appUrl, render, firstName, sendTemplate, queue, notifyEmail, addBell, userByEmail, getTemplate, APP_URL };
