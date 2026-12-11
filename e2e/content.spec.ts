import path from 'path';
import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

// A saved copy of this route page, with its scripts removed, is served in
// place of the live site. Every other request is blocked, so the test
// runs offline. Its Protection section mentions "#4" (BD C4 #4) twice
const routeUrl = 'https://www.mountainproject.com/route/105732422/epinephrine';
const routePage = path.resolve('e2e/pages/epinephrine.html');

test.beforeEach(async ({ context, popup }) => {
  await popup.evaluate(() =>
    chrome.storage.local.set({ inventory: ['four_c4'] })
  );
  await context.route(/^https?:\/\//, (route) =>
    route.request().url() === routeUrl
      ? route.fulfill({ path: routePage, contentType: 'text/html' })
      : route.abort()
  );
});

async function openRoutePage(page: Page): Promise<void> {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(routeUrl);
}

test('hovering a cam shows it in a popup, leaving hides it', async ({
  context,
}) => {
  const page = await context.newPage();
  await openRoutePage(page);
  const cam = page.locator('[data-cam="highlight"]').first();

  await cam.hover();
  await expect(page.getByText('Displayed:')).toBeVisible();
  await expect(page.getByText('C4 (2019)')).toBeVisible();
  // four_c4 is in the inventory
  await expect(page.getByText('(Got it!)')).toBeVisible();
  // No other model is within 25% of a C4 #4
  await expect(
    page.getByText('None of your gear is a similar size.')
  ).toBeVisible();

  await page.mouse.move(0, 0);
  await expect(page.getByText('Displayed:')).toHaveCount(0);
});

test('the popup opens on the side of the cam with more room', async ({
  context,
}) => {
  const page = await context.newPage();
  await openRoutePage(page);
  const cam = page.locator('[data-cam="highlight"]').first();
  const popup = page.locator('body > div', {
    has: page.getByText('Displayed:'),
  });

  // Near the top of the window: opens below
  await cam.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await cam.hover();
  await expect(popup).toBeInViewport({ ratio: 1 });
  const camBoxTop = (await cam.boundingBox())!;
  expect((await popup.boundingBox())!.y).toBeGreaterThanOrEqual(
    camBoxTop.y + camBoxTop.height
  );

  // Near the bottom of the window: opens above
  await page.mouse.move(0, 0);
  await cam.evaluate((el) => el.scrollIntoView({ block: 'end' }));
  await cam.hover();
  await expect(popup).toBeInViewport({ ratio: 1 });
  const popupBox = (await popup.boundingBox())!;
  expect(popupBox.y + popupBox.height).toBeLessThanOrEqual(
    (await cam.boundingBox())!.y
  );
});
