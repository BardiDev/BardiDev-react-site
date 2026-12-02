import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { appendFile, mkdir, chmod } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.API_PORT || 3001);
const dataDir = path.join(__dirname, 'data');
const messageFile = path.join(dataDir, 'messages.jsonl');
app.disable('x-powered-by');
app.set('trust proxy', 'loopback');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '12kb', strict: true }));

const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many messages from this network. Please try again later.' } });
const schema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(8).max(5000),
  website: z.string().max(200).optional().default('')
});

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'bardidev-api' }));

// Cloudflare adds CF-IPCountry when IP Geolocation is enabled for the zone.
// Iran visitors are served the Aparat embed; all other/unknown regions use YouTube.
app.get('/api/video-source', (req, res) => {
  const country = String(req.get('cf-ipcountry') || '').trim().toUpperCase();
  const source = country === 'IR' ? 'aparat' : 'youtube';
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Vary', 'CF-IPCountry');
  res.json({ source, country: country || null, detected: Boolean(country) });
});
app.post('/api/contact', contactLimiter, async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Please check the form fields.' });
  const payload = parsed.data;
  // Honeypot: answer generically, but do not store likely bot submissions.
  if (payload.website) return res.status(202).json({ ok: true });
  const record = { receivedAt: new Date().toISOString(), name: payload.name, email: payload.email, subject: payload.subject, message: payload.message };
  try {
    await mkdir(dataDir, { recursive: true, mode: 0o700 });
    await appendFile(messageFile, JSON.stringify(record) + '\n', { encoding: 'utf8', mode: 0o600 });
    await chmod(messageFile, 0o600).catch(() => {});
    // Optional email notification. A message remains saved even if email settings fail.
    if (process.env.SMTP_HOST && process.env.SMTP_FROM && process.env.CONTACT_TO) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' } : undefined
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: process.env.CONTACT_TO,
        replyTo: payload.email,
        subject: `[BardiDev] ${payload.subject || 'New private message'}`,
        text: `From: ${payload.name} <${payload.email}>\nReceived: ${record.receivedAt}\n\n${payload.message}`
      }).catch(err => console.error('SMTP notification failed; message is saved locally:', err.message));
    }
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.error('Could not store contact message:', error.message);
    return res.status(500).json({ error: 'Message storage failed.' });
  }
});
app.use('/api', (_req, res) => res.status(404).json({ error: 'API endpoint not found.' }));
app.listen(port, '127.0.0.1', () => console.log(`BardiDev contact API listening on 127.0.0.1:${port}`));
