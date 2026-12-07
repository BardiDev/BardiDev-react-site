import { z } from 'zod';
import { allowOrigin, fetchOptions, HttpError, json, limitRequest, readJson } from './http.js';

const contact = z.strictObject({
  name: z.string().trim().min(1).max(80),
  email: z.email().max(180),
  subject: z.string().trim().max(120).default(''),
  message: z.string().trim().min(8).max(5000),
  website: z.string().max(200).default(''),
  token: z.string().min(1).max(2048)
});

export async function sendContact(request, env, site, fetcher) {
  allowOrigin(request, site.origin);
  await limitRequest(request, env.CONTACT_LIMIT, 'contact');
  if (!env.TURNSTILE_SECRET || !env.CONTACT_TO || !env.CONTACT_FROM || !env.EMAIL?.send) {
    throw new HttpError(503, 'notConfigured');
  }
  const parsed = contact.safeParse(await readJson(request, 40 * 1024));
  if (!parsed.success) throw new HttpError(400, 'invalidContact');
  const payload = parsed.data;
  if (payload.website) return json({ok: true}, 202);
  const body = new URLSearchParams({secret: env.TURNSTILE_SECRET, response: payload.token});
  const address = request.headers.get('CF-Connecting-IP');
  if (address) body.set('remoteip', address);
  const response = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', fetchOptions({method: 'POST', body}));
  if (!response.ok) throw new HttpError(502, 'verificationUnavailable');
  const verification = await response.json();
  if (verification.success !== true || verification.action !== 'contact' || verification.hostname !== site.hostname) {
    throw new HttpError(400, 'verificationFailed');
  }
  try {
    await env.EMAIL.send({
      from: env.CONTACT_FROM, to: env.CONTACT_TO, replyTo: payload.email,
      subject: 'BardiDev · ' + (payload.subject.replace(/[\r\n]+/g, ' ') || 'Contact message'),
      text: 'Name: ' + payload.name + '\nEmail: ' + payload.email + '\n\n' + payload.message
    });
  } catch {
    throw new HttpError(502, 'deliveryFailed');
  }
  return json({ok: true}, 201);
}
