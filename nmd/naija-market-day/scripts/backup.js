'use strict';
// Manual backup (GEN-05). The server also backs up daily when BACKUP_DIR is set.
// Usage: node scripts/backup.js [backup-dir]
const { runBackup } = require('../server/backup');

console.log('backup written:', runBackup(process.argv[2]));
