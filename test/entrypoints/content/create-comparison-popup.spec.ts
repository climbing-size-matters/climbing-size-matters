import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { searchForCams } from '../../../src/entrypoints/content/highlight-cam-objects';
import { hideComparisonPopup } from '../../../src/entrypoints/content/create-comparison-popup';

describe('comparison popup', () => {
  beforeEach(() => {
    fakeBrowser.reset();
    document.body.innerHTML = '<p>I placed a 6 mc, then a 0 mc</p>';
    searchForCams(document.body);
  });

  afterEach(() => {
    hideComparisonPopup();
    document.body.innerHTML = '';
  });

  function getHighlight(camId: string): HTMLElement {
    const highlight = document.querySelector<HTMLElement>(
      `[data-cam-id="${camId}"]`
    );
    if (!highlight) throw new Error(`no highlight for ${camId}`);
    return highlight;
  }

  // The popup's container, which create-comparison-popup adds to the body
  function getPopupContainer(): HTMLElement {
    return document.body.lastElementChild as HTMLElement;
  }

  // Put the highlight at the given distance from the top of the window
  function placeAt(highlight: HTMLElement, top: number): void {
    highlight.getBoundingClientRect = () => new DOMRect(100, top, 50, 20);
  }

  it('shows the hovered cam, then hides it when the mouse leaves', async () => {
    const sixMc = getHighlight('six_mc');

    sixMc.dispatchEvent(new MouseEvent('mouseenter'));

    // Metolius Master Cam #6, from the highlight's data-cam-id
    expect(await screen.findByText('Ultralight Master Cam')).toBeTruthy();
    expect(screen.getByText('#6')).toBeTruthy();

    sixMc.dispatchEvent(new MouseEvent('mouseleave'));

    await waitFor(() => {
      expect(screen.queryByText('Ultralight Master Cam')).toBeNull();
    });
  });

  it('shows only one popup at a time', async () => {
    const sixMc = getHighlight('six_mc');
    const zeroMc = getHighlight('zero_mc');

    sixMc.dispatchEvent(new MouseEvent('mouseenter'));
    await screen.findByText('#6');
    zeroMc.dispatchEvent(new MouseEvent('mouseenter'));

    expect(await screen.findByText('#0')).toBeTruthy();
    expect(screen.queryByText('#6')).toBeNull();
    expect(screen.getAllByText('Ultralight Master Cam')).toHaveLength(1);
  });

  it('opens above a cam near the bottom of the window', () => {
    const sixMc = getHighlight('six_mc');
    placeAt(sixMc, window.innerHeight - 100);

    sixMc.dispatchEvent(new MouseEvent('mouseenter'));

    expect(getPopupContainer().style.transform).toBe('translate(-50%, -100%)');
  });

  it('opens below a cam near the top of the window', () => {
    const sixMc = getHighlight('six_mc');
    placeAt(sixMc, 50);

    sixMc.dispatchEvent(new MouseEvent('mouseenter'));

    expect(getPopupContainer().style.transform).toBe('translate(-50%, 0)');
  });
});
