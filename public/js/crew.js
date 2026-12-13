// The railway staff: edit CREW and TEAMS to change the cards in #staff.
// To replace a placeholder, save the real photo under the same filename in
// assets/img/crew/ (portraits 800 x 1000, group photos 1200 x 800).
(function () {
  var CREW = [
    {
      name: 'R. P. Singh',
      title: 'Chief Conductor',
      image: 'assets/img/crew/crew-rp-singh.webp',
      text: 'Three decades of railway service. Oversees onboard operations, passenger conduct and the timetable.',
      maxim: 'Every departure is a matter of professional honour.'
    },
    {
      name: 'S. R. Rao',
      title: 'Chief Mechanical Engineer',
      image: 'assets/img/crew/crew-sr-rao.webp',
      text: 'Responsible for the mechanical integrity, thermal performance and ventilation of the train. A specialist in pressure differentials.',
      maxim: 'Operational excellence begins at the design stage.'
    },
    {
      name: 'André Trankalis',
      title: 'Executive Chef',
      image: 'assets/img/chef-kitchen.jpg',   // shows until the film plays
      film: 'assets/video/chef.mp4',
      filmLabel: 'THE KITCHEN CAR · 18:52',
      filmNote: 'Twenty-three minutes to dinner. The Chef has noticed the photographer.',
      position: '52% 50%',
      text: 'Leads the dining car\'s culinary programme across six regions of the subcontinent.',
      maxim: 'Culinary excellence must never be compromised for operational convenience.'
    },
    {
      name: 'Mrs. Mehta',
      title: 'Head of Passenger Services',
      image: 'assets/img/crew/crew-mrs-mehta.webp',
      text: 'Oversees the comfort, etiquette and discretion of every first-class passenger.',
      maxim: 'Every guest receives the attention befitting a first-class ticket.'
    },
    {
      name: 'Fivel',
      title: 'Station Master',
      plate: true,   // title on a brass plate
      image: 'assets/img/crew/crew-fivel.webp',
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
    var media = [photo(p.image, p.name + ', ' + p.title)];
    if (p.film) {
      // Played and paused by main.js, like the other .bgv films.
      var film = el('video', 'bgv');
      film.muted = film.loop = film.playsInline = true;
      film.preload = 'none';
      film.src = p.film;
      film.setAttribute('aria-hidden', 'true');
      media.push(film);
    }
    media.forEach(function (m) {
      if (p.position) m.style.objectPosition = p.position;
      portrait.append(m);
    });
    if (p.filmNote) {
      var note = el('figcaption', 'crew-film-note');
      note.append(el('span', '', p.filmLabel), p.filmNote);
      portrait.append(note);
    }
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

  CREW.forEach(function (p) { document.getElementById('crewCards').append(card(p)); });
  TEAMS.forEach(function (t) { document.getElementById('crewTeams').append(team(t)); });
})();
