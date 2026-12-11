import type { Cam } from '../../cam-database/types';

// Whether a and b differ by at most 25% of the smaller one
function isWithin25Percent(a: number, b: number): boolean {
  return Math.abs(a - b) <= Math.min(a, b) * 0.25;
}

// Cams from the inventory of a different model whose min and max sizes
// are both within 25% of the given cam's
function findComparableCams(cam: Cam, inventory: Cam[]): Cam[] {
  return inventory.filter(
    (other) =>
      other.model_id !== cam.model_id &&
      isWithin25Percent(other.size.inches.min, cam.size.inches.min) &&
      isWithin25Percent(other.size.inches.max, cam.size.inches.max)
  );
}

export { findComparableCams };
