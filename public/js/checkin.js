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
      if (!found) {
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
      ticket: guest.ticket,
      fullName: guest.title + ' ' + guest.firstName + ' ' + guest.lastName,
      coach: guest.coach,
      seat: guest.seat,
      companion: companion ? 'Yes' : 'No',
      spice: form.spice.value,
      allergies: form.allergies.value.trim(),
      drinks: form.drinks.value,
      gramophone: form.gramophone.value.trim(),
      telegraph: form.telegraph.value.trim(),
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
    $('ci-sum-passenger').textContent = fill('{firstName} {lastName}');
    $('ci-sum-seat').textContent = fill('{coach}, seat {seat}');
    $('ci-companion-note').hidden = !companion;
    showStep(3);
    focusTop($('ci-awaits'));
  }

  document.addEventListener('DOMContentLoaded', function () {
    var dialog = $('checkin');
    $('checkinBtn').addEventListener('click', function () {
      dialog.showModal();
      if (step === 1) (guest && !$('ci-found').hidden ? $('ci-greeting') : $('ci-ticket')).focus();
      else focusTop(step === 2 ? $('ci-particulars-title') : $('ci-awaits'));
    });
    // Esc closes a modal <dialog> natively, and the browser returns focus to the
    // hero button. Unsent answers are kept; a completed check-in starts afresh.
    dialog.addEventListener('close', function () { if (step === 3) reset(); });
    $('ci-close').addEventListener('click', function () { dialog.close(); });
    $('ci-return').addEventListener('click', function () { dialog.close(); });

    $('ci-lookup').addEventListener('submit', lookup);
    $('ci-yes').addEventListener('click', function () { showStep(2); focusTop($('ci-particulars-title')); });
    $('ci-no').addEventListener('click', function () {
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
