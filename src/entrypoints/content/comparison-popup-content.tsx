import { useEffect, useState } from 'react';
import { database } from '../../cam-database/database';
import type { Cam } from '../../cam-database/types';
import { inventoryItem } from '../../storage';
import { findComparableCams } from './find-comparable-cams';

type ComparisonPopupProps = {
  id: string;
};

export default function ComparisonPopup({ id }: ComparisonPopupProps) {
  const displayCam = database.cams.find((cam) => cam.id === id);
  // Cam ids in the user's inventory, undefined until loaded
  const [inventoryIds, setInventoryIds] = useState<string[]>();

  useEffect(() => {
    inventoryItem.getValue().then(setInventoryIds);
  }, []);

  // Render nothing until the inventory has loaded, so the empty
  // messages don't flash
  if (!displayCam || !inventoryIds) return null;

  const inventory = database.cams.filter((cam) =>
    inventoryIds.includes(cam.id)
  );
  const camsInRange = findComparableCams(displayCam, inventory);
  const ownsCam = inventoryIds.includes(displayCam.id);

  return (
    <div
      style={{
        backgroundColor: 'white',
        padding: '1rem',
        borderRadius: '0.5rem',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        border: '1px solid #d1d5db',
        // Fit the container's max height, which create-comparison-popup sets
        // to the room available, and scroll beyond it
        boxSizing: 'border-box',
        maxHeight: 'inherit',
        overflowY: 'auto',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <div style={{ fontWeight: 'bold' }}>Displayed:</div>
        {ownsCam && '(Got it!)'}
      </div>
      <CamRow cam={displayCam} />
      <div style={{ fontWeight: 'bold' }}>My comparable gear:</div>
      {inventory.length === 0 ? (
        <div>
          Add your gear from the extension&apos;s toolbar popup to compare.
        </div>
      ) : camsInRange.length === 0 ? (
        <div>None of your gear is a similar size.</div>
      ) : (
        camsInRange.map((cam) => <CamRow key={cam.id} cam={cam} />)
      )}
    </div>
  );
}

// A color swatch, then the cam's name, brand and model
function CamRow({ cam }: { cam: Cam }) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '4px',
      }}
    >
      <div
        style={{
          height: '12px',
          width: '12px',
          borderRadius: '2px',
          border: '1px solid black',
          backgroundColor: cam.color,
        }}
      ></div>
      <div>{cam.name}</div>
      <div>
        {database.brands.find((brand) => brand.id === cam.brand_id)?.name}
      </div>
      <div>
        {database.models.find((model) => model.id === cam.model_id)?.name}
      </div>
    </div>
  );
}
