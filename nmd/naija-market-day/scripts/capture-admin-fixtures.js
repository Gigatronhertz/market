// Records the admin screens' API responses into public/demo/api-fixtures.json, which the admin
// panel shows when the live API is down. Run against a local server with demo data:
//   DATA_DIR=/tmp/nmd-data ADMIN_EMAIL=admin@demo.test ADMIN_PASSWORD=demo-admin-pass npx next start -p 3131
//   node scripts/capture-admin-fixtures.js public/demo/api-fixtures.json
// Requires Playwright and a Chromium build (set executablePath below if needed).
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://localhost:3131';
const OUT = process.argv[2];
const PAGES = ['/admin','/admin/reports','/admin/markets','/admin/markets/new','/admin/markets/1','/admin/applications','/admin/applications/unfinished','/admin/applications/1','/admin/booths?market=1','/admin/guests?market=1','/admin/checkin','/admin/payments','/admin/directory?market=1','/admin/marketplace','/admin/messaging','/admin/banners','/admin/content','/admin/users','/admin/users/1','/admin/activity','/admin/settings'];
const TABS = ['Events','Inquiries','Subscribers','Blog','Sponsors','Resources','Gallery','Outbox','Templates','Attendance','Lookup','Bulk','Waitlist','Users'];
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const login = await ctx.request.post(BASE + '/api/auth/login', { data: { email: 'admin@demo.test', password: process.env.ADMIN_PW || 'demo-admin-pass', portal: 'staff' } });
  console.log('login', login.status());
  const store = {};
  const page = await ctx.newPage();
  page.on('response', async (r) => {
    const u = new URL(r.url());
    if (!u.pathname.startsWith('/api/') || r.request().method() !== 'GET' || !r.ok()) return;
    const key = u.pathname.slice(4) + u.search;
    if (store[key] !== undefined) return;
    try { store[key] = await r.json(); } catch {}
  });
  for (const p of PAGES) {
    try {
      await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(1500);
      for (const t of TABS) {
        const btn = page.getByRole('button', { name: t, exact: false }).first();
        if (await btn.count()) { await btn.click({ timeout: 1000 }).catch(() => {}); await page.waitForTimeout(400); }
      }
      console.log('ok', p, Object.keys(store).length);
    } catch (e) { console.log('fail', p, e.message.split('\n')[0]); }
  }
  fs.writeFileSync(OUT, JSON.stringify(store));
  console.log('keys', Object.keys(store).length, Object.keys(store).join('\n'));
  await browser.close();
})();
