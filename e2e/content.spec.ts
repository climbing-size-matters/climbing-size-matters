import { test, expect } from './fixtures';

// The saved Epinephrine page's Protection section mentions "#4" twice:
// "Set of cams from fingers to #4" and "bigger than a #4 camalot"
test('highlights cams on a route page', async ({ routePage }) => {
  const highlights = routePage.locator('[data-cam="highlight"]');

  await expect(highlights).toHaveText(['#4', '#4']);
  for (const highlight of await highlights.all()) {
    // BD C4 #4's color (gray)
    await expect(highlight).toHaveCSS('background-color', 'rgb(155, 161, 183)');
  }
});

test.describe('comparison popup', () => {
  test.beforeEach(async ({ popup }) => {
    await popup.getByRole('button', { name: 'Update Gear' }).click();
    await popup.getByLabel('Brand').selectOption('Black Diamond');
    await popup.getByLabel('Model').selectOption('C4 (2019)');
    await popup.getByLabel('#4', { exact: true }).check();
    await popup.getByRole('button', { name: 'Save' }).click();
  });

  test('hovering a cam shows it in a popup, leaving hides it', async ({
    routePage,
  }) => {
    const cam = routePage.locator('[data-cam="highlight"]').first();

    await cam.hover();
    await expect(routePage.getByText('Displayed:')).toBeVisible();
    await expect(routePage.getByText('C4 (2019)')).toBeVisible();
    // four_c4 is in the inventory
    await expect(routePage.getByText('(Got it!)')).toBeVisible();
    // No other model is within 25% of a C4 #4
    await expect(
      routePage.getByText('None of your gear is a similar size.')
    ).toBeVisible();

    await routePage.mouse.move(0, 0);
    await expect(routePage.getByText('Displayed:')).toHaveCount(0);
  });

  test('the popup opens on the side of the cam with more room', async ({
    routePage,
  }) => {
    const cam = routePage.locator('[data-cam="highlight"]').first();
    const popup = routePage.locator('body > div', {
      has: routePage.getByText('Displayed:'),
    });
    const halfHeight = routePage.viewportSize()!.height / 2;

    // Near the top of the window: opens below.
    // hover() can scroll the cam again (e.g. from under a fixed header),
    // so check where the cam is after hovering
    await cam.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await cam.hover();
    const camBoxTop = (await cam.boundingBox())!;
    expect(camBoxTop.y).toBeLessThan(halfHeight);
    await expect(popup).toBeInViewport({ ratio: 1 });
    expect((await popup.boundingBox())!.y).toBeGreaterThanOrEqual(
      camBoxTop.y + camBoxTop.height
    );

    // Near the bottom of the window: opens above
    await routePage.mouse.move(0, 0);
    await cam.evaluate((el) => el.scrollIntoView({ block: 'end' }));
    await cam.hover();
    const camBoxBottom = (await cam.boundingBox())!;
    expect(camBoxBottom.y).toBeGreaterThan(halfHeight);
    await expect(popup).toBeInViewport({ ratio: 1 });
    const popupBox = (await popup.boundingBox())!;
    expect(popupBox.y + popupBox.height).toBeLessThanOrEqual(camBoxBottom.y);
  });
});
