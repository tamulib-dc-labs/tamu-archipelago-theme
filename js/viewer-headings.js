/**
 * @file
 * Keeps the IIIF viewers from competing with the page's own H1.
 *
 * The page's H1 is the object's title (templates/layout/page.html.twig).
 * The viewers draw their own markup after load, so it is corrected here:
 *
 * - Mirador renders "Mirador viewer" as an <h1>, and its workspace as a
 *   second <main> landmark inside the page's <main>. The heading becomes
 *   level 2 and the workspace a region (it keeps its "Workspace" label).
 * - Clover shows the object's title as a plain <span class="label"> in its
 *   header. It stays on screen, but is hidden from screen readers: the H1
 *   already says the same, and a span cannot be a heading.
 *
 * Both are React apps that re-render, so a MutationObserver re-applies the
 * attributes; React leaves attributes it does not manage alone.
 */
(function (Drupal, once) {
  'use strict';

  function fix(viewer) {
    viewer.querySelectorAll('h1:not([aria-level="2"])').forEach(function (h) {
      h.setAttribute('aria-level', '2');
    });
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
        // Only child-list changes: setting attributes in fix() does not
        // re-trigger the observer.
        new MutationObserver(function () { fix(viewer); })
          .observe(viewer, { childList: true, subtree: true });
      });
    }
  };
})(Drupal, once);
