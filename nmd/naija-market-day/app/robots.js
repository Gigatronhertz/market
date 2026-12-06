import { APP_URL } from '@/lib/app-url';

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/admin/', '/vendor', '/vendor/', '/buyer', '/buyer/', '/api/'] }],
    sitemap: APP_URL + '/sitemap.xml',
  };
}
