/*
 * Rita App - page script.
 *
 * Top menu: loads the labels from a text file (one label per line) and shows them in the menu.
 * The file is read over HTTP, so the page must be opened through a web server
 * (http://...), not directly from the file system (file://), where browsers block reading files.
 */
(function () {
  'use strict';

  // Resolved relative to this script (like url() in the CSS), not to the page,
  // so it keeps working wherever index.html is placed.
  const SCRIPT_URL = (document.currentScript && document.currentScript.src) || document.baseURI;
  const LABELS_URL = new URL('sources/labels/pt.txt', SCRIPT_URL).href;

  /** Downloads the labels file and returns its non-empty lines. */
  async function loadLabels() {
    // 'no-cache' makes the browser check the server every time, so edits to the file show up on reload.
    const response = await fetch(LABELS_URL, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    const text = await response.text();
    return text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line !== '');
  }

  /** Shows one menu item per label. */
  function showLabels(labels) {
    const list = document.getElementById('top-menu-labels');
    const fragment = document.createDocumentFragment();
    labels.forEach((label) => {
      const item = document.createElement('li');
      item.textContent = label; // textContent (not innerHTML), so the file cannot inject HTML
      fragment.appendChild(item);
    });
    list.replaceChildren(fragment);
  }

  loadLabels()
    .then(showLabels)
    .catch((error) => {
      console.error('Could not load the menu labels from "' + LABELS_URL + '". ' +
        'Open the page through a web server (http://...), not as a local file (file://).', error);
    });
})();
