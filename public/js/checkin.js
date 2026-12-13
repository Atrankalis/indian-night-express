// Passenger check-in: ticket lookup -> particulars -> boarding.
// Markup and fixed text are in index.html (#checkin). The text here is only
// what changes while the window is open.
(function () {
  var LOOKUP_URL = '/.netlify/functions/reservation';
  var TIMEOUT = 20000;
  var TEXT = {
    loading: 'The clerk is consulting the ledger…',
    empty: 'Kindly enter the number printed on your ticket.',
    noMatch: 'The clerk finds no such ticket in the ledger. Check the number on your ticket and try again.',
    lineDown: 'The telegraph line is down. Please try again in a moment.',
    notMe: 'The clerk begs your pardon. Kindly check the number on your ticket.',
    greeting: 'Good evening, {title} {firstName} {lastName}.',
    confirmed: 'Your reservation is confirmed. {coach}, seat {seat}.',
    submit: 'Request clearance',
    sending: 'Stamping your ticket…',
    notSent: 'The telegraph line is down. Your particulars were NOT sent. Please try again.',
    retry: 'Try again',
    awaits: 'Your journey awaits, {title} {lastName}.'
  };
  // Passengers with their own lines. Matched on the first name the reservation
  // function returns, so that no real ticket number appears in public code.
  var SPECIAL = {
    'Ida': {
      birthday: true,
      line: 'The Company has been expecting you. Tonight\'s journey runs in your honour.',
      awaits: 'The train waits for you, {title} {lastName}.'
    },
    'André': {
      line: 'Your conductor\'s uniform has been pressed and is waiting in the guard\'s van.'
    }
  };

  // Waitlist, reservation against cancellation, confirmed: as on Indian railways.
  var BOARD = {
    waiting: ['WL 7', 'Waitlist'],
    rac: ['RAC', 'Reservation against cancellation'],
    confirmed: ['CNF', 'Confirmed']
  };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  var $ = function (id) { return document.getElementById(id); };
  var guest = null;    // the reservation, plus the ticket number
  var step = 1;
  var busy = false;

  function fill(text) {
    return text.replace(/\{(\w+)\}/g, function (_, key) { return guest[key]; });
  }
  function special() { return (guest && SPECIAL[guest.firstName.normalize('NFC')]) || {}; }

  // Same rules as the function; written back in the six-digit form on the tickets.
  function tidyTicket(value) {
    var t = value.replace(/\s+/g, '').toUpperCase().replace(/^0+/, '');
    return t && t.padStart(6, '0');
  }

  function request(url, options) {
    var abort = new AbortController();
    var timer = setTimeout(function () { abort.abort(); }, TIMEOUT);
    options.signal = abort.signal;
    return fetch(url, options).finally(function () { clearTimeout(timer); });
  }

  function focusTop(el) {
    $('checkinBody').scrollTop = 0;
    el.focus({ preventScroll: true });
  }

  function showStep(n) {
    step = n;
    document.querySelectorAll('[data-ci-step]').forEach(function (s) { s.hidden = +s.dataset.ciStep !== n; });
    document.querySelectorAll('[data-ci-name]').forEach(function (li) {
      if (+li.dataset.ciName === n) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
  }

  function showFound(found) {
    $('ci-lookup').hidden = found;
    $('ci-found').hidden = !found;
  }

  function wait(ms) { return new Promise(function (done) { setTimeout(done, ms); }); }

  // Turns the four flaps to a status. Without one, the board is blank.
  function flip(status) {
    var text = (status ? status[0] : '').padEnd(4);
    $('ci-board').hidden = !status;   // nothing to show until a lookup starts
    $('ci-board-note').textContent = status ? status[1] : '\u00a0';
    document.querySelectorAll('.ci-flap').forEach(function (flap, i) {
      clearInterval(flap.timer);
      if (!status || still.matches) { flap.textContent = text[i]; return; }
      var left = 3 + i;
      flap.timer = setInterval(function () {
        left -= 1;
        flap.textContent = left ? 'ACFLNRW7'[Math.floor(Math.random() * 8)] : text[i];
        flap.animate([{ transform: 'rotateX(-80deg)' }, { transform: 'none' }], { duration: 70 });
        if (!left) clearInterval(flap.timer);
      }, 75);
    });
  }

  function ticketError(text) {
    $('ci-ticket-error').textContent = text;
    if (text) $('ci-ticket').setAttribute('aria-invalid', 'true');
    else $('ci-ticket').removeAttribute('aria-invalid');
  }

  function sendError(text) {
    $('ci-send-error').textContent = text;
    $('ci-send').textContent = text ? TEXT.retry : TEXT.submit;
  }

  function reset() {
    guest = null;
    $('ci-lookup').reset();
    $('ci-particulars').reset();
    ticketError('');
    sendError('');
    flip(null);
    showFound(false);
    showStep(1);
  }

  /* ---------- Step 1: ticket ---------- */
  function lookup(e) {
    e.preventDefault();
    if (busy) return;
    var ticket = tidyTicket($('ci-ticket').value);
    ticketError('');
    if (!$('ci-ticket').value.trim()) {
      ticketError(TEXT.empty);
      $('ci-ticket').focus();
      return;
    }
    busy = true;
    $('ci-ticket').readOnly = true;
    $('ci-consult').setAttribute('aria-disabled', 'true');
    $('ci-ticket-status').textContent = TEXT.loading;
    flip(BOARD.waiting);
    $('ci-board').focus({ preventScroll: true });   // also puts the phone keyboard away
    $('ci-board').scrollIntoView({ block: 'nearest' });
    var queue = wait(900).then(function () { if (busy) flip(BOARD.rac); return wait(900); });
    request(LOOKUP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticket: ticket })
    }).then(function (res) {
      // A 404 that is not ours (function missing) is a fault, not a wrong number.
      var ours = (res.headers.get('Content-Type') || '').indexOf('application/json') === 0;
      if (res.status === 404 && ours) return null;
      if (!res.ok) throw new Error('Lookup failed: ' + res.status);
      return res.json();
    }).then(function (found) {
      if (!found) return null;
      // Confirmed only once the ledger has the passenger.
      return queue.then(function () { flip(BOARD.confirmed); return wait(1100); }).then(function () { return found; });
    }).then(function (found) {
      if (!found) {
        flip(null);
        ticketError(TEXT.noMatch);
        $('ci-ticket').focus();
        return;
      }
      if (!guest || guest.ticket !== ticket) {   // another passenger: start afresh
        $('ci-particulars').reset();
        sendError('');
      }
      found.ticket = ticket;
      guest = found;
      $('ci-greeting').textContent = fill(TEXT.greeting);
      $('ci-line').textContent = special().line || fill(TEXT.confirmed);
      $('ci-birthday-field').hidden = !!special().birthday;
      showFound(true);
      focusTop($('ci-greeting'));
    }).catch(function () {
      flip(null);
      ticketError(TEXT.lineDown);
      $('ci-ticket').focus();
    }).finally(function () {
      busy = false;
      $('ci-ticket').readOnly = false;
      $('ci-consult').removeAttribute('aria-disabled');
      $('ci-ticket-status').textContent = '';
    });
  }

  /* ---------- Step 2: particulars ---------- */
  function send(e) {
    e.preventDefault();
    if (busy) return;
    var form = $('ci-particulars').elements;
    var companion = form.companion.checked;
    // Field names must match the hidden form "checkin" in index.html.
    var data = new URLSearchParams({
      'form-name': 'checkin',
      'bot-field': '',   // spam trap: always empty from a real passenger
      ticket: guest.ticket,
      fullName: guest.title + ' ' + guest.firstName + ' ' + guest.lastName,
      coach: guest.coach,
      seat: guest.seat,
      allergies: form.allergies.value.trim(),
      spice: form.spice.value,
      companion: companion ? 'Yes' : 'No',
      birthdayMessage: special().birthday ? '' : form.birthdayMessage.value.trim()
    });
    busy = true;
    sendError('');
    $('ci-fields').disabled = true;
    $('ci-send').setAttribute('aria-disabled', 'true');
    $('ci-back').setAttribute('aria-disabled', 'true');
    $('ci-send-status').textContent = TEXT.sending;
    request('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: data.toString()
    }).then(function (res) {
      if (!res.ok) throw new Error('Check-in not accepted: ' + res.status);
      showBoarding(companion);
    }).catch(function () {
      sendError(TEXT.notSent);
      $('ci-send').focus();
      $('ci-send').scrollIntoView({ block: 'nearest' });
    }).finally(function () {
      busy = false;
      $('ci-fields').disabled = false;
      $('ci-send').removeAttribute('aria-disabled');
      $('ci-back').removeAttribute('aria-disabled');
      $('ci-send-status').textContent = '';
    });
  }

  /* ---------- Step 3: boarding ---------- */
  function showBoarding(companion) {
    $('ci-awaits').textContent = fill(special().awaits || TEXT.awaits);
    $('ci-stub-number').textContent = guest.ticket;
    $('ci-sum-passenger').textContent = fill('{firstName} {lastName}');
    $('ci-sum-seat').textContent = fill('{coach}, seat {seat}');
    $('ci-companion-note').hidden = !companion;
    showStep(3);
    focusTop($('ci-awaits'));
  }

  document.addEventListener('DOMContentLoaded', function () {
    var dialog = $('checkin');
    function open(e) {
      // Focus returns here on close. The mobile menu has closed by now, so use its button.
      var opener = e.currentTarget.offsetParent ? e.currentTarget : $('menuBtn');
      opener.focus({ preventScroll: true });
      dialog.showModal();
      if (step === 1) (guest && !$('ci-found').hidden ? $('ci-greeting') : $('ci-ticket')).focus();
      else focusTop(step === 2 ? $('ci-particulars-title') : $('ci-awaits'));
    }
    document.querySelectorAll('[data-checkin]').forEach(function (b) { b.addEventListener('click', open); });
    // Esc closes a modal <dialog> natively, and the browser returns focus to the
    // button that opened it. Unsent answers are kept; a completed check-in starts afresh.
    dialog.addEventListener('close', function () { if (step === 3) reset(); });
    $('ci-close').addEventListener('click', function () { dialog.close(); });
    $('ci-return').addEventListener('click', function () { dialog.close(); });

    $('ci-lookup').addEventListener('submit', lookup);
    $('ci-yes').addEventListener('click', function () { showStep(2); focusTop($('ci-particulars-title')); });
    $('ci-no').addEventListener('click', function () {
      flip(null);
      showFound(false);
      ticketError(TEXT.notMe);
      $('ci-ticket').focus();
      $('ci-ticket').select();
    });
    $('ci-particulars').addEventListener('submit', send);
    $('ci-back').addEventListener('click', function () {
      if (busy) return;
      showStep(1);
      focusTop($('ci-greeting'));
    });
  });
})();
