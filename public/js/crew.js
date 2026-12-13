// The railway staff: edit CREW and TEAMS to change the cards in #staff.
// Photos are in assets/img/crew/ (portraits 800 x 1000, group photos
// 1200 x 800), except Fivel's, which is assets/img/fivel.jpg. `position` keeps
// the face in view where a card crops the photo.
(function () {
  var CREW = [
    {
      name: 'R. P. Singh',
      title: 'Chief Conductor',
      image: 'assets/img/crew/crew-rp-singh.webp',
      position: '55% 22%',
      text: 'Three decades of railway service. Oversees onboard operations, passenger conduct and the timetable.',
      maxim: 'Every departure is a matter of professional honour.'
    },
    {
      name: 'S. R. Rao',
      title: 'Chief Mechanical Engineer',
      image: 'assets/img/crew/crew-sr-rao.webp',
      position: '55% 28%',
      text: 'Responsible for the mechanical integrity, thermal performance and ventilation of the train. A specialist in pressure differentials.',
      maxim: 'Operational excellence begins at the design stage.'
    },
    {
      name: 'André Trankalis',
      title: 'Executive Chef',
      image: 'assets/img/chef-kitchen.jpg',
      position: '68% 40%',
      text: 'Leads the dining car\'s culinary programme across six regions of the subcontinent.',
      maxim: 'Culinary excellence must never be compromised for operational convenience.'
    },
    {
      name: 'Mrs. Mehta',
      title: 'Head of Passenger Services',
      image: 'assets/img/crew/crew-mrs-mehta.webp',
      position: '60% 28%',
      text: 'Oversees the comfort, etiquette and discretion of every first-class passenger.',
      maxim: 'Every guest receives the attention befitting a first-class ticket.'
    },
    {
      name: 'Fivel',
      title: 'Station Master',
      plate: true,   // title on a brass plate
      image: 'assets/img/fivel.jpg',
      position: '50% 12%',
      text: 'Oversees arrivals, platform security and preliminary luggage inspections. A specialist in the detection of edible goods.',
      maxim: 'Maintains an open-door policy, subject to refreshments.'
    }
  ];
  var TEAMS = [
    {
      name: 'The Culinary Brigade',
      image: 'assets/img/crew/team-culinary-brigade.webp',
      text: 'Culinary expertise from across the subcontinent, held to the standards of the dining car.'
    },
    {
      name: 'The First Class Service Team',
      image: 'assets/img/crew/team-first-class-service.webp',
      text: 'Trained in the traditions of railway hospitality, and in silence.'
    }
  ];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function photo(src, alt) {
    var img = el('img');
    img.loading = 'lazy';
    img.alt = alt;
    img.src = src;
    return img;
  }

  function card(p) {
    var li = el('li', 'crew-card');
    var portrait = el('figure', 'tile crew-portrait');
    var img = photo(p.image, p.name + ', ' + p.title);
    if (p.position) img.style.objectPosition = p.position;
    portrait.append(img);
    var text = el('div', 'crew-text');
    text.append(
      el('h3', 'crew-name', p.name),
      el('div', p.plate ? 'crew-plate' : 'crew-role', p.title),
      el('p', 'crew-bio', p.text),
      el('p', 'crew-maxim', p.maxim)
    );
    li.append(portrait, text);
    return li;
  }

  function team(t) {
    var fig = el('figure', 'crew-team');
    var caption = el('figcaption');
    caption.append(el('b', '', t.name), t.text);
    fig.append(photo(t.image, t.name), caption);
    return fig;
  }

  var row = document.getElementById('crewCards');
  CREW.forEach(function (p) { row.append(card(p)); });

  // Phones: the row scrolls sideways. The hint goes once the visitor has
  // scrolled it, and the dots show which card is in view.
  // On wide screens the row is a grid and CSS hides both.
  var hint = document.getElementById('crewHint');
  var dotBox = document.getElementById('crewDots');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var dots = CREW.map(function (p, i) {
    var dot = el('button', 'crew-dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Show ' + p.name);
    dot.addEventListener('click', function () {
      row.scrollTo({ left: row.children[i].offsetLeft - row.children[0].offsetLeft, behavior: still.matches ? 'auto' : 'smooth' });
    });
    dotBox.append(dot);
    return dot;
  });
  function current() {
    if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 4) return CREW.length - 1;
    var best = 0;
    [].forEach.call(row.children, function (c, i) {
      var gap = Math.abs(c.offsetLeft - row.children[0].offsetLeft - row.scrollLeft);
      var bestGap = Math.abs(row.children[best].offsetLeft - row.children[0].offsetLeft - row.scrollLeft);
      if (gap < bestGap) best = i;
    });
    return best;
  }
  function update() {
    var n = current();
    dots.forEach(function (d, i) {
      if (i === n) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    if (row.scrollLeft > 20) hint.classList.add('is-done');
  }
  row.addEventListener('scroll', update, { passive: true });
  update();
  TEAMS.forEach(function (t) { document.getElementById('crewTeams').append(team(t)); });
})();
