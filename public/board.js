/* joe.ag · departures board
   Turns each .flap into split-flap tiles, flips them in on load,
   keeps the clock on Central time, and calls MaroonMap now and then. */

(function () {
  var CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?&.';
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pad(text, len) {
    text = text.toUpperCase();
    while (text.length < len) text += ' ';
    return text.slice(0, len);
  }

  function build(el) {
    var text = pad(el.getAttribute('data-text'), +el.getAttribute('data-len'));
    var label = el.getAttribute('data-text');
    el.textContent = '';
    el.classList.add('tiles');

    // screen readers get the words, not 19 boxes
    var sr = document.createElement('span');
    sr.className = 'sr';
    sr.textContent = label;
    sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
    el.appendChild(sr);

    el.tiles = [];
    for (var i = 0; i < text.length; i++) {
      var t = document.createElement('span');
      t.className = 't';
      t.setAttribute('aria-hidden', 'true');
      t.textContent = still ? text[i] : ' ';
      el.appendChild(t);
      el.tiles.push(t);
    }
    el.sr = sr;
    return text;
  }

  // flip one tile through the alphabet until it lands on its letter
  function flipTo(tile, target, delay) {
    if (still) { tile.textContent = target; return; }
    var i = CHARS.indexOf(tile.textContent);
    if (i < 0) i = 0;
    var end = CHARS.indexOf(target);
    if (end < 0) { tile.textContent = target; return; }
    var steps = (end - i + CHARS.length) % CHARS.length;
    if (steps === 0) { tile.textContent = target; return; }
    // cap the spin so long trips still finish quickly
    if (steps > 14) { i = (end - 14 + CHARS.length) % CHARS.length; steps = 14; }
    setTimeout(function tick() {
      i = (i + 1) % CHARS.length;
      tile.textContent = CHARS[i];
      if (--steps > 0) setTimeout(tick, 38);
    }, delay);
  }

  function show(el, text, baseDelay) {
    text = pad(text, el.tiles.length);
    el.sr.textContent = text.trim();
    for (var i = 0; i < el.tiles.length; i++) {
      flipTo(el.tiles[i], text[i], baseDelay + i * 22 + Math.random() * 60);
    }
  }

  var flaps = document.querySelectorAll('.flap');
  for (var n = 0; n < flaps.length; n++) {
    var text = build(flaps[n]);
    show(flaps[n], text, 150 + n * 90);
  }

  // MaroonMap keeps getting called
  var boarding = document.getElementById('boarding');
  if (boarding && !still) {
    var calls = ['FINAL CALL', 'NOW BOARDING'], c = 0;
    setInterval(function () { show(boarding, calls[c], 0); c = 1 - c; }, 7000);
  }

  // local time, always Central
  var clock = document.getElementById('clock');
  function tickClock() {
    try {
      clock.textContent = new Date().toLocaleTimeString('en-US', {
        hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago', timeZoneName: 'short'
      });
    } catch (e) { clock.textContent = ''; }
  }
  tickClock();
  setInterval(tickClock, 15000);
})();
