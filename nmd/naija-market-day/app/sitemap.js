import { serverGet } from '@/lib/server-api';
import { APP_URL } from '@/lib/app-url';

export const dynamic = 'force-dynamic';

// Sitemap of every public page (WEB-35).
export default async function sitemap() {
  const base = APP_URL;
  const fixed = ['', '/markets', '/past-markets', '/directory', '/market-square', '/open-store', '/news', '/events', '/resources', '/contact', '/about', '/terms'];
  const markets = (await serverGet('/markets')) || [];
  const posts = (await serverGet('/blog')) || [];
  return [
    ...fixed.map((p) => ({ url: base + p, changeFrequency: 'weekly' })),
    ...markets.map((m) => ({ url: base + '/markets/' + m.id, changeFrequency: 'weekly' })),
    ...posts.map((p) => ({ url: base + '/news/' + p.slug, changeFrequency: 'monthly' })),
  ];
}
