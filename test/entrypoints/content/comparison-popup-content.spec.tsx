import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import ComparisonPopup from '../../../src/entrypoints/content/comparison-popup-content';
import { inventoryItem } from '../../../src/storage';

// The hovered cam: BD C4 #1 (1.19-2.05 in)
const hoveredId = 'one_c4';
// Metolius Master Cam #6 (1.28-1.89 in): within 25% of the C4 #1
const comparableId = 'six_mc';
// Metolius Master Cam #0 (0.39-0.59 in): much smaller
const notComparableId = 'zero_mc';

describe('ComparisonPopup', () => {
  beforeEach(() => {
    fakeBrowser.reset();
  });

  afterEach(() => {
    cleanup();
  });

  it('asks you to add gear when the inventory is empty', async () => {
    render(<ComparisonPopup id={hoveredId} />);

    expect(
      await screen.findByText(
        "Add your gear from the extension's toolbar popup to compare."
      )
    ).toBeTruthy();
  });

  it('says so when none of your gear is comparable', async () => {
    await inventoryItem.setValue([notComparableId]);
    render(<ComparisonPopup id={hoveredId} />);

    expect(
      await screen.findByText('None of your gear is a similar size.')
    ).toBeTruthy();
    expect(screen.queryByText('Ultralight Master Cam')).toBeNull();
  });

  it('lists comparable gear from your inventory', async () => {
    await inventoryItem.setValue([comparableId, notComparableId]);
    render(<ComparisonPopup id={hoveredId} />);

    expect(await screen.findByText('Ultralight Master Cam')).toBeTruthy();
    expect(screen.getByText('#6')).toBeTruthy();
    expect(screen.queryByText('#0')).toBeNull();
  });

  it('shows "(Got it!)" when you own the hovered cam', async () => {
    await inventoryItem.setValue([hoveredId]);
    render(<ComparisonPopup id={hoveredId} />);

    expect(await screen.findByText('(Got it!)')).toBeTruthy();
  });

  it('does not show "(Got it!)" when you do not own the hovered cam', async () => {
    await inventoryItem.setValue([comparableId]);
    render(<ComparisonPopup id={hoveredId} />);

    await screen.findByText('Ultralight Master Cam');
    expect(screen.queryByText('(Got it!)')).toBeNull();
  });
});
