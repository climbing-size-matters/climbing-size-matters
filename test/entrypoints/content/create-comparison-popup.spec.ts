import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { searchForCams } from '../../../src/entrypoints/content/highlight-cam-objects';

describe('comparison popup', () => {
  beforeEach(() => {
    fakeBrowser.reset();
    document.body.innerHTML = '<p>I placed a 6 mc</p>';
    searchForCams(document.body);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  function getHighlight(): HTMLElement {
    const highlight = document.querySelector<HTMLElement>(
      '[data-cam="highlight"]'
    );
    if (!highlight) throw new Error('no highlight');
    return highlight;
  }

  it('shows the hovered cam, then hides it when the mouse leaves', async () => {
    const highlight = getHighlight();

    highlight.dispatchEvent(new MouseEvent('mouseenter'));

    // Metolius Master Cam #6, from the highlight's data-cam-id
    expect(await screen.findByText('Ultralight Master Cam')).toBeTruthy();
    expect(screen.getByText('#6')).toBeTruthy();

    highlight.dispatchEvent(new MouseEvent('mouseleave'));

    await waitFor(() => {
      expect(screen.queryByText('Ultralight Master Cam')).toBeNull();
    });
  });
});
