'use strict';
// Daily database backup (GEN-05). A consistent copy is written with VACUUM INTO and backups older than
// BACKUP_KEEP_DAYS (default 14) are removed. The scheduler runs this once a day when BACKUP_DIR is set.

const fs = require('fs');
const path = require('path');
const db = require('./db');

const DAY = 86400000;

function backupDir(override) {
  return override || process.env.BACKUP_DIR || path.join(path.dirname(db.DB_FILE), 'backups');
}

function listBackups(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.startsWith('nmd-') && f.endsWith('.sqlite'))
    .map((f) => ({ file: path.join(dir, f), mtime: fs.statSync(path.join(dir, f)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
}

function runBackup(override) {
  const dir = backupDir(override);
  fs.mkdirSync(dir, { recursive: true });
  db.init();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const target = path.join(dir, `nmd-${stamp}.sqlite`);
  db.conn().exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
  const keepDays = Number(process.env.BACKUP_KEEP_DAYS || 14);
  const cutoff = Date.now() - keepDays * DAY;
  for (const b of listBackups(dir)) if (b.mtime < cutoff) fs.unlinkSync(b.file);
  return target;
}

// Scheduler hook: back up when BACKUP_DIR is set and the newest backup is more than a day old.
function backupIfDue(now = Date.now()) {
  if (!process.env.BACKUP_DIR) return { status: 'off' };
  const dir = backupDir();
  const newest = listBackups(dir)[0];
  if (newest && now - newest.mtime < DAY) return { status: 'current', file: newest.file };
  return { status: 'written', file: runBackup() };
}

module.exports = { runBackup, backupIfDue, listBackups, backupDir };
