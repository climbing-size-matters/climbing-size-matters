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
  // The gap to the cam is padding, not space, so the mouse stays on the
  // popup while moving from the cam onto it
  popupContainer.style.boxSizing = 'content-box';
  popupContainer.style[above ? 'paddingBottom' : 'paddingTop'] = `${gap}px`;
  popupContainer.style.maxHeight = `${Math.max(above ? roomAbove : roomBelow, 0)}px`;
  const minCenter = gap + popupWidth / 2;
  const maxCenter = document.documentElement.clientWidth - gap - popupWidth / 2;
  const center = Math.max(
    Math.min(rect.left + rect.width / 2, maxCenter),
    minCenter
  );
  popupContainer.style.left = `${window.scrollX + center}px`;
  popupContainer.style.top = above
    ? `${window.scrollY + rect.top}px`
    : `${window.scrollY + rect.bottom}px`;
  popupContainer.style.transform = above
    ? 'translate(-50%, -100%)'
    : 'translate(-50%, 0)';
  popupContainer.addEventListener('mouseleave', hideComparisonPopup);
  document.body.appendChild(popupContainer);

  root = createRoot(popupContainer);
  root.render(React.createElement(ComparisonPopup, { id }));
}

// Whether target is in the popup, e.g. the mouse moved from the cam onto it
function isInComparisonPopup(target: EventTarget | null): boolean {
  return target instanceof Node && !!popupContainer?.contains(target);
}

function hideComparisonPopup(): void {
  root?.unmount();
  root = null;
  popupContainer?.remove();
  popupContainer = null;
}

export { showComparisonPopup, hideComparisonPopup, isInComparisonPopup };
