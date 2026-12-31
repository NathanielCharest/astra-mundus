// Neocities doesn't tell browsers how long to keep a page, so they can go on
// showing an old copy for weeks after the wiki changes. This asks the site
// whether each page (and the search list) has changed before showing it.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
	const { request } = event;
	const fresh = request.mode === 'navigate' || new URL(request.url).pathname === '/search.json';
	if (request.method !== 'GET' || !fresh) return;
	event.respondWith(fetch(new Request(request, { cache: 'no-cache' })).catch(() => fetch(request)));
});
