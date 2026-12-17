const { test, expect } = require('@playwright/test');

test.use({ serviceWorkers: 'allow' });

async function controlled(page, baseURL) {
  await page.goto(baseURL);
  await page.waitForFunction(() => navigator.serviceWorker.controller?.scriptURL.endsWith('/sw.js') &&
    navigator.serviceWorker.controller.state === 'activated');
  expect(await page.evaluate(async () => (await navigator.serviceWorker.ready).scope)).toBe(baseURL);
}

test('Update entfernt nur alte Fuel-Caches und die bisherige Fuel-Registrierung', async ({page, baseURL}) => {
  await page.goto('/fixture/');
  await page.evaluate(async base => {
    for (const script of ['/fuel-calculator/sw.js', '/fixture/sw.js', base+'previous.js']) {
      const registration = await navigator.serviceWorker.register(script);
      const worker = registration.installing || registration.active;
      if (worker.state !== 'activated') await new Promise(resolve =>
        worker.addEventListener('statechange', () => { if (worker.state === 'activated') resolve(); }));
    }
    localStorage.setItem('fixture:state', 'keep');
    await caches.open('aviation-toolbox-fuel-calculator-v0');
    const foreign = await caches.open('fixture');
    await foreign.put(base+'manifest.webmanifest', new Response('foreign'));
  }, baseURL);
  await controlled(page, baseURL);
  await page.getByRole('button', {name: 'Reset', exact: true}).click();
  const result = await page.evaluate(async () => ({
    scopes: (await navigator.serviceWorker.getRegistrations()).map(r => new URL(r.scope).pathname).sort(),
    names: (await caches.keys()).sort(),
    state: localStorage.getItem('fixture:state'),
    manifest: (await (await fetch('./manifest.webmanifest')).json()).name,
    foreign: await (await (await caches.open('fixture')).match('./manifest.webmanifest')).text(),
    version: APP_VERSION
  }));
  expect(result.scopes).toEqual([new URL(baseURL).pathname, '/fixture/']);
  expect(result.names).toEqual(['aviation-toolbox-fuel-calculator-v'+result.version, 'fixture']);
  expect(result.state).toBe('keep');
  expect(result.manifest).toBe('Fuel Calculator');
  expect(result.foreign).toBe('foreign');
  await page.goto('/fixture/');
  expect(await page.evaluate(() => navigator.serviceWorker.controller.scriptURL)).toBe(new URL('/fixture/sw.js',baseURL).href);
});

test('HTTP 503 schützt die Offline-Kopie, Manifest und Icons bleiben verfügbar', async ({page, context, baseURL}) => {
  await controlled(page, baseURL);
  expect((await page.goto(baseURL+'?failure')).status()).toBe(200);
  await context.setOffline(true);
  expect((await page.goto(baseURL)).fromServiceWorker()).toBeTruthy();
  await expect(page.locator('h1')).toHaveText('Fuel Calculator');
  const sizes = await page.evaluate(async () => {
    const manifest = await (await fetch('./manifest.webmanifest')).json();
    const icons = [document.querySelector('link[rel=apple-touch-icon]').href, ...manifest.icons.map(i => i.src)];
    return Promise.all(icons.map(async src => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return [image.width, image.height];
    }));
  });
  expect(sizes).toEqual([[180,180],[192,192],[512,512]]);
});
