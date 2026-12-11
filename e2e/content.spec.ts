import { test, expect } from './fixtures';

// The saved Epinephrine page's Protection section mentions "#4" twice:
// "Set of cams from fingers to #4" and "bigger than a #4 camalot"
test('highlights cams on a route page', async ({ routePage }) => {
  const highlights = routePage.getByText('#4', { exact: true });

  await expect(highlights).toHaveCount(2);
  for (const highlight of await highlights.all()) {
    // BD C4 #4's color (gray)
    await expect(highlight).toHaveCSS('background-color', 'rgb(155, 161, 183)');
  }
});

// The saved forum thread's first reply: "Makes me want the #6 to carry up
// every climb"
test('highlights cams in forum posts, and hovering one shows it', async ({
  forumPage,
}) => {
  const cam = forumPage.getByText('#6', { exact: true });
  const popup = forumPage.getByRole('tooltip');

  // BD C4 #6's color (green)
  await expect(cam).toHaveCSS('background-color', 'rgb(0, 158, 58)');
  await cam.hover();
  await expect(popup.getByText('#6')).toBeVisible();
  await expect(popup.getByText('C4 (2019)')).toBeVisible();
});

// Mountain Project loads comments after the page. The saved page has no
// scripts, so add one the way the site would
test('highlights cams in comments that load later', async ({ areaPage }) => {
  await areaPage.locator('.comment-list').evaluate((list) => {
    const comment = document.createElement('div');
    comment.textContent = 'Bring a #2 for the Zigzags.';
    list.append(comment);
  });

  // BD C4 #2's color (yellow)
  await expect(areaPage.getByText('#2', { exact: true })).toHaveCSS(
    'background-color',
    'rgb(232, 199, 14)'
  );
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
    const cam = routePage.getByText('#4', { exact: true }).first();
    const popup = routePage.getByRole('tooltip');

    await cam.hover();
    await expect(popup.getByText('Displayed:')).toBeVisible();
    await expect(popup.getByText('C4 (2019)')).toBeVisible();
    // four_c4 is in the inventory
    await expect(popup.getByText('(Got it!)')).toBeVisible();
    // No other model is within 25% of a C4 #4
    await expect(
      popup.getByText('None of your gear is a similar size.')
    ).toBeVisible();

    await routePage.mouse.move(0, 0);
    await expect(popup).toHaveCount(0);
  });

  test('the mouse can move into the popup and scroll it', async ({
    routePage,
  }) => {
    const cam = routePage.getByText('#4', { exact: true }).first();
    const popup = routePage.getByRole('tooltip');
    const lastLine = popup.getByText('None of your gear is a similar size.');

    // Too short for the whole popup, so it scrolls
    await routePage.setViewportSize({ width: 1280, height: 240 });
    await cam.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await cam.hover();
    await expect(lastLine).not.toBeInViewport({ ratio: 1 });

    // Move across the space between the cam and the popup, then scroll
    const popupBox = (await popup.boundingBox())!;
    await routePage.mouse.move(
      popupBox.x + popupBox.width / 2,
      popupBox.y + popupBox.height / 2,
      { steps: 10 }
    );
    await routePage.mouse.wheel(0, 200);
    await expect(lastLine).toBeInViewport({ ratio: 1 });

    // Leaving the popup hides it
    await routePage.mouse.move(0, 0);
    await expect(popup).toHaveCount(0);
  });

  test('in a narrow window, the popup fits for every cam', async ({
    routePage,
  }) => {
    const popup = routePage.getByRole('tooltip');

    await routePage.setViewportSize({ width: 400, height: 800 });
    for (const cam of await routePage.getByText('#4', { exact: true }).all()) {
      await cam.hover();
      await expect(popup).toBeInViewport({ ratio: 1 });
      await routePage.mouse.move(0, 0);
    }
  });

  test('the popup opens on the side of the cam with more room', async ({
    routePage,
  }) => {
    const cam = routePage.getByText('#4', { exact: true }).first();
    const popup = routePage.getByRole('tooltip');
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
