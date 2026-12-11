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
