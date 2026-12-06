import { reserveQuestion } from '../lib/penguin-quota.js';
import { answerQuestion } from '../lib/penguin-answers.js';

const MAX_BODY = 4096;
const MAX_QUESTION = 350;
function reply(body, status = 200, headers = {}) {
  return Response.json(body, {status, headers:{'Cache-Control':'no-store', ...headers}});
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') return reply({error:'Use POST.'}, 405, {Allow:'POST'});
    const origin = request.headers.get('origin');
    if ((origin && origin !== new URL(request.url).origin) || request.headers.get('sec-fetch-site') === 'cross-site') {
      return reply({error:'Ask from the KJ OS desktop.'}, 403);
    }
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return reply({error:'Send a question as JSON.'}, 415);
    }
    if (Number(request.headers.get('content-length')) > MAX_BODY) {
      return reply({error:'That question is too long.'}, 413);
    }

    let question;
    try {
      const reader = request.body?.getReader();
      const decoder = new TextDecoder();
      let size = 0;
      let body = '';
      if (reader) {
        for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
          size += chunk.value.byteLength;
          if (size > MAX_BODY) {
            await reader.cancel();
            return reply({error:'That question is too long.'}, 413);
          }
          body += decoder.decode(chunk.value, {stream:true});
        }
      }
      const input = JSON.parse(body + decoder.decode());
      question = typeof input?.question === 'string' ? input.question.trim() : '';
    } catch {
      return reply({error:'I couldn’t read that question.'}, 400);
    }
    if (!question || question.length > MAX_QUESTION) {
      return reply({error:'Keep your question between 1 and 350 characters.'}, 400);
    }

    try {
      const quota = await reserveQuestion();
      if (!quota.accepted) {
        const retryAfter = Math.max(1, Math.ceil((Date.parse(quota.retryAt) - Date.now()) / 1000));
        return reply({code:'daily_limit', retryAt:quota.retryAt,
          error:'I’m too sleepy for another question. Come back tomorrow after midnight, Sabah time!'},
        429, {'Retry-After':String(retryAfter)});
      }
    } catch {
      return reply({error:'My question counter is unavailable right now. Try again in a moment.'}, 503);
    }

    return reply(await answerQuestion(question));
  }
};
