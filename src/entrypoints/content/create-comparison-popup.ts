import ComparisonPopup from './comparison-popup-content';
import React from 'react';
import { createRoot, type Root } from 'react-dom/client';

const popupWidth = 300;
// Space between the cam and the popup, and between the popup and the window edge
const gap = 10;

let popupContainer: HTMLElement | null = null;
let root: Root | null = null;

function showComparisonPopup(targetElement: HTMLElement): void {
  // Only one popup at a time, e.g. when hovering nested highlights
  hideComparisonPopup();

  // Set on the highlight span by highlightCams
  const id = targetElement.dataset.camId ?? '';
  const rect = targetElement.getBoundingClientRect();

  // Open on whichever side of the cam has more room, and fit in that room
  const roomAbove = rect.top - 2 * gap;
  const roomBelow = window.innerHeight - rect.bottom - 2 * gap;
  const above = roomAbove > roomBelow;

  popupContainer = document.createElement('div');
  popupContainer.setAttribute('role', 'tooltip');
  popupContainer.style.position = 'absolute';
  popupContainer.style.zIndex = '1000';
  popupContainer.style.width = `${popupWidth}px`;
  popupContainer.style.maxHeight = `${Math.max(above ? roomAbove : roomBelow, 0)}px`;
  // Centered on the cam. When above, translate up by the popup's own height,
  // so its bottom edge sits just above the cam whatever its height
  popupContainer.style.left = `${window.scrollX + rect.left + rect.width / 2}px`;
  popupContainer.style.top = above
    ? `${window.scrollY + rect.top - gap}px`
    : `${window.scrollY + rect.bottom + gap}px`;
  popupContainer.style.transform = above
    ? 'translate(-50%, -100%)'
    : 'translate(-50%, 0)';
  document.body.appendChild(popupContainer);

  root = createRoot(popupContainer);
  root.render(React.createElement(ComparisonPopup, { id }));
}

function hideComparisonPopup(): void {
  root?.unmount();
  root = null;
  popupContainer?.remove();
  popupContainer = null;
}

export { showComparisonPopup, hideComparisonPopup };
