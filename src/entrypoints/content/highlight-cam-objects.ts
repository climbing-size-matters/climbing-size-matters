import { database } from '../../cam-database/database';
import {
  showComparisonPopup,
  hideComparisonPopup,
  isInComparisonPopup,
} from './create-comparison-popup';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Returns a string of text with HTML color spans around highlighted words
function highlightCams(text: string): string {
  text = escapeHtml(text);
  for (const cam of database.cams) {
    const { id, regex, color } = cam;
    text = text.replace(
      regex,
      `<span data-cam='highlight' data-cam-id='${id}' style='background-color:${color}; border-radius: 10%; padding: 2px;'>$&</span>`
    );
  }
  return text;
}

// Function to recursively search and highlight the cam instances
function searchForCams(element: Node): void {
  if (element.hasChildNodes()) {
    if ((element as HTMLElement).dataset.cam === 'highlight') return;
    element.childNodes.forEach(searchForCams);
  } else if (element.nodeType === Node.TEXT_NODE) {
    const highlightedHTML = highlightCams(element.textContent ?? '');

    const highlightedNode = document.createElement('span');
    highlightedNode.innerHTML = highlightedHTML;

    (element as Text).replaceWith(highlightedNode);

    // Add event listeners to highlighted nodes for hover events
    highlightedNode
      .querySelectorAll('[data-cam="highlight"]')
      .forEach((node) => {
        const element = node as HTMLElement;

        element.addEventListener('mouseenter', () => {
          showComparisonPopup(element);
        });

        // Keep the popup when the mouse moves onto it, so it can be scrolled
        element.addEventListener('mouseleave', (event) => {
          if (!isInComparisonPopup(event.relatedTarget)) hideComparisonPopup();
        });
      });
  }
}

// Recursively search and highlight cam instances once comments load on a page
function observeAdditionalContent(): void {
  const commentList = document.querySelector('.comment-list');
  if (commentList) {
    const config = { childList: true };

    const observer = new MutationObserver((mutationsList) => {
      mutationsList.forEach((mutation) => {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          searchForCams(commentList);
        }
      });
    });

    observer.observe(commentList, config);
  }
}

export { highlightCams, searchForCams, observeAdditionalContent };
