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
  const [camsInRange, setCamsInRange] = useState<Cam[]>([]);
  const [ownsCam, setOwnsCam] = useState<boolean>(false);

  useEffect(() => {
    if (!displayCam) return;
    inventoryItem.getValue().then((ids) => {
      const inventory = database.cams.filter((cam) => ids.includes(cam.id));
      setCamsInRange(findComparableCams(displayCam, inventory));
      setOwnsCam(ids.includes(displayCam.id));
    });
  }, [displayCam]);

  return (
    <div
      style={{
        position: 'absolute',
        backgroundColor: 'white',
        padding: '1rem',
        borderRadius: '0.5rem',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        zIndex: 50,
        border: '1px solid #d1d5db',
        height: '100%',
        width: '100%',
      }}
    >
      {displayCam && (
        <div>
          {/* Displayed Cam Info */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <div style={{ fontWeight: 'bold' }}>Displayed:</div>
              {ownsCam && '(Got it!)'}
            </div>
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
                  backgroundColor: displayCam.color,
                }}
              ></div>
              <div>{displayCam.name}</div>
              <div>
                {
                  database.brands.find(
                    (brand) => brand.id === displayCam?.brand_id
                  )?.name
                }
              </div>
              <div>
                {
                  database.models.find(
                    (model) => model.id === displayCam?.model_id
                  )?.name
                }
              </div>
            </div>
            {/* User Cam Info */}
            <div style={{ fontWeight: 'bold' }}>My comparable gear:</div>
            {camsInRange.map((cam) => (
              <div
                key={cam.id}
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
                  {
                    database.brands.find((brand) => brand.id === cam?.brand_id)
                      ?.name
                  }
                </div>
                <div>
                  {
                    database.models.find((model) => model.id === cam?.model_id)
                      ?.name
                  }
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
