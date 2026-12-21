/*
 * Rita App - page script.
 *
 * Top menu: loads the labels from WEB-INF/sources/labels/pt.js (one label per line) and shows them in the menu.
 * The texts are .js files loaded with <script> tags, so the page works when index.html is opened
 * directly from disk (file://), where browsers block fetch() of local .txt files.
 */
(function () {
  'use strict';

  // Files are looked up relative to this script (like url() in the CSS), not to the page,
  // so it keeps working wherever index.html is placed.
  const SCRIPT_URL = (document.currentScript && document.currentScript.src) || document.baseURI;

  /**
   * Loads WEB-INF/sources/<name>.js, which stores its text in window.RITA_TEXTS[name], and returns that text.
   */
  function loadText(name) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL('WEB-INF/sources/' + name + '.js', SCRIPT_URL).href;
      script.onload = () => {
        script.remove();
        const text = window.RITA_TEXTS && window.RITA_TEXTS[name];
        if (typeof text === 'string') {
          resolve(text);
        } else {
          reject(new Error('"' + script.src + '" did not define RITA_TEXTS["' + name + '"]'));
        }
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('Could not load "' + script.src + '"'));
      };
      document.head.appendChild(script);
    });
  }

  /** Returns the non-empty lines of a text, without surrounding spaces. */
  function toLines(text) {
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

  loadText('labels/pt')
    .then(toLines)
    .then(showLabels)
    .catch((error) => {
      console.error('Could not load the menu labels.', error);
    });
})();
