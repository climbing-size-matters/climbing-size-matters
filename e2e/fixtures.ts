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

const routeUrl = 'https://www.mountainproject.com/route/105732422/epinephrine';
const forumUrl =
  'https://www.mountainproject.com/forum/topic/202787971/dmm-dragon-3-and-dragon-3-air';
const areaUrl = 'https://www.mountainproject.com/area/105833395/half-dome';

// Saved copies of these pages, with their scripts removed
const savedPages: Record<string, string> = {
  [routeUrl]: 'e2e/pages/route-epinephrine.html',
  [forumUrl]: 'e2e/pages/forum-dmm.html',
  [areaUrl]: 'e2e/pages/area-half-dome.html',
};

// Opens a saved page in a new tab at its real URL, so the content script
// runs on it
async function openSavedPage(context: BrowserContext, url: string) {
  const page = await context.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(url);
  return page;
}

export const test = base.extend<{
  context: BrowserContext;
  extensionId: string;
  popup: Page;
  routePage: Page;
  forumPage: Page;
  areaPage: Page;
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
    // Serve the saved pages and block every other request, so tests run
    // offline
    await context.route(/^https?:\/\//, (route) => {
      const savedPage = savedPages[route.request().url()];
      return savedPage
        ? route.fulfill({
            path: path.resolve(savedPage),
            contentType: 'text/html',
          })
        : route.abort();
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
  routePage: async ({ context }, use) => {
    await use(await openSavedPage(context, routeUrl));
  },
  forumPage: async ({ context }, use) => {
    await use(await openSavedPage(context, forumUrl));
  },
  areaPage: async ({ context }, use) => {
    await use(await openSavedPage(context, areaUrl));
  },
});

export const expect = test.expect;
