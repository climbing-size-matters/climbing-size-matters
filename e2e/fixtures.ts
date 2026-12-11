// Loads the built extension into Chromium.
// See https://playwright.dev/docs/chrome-extensions
import {
  test as base,
  chromium,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import path from 'path';

const pathToExtension = path.resolve('dist/chrome-mv3');

// A saved copy of this route page, with its scripts removed
const routeUrl = 'https://www.mountainproject.com/route/105732422/epinephrine';
const routePagePath = path.resolve('e2e/pages/epinephrine.html');

export const test = base.extend<{
  context: BrowserContext;
  extensionId: string;
  popup: Page;
  routePage: Page;
}>({
  // Playwright requires the destructuring pattern, even when empty
  // eslint-disable-next-line no-empty-pattern
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext('', {
      // the bundled Chromium; branded Chrome ignores --load-extension
      channel: 'chromium',
      args: [
        `--disable-extensions-except=${pathToExtension}`,
        `--load-extension=${pathToExtension}`,
      ],
    });
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    let [serviceWorker] = context.serviceWorkers();
    if (!serviceWorker)
      serviceWorker = await context.waitForEvent('serviceworker');
    // chrome-extension://<id>/background.js
    await use(new URL(serviceWorker.url()).host);
  },
  // The popup, opened in a tab. Fails the test on any console error.
  popup: async ({ context, extensionId }, use) => {
    const page = await context.newPage();
    // Chrome caps popups at 600px tall
    await page.setViewportSize({ width: 800, height: 600 });
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`chrome-extension://${extensionId}/popup.html`);
    await use(page);
    expect(errors).toEqual([]);
  },
  // The saved route page, opened in a tab at its real URL so the content
  // script runs on it. Every other request is blocked, so it runs offline
  routePage: async ({ context }, use) => {
    await context.route(/^https?:\/\//, (route) =>
      route.request().url() === routeUrl
        ? route.fulfill({ path: routePagePath, contentType: 'text/html' })
        : route.abort()
    );
    const page = await context.newPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(routeUrl);
    await use(page);
  },
});

export const expect = test.expect;
