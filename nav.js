// The menu stays at the top and stays see-through: each item takes a light or dark colour from
// whatever is right behind it (a sky, a dark band, the cream mosaic panel, a paper card).
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var items = nav.querySelectorAll('.mark, .nav-r a');
  var SKY = { night: '#EEF2F7', dawn: '#231E38', day: '#0F1722', dusk: '#2A1714' };
  var LIGHT = '#EEF2F7', DARK = '#0F1722';

  // the first fairly solid colour in a CSS value (a background colour, a gradient or a fill)
  function solid(v) {
    var m = (v || '').match(/rgba?\([^)]+\)/g) || [];
    for (var i = 0; i < m.length; i++) {
      var p = m[i].replace(/rgba?\(|\)/g, '').split(',').map(parseFloat);
      if (p.length < 4 || p[3] >= 0.5) return p;
    }
    return null;
  }
  var bright = function (p) { return (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) / 255; };

  function behind(x, y) {
    var els = document.elementsFromPoint(x, y);
    for (var i = 0; i < els.length; i++) {
      if (nav.contains(els[i])) continue;
      for (var e = els[i]; e && e !== document.documentElement; e = e.parentElement) {
        if (e.dataset && e.dataset.p && SKY[e.dataset.p]) return SKY[e.dataset.p];
        var cs = getComputedStyle(e);
        var c = e instanceof SVGElement ? solid(cs.fill) : null;
        if (!c) c = solid(cs.backgroundColor) || (cs.backgroundImage !== 'none' ? solid(cs.backgroundImage) : null);
        if (c) return bright(c) > 0.55 ? DARK : LIGHT;
      }
      return LIGHT;
    }
    return LIGHT;
  }

  var queued = false;
  function tint() {
    queued = false;
    nav.classList.toggle('scrolled', window.scrollY > 8);
    items.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var c = behind(r.left + r.width / 2, r.top + r.height / 2);
      el.style.color = el.getAttribute('aria-current') === 'page' && c === LIGHT ? '#F2C14E' : c;
    });
  }
  function later() { if (!queued) { queued = true; requestAnimationFrame(tint); } }
  window.addEventListener('scroll', later, { passive: true });
  window.addEventListener('resize', later);
  window.navTint = later; // the homepage calls this when its skies change
  later();
  setTimeout(later, 600); // once fonts and the skies have settled
})();
