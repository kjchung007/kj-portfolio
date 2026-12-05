import { neon } from '@neondatabase/serverless';

function reply(body, status = 200) {
  return Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return new Response(null, {status:405, headers:{Allow:'POST'}});
    }

    if (request.headers.get('sec-fetch-site') === 'cross-site') {
      return reply({error:'Send feedback from the portfolio page.'}, 403);
    }
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return reply({error:'Send feedback from the portfolio page.'}, 415);
    }
    if (Number(request.headers.get('content-length')) > 10000) {
      return reply({error:'The feedback message is too long.'}, 413);
    }

    let input;
    try {
      const body = await request.text();
      if (body.length > 10000) return reply({error:'The feedback message is too long.'}, 413);
      input = JSON.parse(body);
    } catch {
      return reply({error:'The feedback message could not be read.'}, 400);
    }
    const message = typeof input?.message === 'string' ? input.message.trim() : '';
    const email = typeof input?.email === 'string' ? input.email.trim() : '';
    if (!message || message.length > 2000) {
      return reply({error:'Enter a message between 1 and 2,000 characters.'}, 400);
    }
    if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      return reply({error:'Enter a valid email address or leave it blank.'}, 400);
    }
    if (input.website) return reply({ok:true});

    const connection = process.env.DATABASE_URL;
    if (!connection) return reply({error:'The feedback inbox is unavailable right now. Your draft is still here.'}, 503);
    try {
      const sql = neon(connection);
      const [, saved] = await sql.transaction([
        sql`SELECT pg_advisory_xact_lock(76199043)`,
        sql`INSERT INTO feedback (message, email)
          SELECT ${message}, ${email || null}
          WHERE (SELECT count(*) FROM feedback WHERE created_at >= now() - interval '1 hour') < 30
          RETURNING id`
      ]);
      if (!saved.length) return reply({error:'The inbox is busy. Try again later. Your draft is still here.'}, 429);
      return reply({ok:true}, 201);
    } catch {
      return reply({error:'The feedback inbox is unavailable right now. Your draft is still here.'}, 503);
    }
  }
};
