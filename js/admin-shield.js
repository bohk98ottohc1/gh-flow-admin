/** Chặn F12 / view-source trên admin GitHub (không chặn được 100% nhưng hạn chế NV). */
(function (g) {
  'use strict';
  function block(e) {
    e.preventDefault();
    e.stopPropagation();
    return false;
  }
  g.document.addEventListener('contextmenu', block, true);
  g.document.addEventListener('keydown', function (e) {
    var k = String(e.key || '').toUpperCase();
    if (k === 'F12') return block(e);
    if (e.ctrlKey && e.shiftKey && (k === 'I' || k === 'J' || k === 'C' || k === 'K')) return block(e);
    if (e.ctrlKey && !e.shiftKey && (k === 'U' || k === 'S')) return block(e);
    if (e.metaKey && e.altKey && (k === 'I' || k === 'J' || k === 'C')) return block(e);
  }, true);
})(typeof window !== 'undefined' ? window : globalThis);