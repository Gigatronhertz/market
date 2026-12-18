// Site pictures the admin can change from Site content > Site pictures. Each place has the design's
// built-in photos; once the admin uploads pictures for a place, those are shown instead.
// The server keeps the same place keys and limits in server/site-images.js.

const U = (id, w = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export const SITE_IMAGE_SLOTS = [
  { key: 'hero', label: 'Homepage hero', where: 'The big framed picture at the top of the homepage. With more than one, they take turns with the next-market card.', max: 6,
    defaults: [U('1777065851469-71aef898a26f', 2000)] },
  { key: 'stops', label: 'Upcoming market cards', where: 'Shown on an upcoming market card when that market has no flyer. Set a market\u2019s own picture with its flyer in Markets.', max: 8,
    defaults: ['1774132008869-a82b2b7feba3', '1561070509-1eea70a5a7d3', '1650499311129-5dc75c1038e6', '1697203767647-8d7d171d6216'].map((id) => U(id)) },
  { key: 'about', label: 'Homepage: About us photo', where: 'The photo beside "A taste of home" on the homepage.', max: 1,
    defaults: [U('1660675133902-acd1b057f75d', 1200)] },
  { key: 'food', label: 'Homepage: food band', where: 'The food picture under "Come hungry".', max: 1,
    defaults: [U('1665332195309-9d75071138f0', 1400)] },
  { key: 'sell', label: 'Homepage: For vendors band', where: 'The picture beside "Bring your stall to Naija Market Day".', max: 1,
    defaults: [U('1769019401093-38f564d6408a', 1200)] },
  { key: 'about_page', label: 'About page: top picture', where: 'The framed picture at the top of the About page.', max: 1,
    defaults: ['https://naijamarketday.com/wp-content/uploads/2024/06/Naija-Market-Day-drone.jpg'] },
  { key: 'news_feature', label: 'News page: featured story', where: 'The picture on the featured story card at the top of the News page.', max: 1,
    defaults: [U('1777065851469-71aef898a26f', 1200)] },
];

const BY_KEY = Object.fromEntries(SITE_IMAGE_SLOTS.map((s) => [s.key, s]));

// The pictures to show for a place: the uploaded ones from GET /site-images, or the built-in ones.
export function siteImages(map, key) {
  const uploaded = map && Array.isArray(map[key]) ? map[key].map((i) => i.url).filter(Boolean) : [];
  return uploaded.length ? uploaded : (BY_KEY[key]?.defaults || []);
}

export function siteImage(map, key) {
  return siteImages(map, key)[0] || '';
}
