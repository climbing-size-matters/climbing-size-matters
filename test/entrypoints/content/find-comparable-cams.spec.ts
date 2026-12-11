import { describe, it, expect } from 'vitest';
import { findComparableCams } from '../../../src/entrypoints/content/find-comparable-cams';
import type { Cam } from '../../../src/cam-database/types';

function makeCam(id: string, model_id: string, min: number, max: number): Cam {
  return {
    id,
    name: id,
    brand_id: 'brand',
    model_id,
    size: { inches: { min, max }, mm: { min: 0, max: 0 } },
    color: 'red',
    regex: /x/,
  };
}

const cam = makeCam('cam', 'model-a', 1, 2);

describe('findComparableCams', () => {
  it('returns nothing for an empty inventory', () => {
    expect(findComparableCams(cam, [])).toEqual([]);
  });

  it('includes a cam of another model with min and max within 25%', () => {
    const other = makeCam('other', 'model-b', 1.1, 2.2);
    expect(findComparableCams(cam, [other])).toEqual([other]);
  });

  it('excludes cams of the same model', () => {
    const sameModel = makeCam('same-model', 'model-a', 1.1, 2.2);
    expect(findComparableCams(cam, [sameModel])).toEqual([]);
  });

  it('excludes a cam whose min is more than 25% off', () => {
    const other = makeCam('other', 'model-b', 1.3, 2);
    expect(findComparableCams(cam, [other])).toEqual([]);
  });

  it('excludes a cam whose max is more than 25% off', () => {
    const other = makeCam('other', 'model-b', 1, 2.6);
    expect(findComparableCams(cam, [other])).toEqual([]);
  });

  it('measures 25% against the smaller size', () => {
    // 1 vs 1.25: the difference, 0.25, is 25% of the smaller size, 1
    const atLimit = makeCam('at-limit', 'model-b', 1.25, 2);
    expect(findComparableCams(cam, [atLimit])).toEqual([atLimit]);

    // 1 vs 0.79: the difference, 0.21, is within 25% of 1
    // but not of the smaller size, 0.79
    const tooSmall = makeCam('too-small', 'model-b', 0.79, 2);
    expect(findComparableCams(cam, [tooSmall])).toEqual([]);
  });
});
