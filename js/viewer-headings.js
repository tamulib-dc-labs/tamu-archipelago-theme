/**
 * @file
 * Keeps the IIIF viewers from competing with the page's own H1.
 *
 * The page's H1 is the object's title (templates/layout/page.html.twig).
 * The viewers draw their own markup after load, so it is corrected here:
 *
 * - Mirador renders a visually hidden "Mirador viewer" <h1> (still so in
 *   Mirador 4.3), and its workspace as a second <main> landmark inside the
 *   page's <main>. The heading is swapped for an <h2>, so the page has one
 *   <h1> for scanners as well as screen readers (aria-level="2" alone left
 *   the tag), and the workspace becomes a region (it keeps its "Workspace"
 *   label).
 * - Clover shows the object's title as a plain <span class="label"> in its
 *   header. It stays on screen, but is hidden from screen readers: the H1
 *   already says the same, and a span cannot be a heading.
 *
 * Both are React apps that re-render, so a MutationObserver re-applies the
 * fixes; React leaves attributes it does not manage alone. Swapping the
 * Mirador heading's element is safe because React never removes or moves it
 * on its own: it is an unconditional first child of the workspace, so React
 * only ever drops it together with the whole workspace.
 */
(function (Drupal, once) {
  'use strict';

  // An <h2> with the <h1>'s attributes, taking over its children.
  function demote(h1) {
    var h2 = document.createElement('h2');
    Array.prototype.forEach.call(h1.attributes, function (attr) {
      if (attr.name !== 'aria-level') {
        h2.setAttribute(attr.name, attr.value);
      }
    });
    while (h1.firstChild) {
      h2.appendChild(h1.firstChild);
    }
    h1.replaceWith(h2);
  }

  function fix(viewer) {
    viewer.querySelectorAll('h1').forEach(demote);
    viewer.querySelectorAll('main:not([role="region"]), [role="main"]').forEach(function (m) {
      m.setAttribute('role', 'region');
    });
    viewer.querySelectorAll('.clover-viewer-header .label:not([aria-hidden="true"])').forEach(function (label) {
      label.setAttribute('aria-hidden', 'true');
    });
  }

  Drupal.behaviors.tamuViewerHeadings = {
    attach: function (context) {
      once('tamu-viewer-headings', '.strawberry-mirador-item, .strawberry-clover-item', context).forEach(function (viewer) {
        fix(viewer);
        // Only child-list changes. Setting attributes in fix() does not
        // re-trigger the observer; swapping a heading does once, and that
        // run finds nothing left to change.
        new MutationObserver(function () { fix(viewer); })
          .observe(viewer, { childList: true, subtree: true });
      });
    }
  };
})(Drupal, once);
