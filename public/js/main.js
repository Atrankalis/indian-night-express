(function () {
  var STOPS = [{"name": "Bombay", "sub": "Departure", "text": "Steam on the platform, porters shouting, the sea somewhere behind the station. Every great journey begins with something small and quick, eaten standing up.", "hint": "Bring an appetite. Leave your umbrella."}, {"name": "Western Coast", "sub": "Through the palms", "text": "The windows open onto coconut groves and fishing boats. The air turns warm, salty and faintly sour.", "hint": "Something from the sea, though the Chef will not say what."}, {"name": "Himalayan Foothills", "sub": "The long climb", "text": "The engine slows on the gradient. Tea gardens drift past and the evening turns cool enough for something comforting.", "hint": "Small parcels, steam, patience."}, {"name": "Southern Coast", "sub": "Temples and spice", "text": "Curry leaves crackle somewhere in the kitchen. The conductor recommends a cold drink and a napkin.", "hint": "Bright, sharp and not for the faint of heart."}, {"name": "Kashmir", "sub": "The valley", "text": "The train passes slowly through the valley, officially for reasons of safety, unofficially for reasons of fragrance.", "hint": "The saffron delivery has been signed for."}, {"name": "Old Delhi", "sub": "Final stop", "text": "Lanterns, slow-cooked richness and the sound of a celebration. The journey ends here, and something sweet is waiting.", "hint": "Candles may be involved."}];
  var $ = function (id) { return document.getElementById(id); };
  var DEPART = Date.UTC(2026, 11, 18, 16, 30);   // 18 Dec 17:30 Oslo
  var ARRIVED = Date.UTC(2026, 11, 19, 3, 0);    // the morning after
  var green = '#8FD18A', amber = '#F2C14E', red = '#FF8A7A';
  var ROWS = {
    before: [
      ['17:30', 'Boarding', 'Munkedamsveien Terminal', '80B', 'On schedule – for now', green],
      ['19:15', 'Dinner Service', 'Royal Dining Car · Carr. 02', '80B', 'In preparation', amber],
      ['--:--', 'Spice Shipment', 'Railway Kitchen', '—', 'Confidential', amber],
      ['??:??', 'Return Journey', 'Unknown', '—', 'Not guaranteed', red]
    ],
    boarding: [
      ['17:30', 'Boarding', 'Munkedamsveien Terminal', '80B', 'Boarding now', green],
      ['19:15', 'Dinner Service', 'Royal Dining Car · Carr. 02', '80B', 'Delayed 5 min (dog)', amber],
      ['20:40', 'Next Station', 'Himalayan Foothills', '—', 'Approaching', amber],
      ['??:??', 'Return Journey', 'Unknown', '—', 'Not guaranteed', red]
    ],
    after: [
      ['17:30', 'Boarding', 'Munkedamsveien Terminal', '80B', 'Completed', green],
      ['19:15', 'Dinner Service', 'Royal Dining Car · Carr. 02', '80B', 'Completed', green],
      ['LATE', 'Final Stop', 'Old Delhi', '—', 'Arrived', green],
      ['??:??', 'Return Journey', 'Unknown', '—', 'Still not guaranteed', red]
    ]
  };
  var BANNER = {
    before: 'Special private departure · 18 December · Ten tickets issued · Platform 80B',
    boarding: 'Boarding now at Platform 80B · Please mind the gap and the stationmaster',
    after: 'The Indian Night Express has arrived · Thank you for travelling with us'
  };
  function phase() {
    var q = new URLSearchParams(location.search).get('phase');
    if (q === 'before' || q === 'boarding' || q === 'after') return q;
    var now = Date.now();
    return now < DEPART ? 'before' : now < ARRIVED ? 'boarding' : 'after';
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function td(text, cls) {
    var c = document.createElement('td');
    c.textContent = text;
    if (cls) c.className = cls;
    return c;
  }
  function renderBoard() {
    var p = phase();
    $('banner').textContent = BANNER[p];
    var body = $('boardRows');
    body.textContent = '';
    ROWS[p].forEach(function (r, i) {
      var tr = document.createElement('tr');
      tr.className = 'rowin';
      tr.appendChild(td(r[0], 'time'));
      tr.appendChild(td(r[1])); tr.appendChild(td(r[2])); tr.appendChild(td(r[3]));
      var status = td(r[4], 'status');
      status.style.color = r[5];   // status colour comes from the ROWS data
      tr.appendChild(status);
      body.appendChild(tr);
    });
  }
  function renderCountdown() {
    var diff = DEPART - Date.now();
    if (diff <= 0) { $('countLabel').textContent = 'Status'; $('countdown').textContent = phase() === 'after' ? 'ARRIVED' : 'BOARDING NOW'; return; }
    var d = Math.floor(diff / 86400000); diff -= d * 86400000;
    var h = Math.floor(diff / 3600000); diff -= h * 3600000;
    var m = Math.floor(diff / 60000);
    $('countLabel').textContent = 'Departure in';
    $('countdown').textContent = d + 'd ' + pad(h) + 'h ' + pad(m) + 'm';
  }
  function pick(i) {
    var s = STOPS[i];
    $('selNum').textContent = i + 1; $('selSub').textContent = s.sub; $('selName').textContent = s.name;
    $('selText').textContent = s.text; $('selHint').textContent = s.hint;
    document.querySelectorAll('[data-layer]').forEach(function (img) { img.style.opacity = +img.dataset.layer === i ? 1 : 0; });
    document.querySelectorAll('[data-stop]').forEach(function (b) {
      var on = +b.dataset.stop === i;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function toggle(btn, panel, open) {
    var show = open === undefined ? panel.hidden : open;
    panel.hidden = !show;
    if (btn) btn.setAttribute('aria-expanded', show ? 'true' : 'false');
  }
  document.addEventListener('DOMContentLoaded', function () {
    renderBoard(); renderCountdown(); setInterval(renderCountdown, 30000); pick(0);
    document.querySelectorAll('[data-stop]').forEach(function (b) { b.addEventListener('click', function () { pick(+b.dataset.stop); }); });
    $('moreBtn').addEventListener('click', function (e) { e.stopPropagation(); toggle($('moreBtn'), $('moreMenu')); });
    $('menuBtn').addEventListener('click', function () { toggle($('menuBtn'), $('mobileMenu')); });
    document.querySelectorAll('[data-close]').forEach(function (a) { a.addEventListener('click', function () { toggle($('moreBtn'), $('moreMenu'), false); toggle($('menuBtn'), $('mobileMenu'), false); }); });
    document.addEventListener('click', function (e) { if (!$('moreMenu').hidden && !$('moreMenu').contains(e.target)) toggle($('moreBtn'), $('moreMenu'), false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { toggle($('moreBtn'), $('moreMenu'), false); toggle($('menuBtn'), $('mobileMenu'), false); } });
    $('announceBtn').addEventListener('click', function () { toggle($('announceBtn'), $('announce')); });
    $('sendBtn').addEventListener('click', function () {
      var data = new URLSearchParams({ 'form-name': 'telegram', passenger: $('tg-name').value, message: $('tg-msg').value });
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data.toString() }).catch(function () {});
      $('sent').hidden = false; $('sendBtn').disabled = true; $('sendBtn').style.opacity = '0.6';
    });
    // Background videos: the still image underneath is the fallback. Videos only
    // play (and, for preload="none", only download) while near the viewport.
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var videos = document.querySelectorAll('video.bgv');
    function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    videos.forEach(function (v) {
      v.muted = true;
      v.addEventListener('error', function () { v.style.display = 'none'; });
      if (still) { v.pause(); v.removeAttribute('autoplay'); }
    });
    if (!still) {
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); });
        }, { rootMargin: '300px 0px' });
        videos.forEach(function (v) { io.observe(v); });
      } else {
        videos.forEach(play);
      }
    }
  });
})();
