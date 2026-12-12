// POST { "ticket": "..." } -> that one passenger's reservation, or 404.
// The guest list is bundled with the function and is never served or returned whole.
import guests from './data/guests.json' with { type: 'json' };

const HEADERS = { 'Cache-Control': 'no-store' };

function normalise(ticket) {
  return String(ticket).replace(/\s+/g, '').toUpperCase().replace(/^0+/, '');
}

export default async function reservation(req) {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { ...HEADERS, Allow: 'POST' } });
  }

  let ticket;
  try {
    ticket = (await req.json())?.ticket;
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400, headers: HEADERS });
  }

  const isText = typeof ticket === 'string' || typeof ticket === 'number';
  const wanted = isText ? normalise(ticket) : '';
  const guest = wanted && guests.find((g) => normalise(g.ticket) === wanted);
  if (!guest) {
    return Response.json({ error: 'Not found' }, { status: 404, headers: HEADERS });
  }

  const { title, firstName, lastName, coach, seat } = guest;
  return Response.json({ title, firstName, lastName, coach, seat }, { headers: HEADERS });
}
