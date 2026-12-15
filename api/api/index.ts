/**
 * Vercel serverless entry. Every request is rewritten here (see vercel.json).
 * The Express app is created once per warm instance and reused.
 *
 * If the Firebase settings are wrong, the app can't start. Instead of a bare
 * 500 FUNCTION_INVOCATION_FAILED, every request then gets a JSON answer saying
 * which setting is wrong (never the secret values themselves).
 */
import express from 'express';
import { createApp } from '../src/app.js';
import { createFirebaseDeps, normalizePrivateKey } from '../src/lib/firebase.js';

function settingsReport(err: unknown) {
  const env = process.env;
  const raw = env.FIREBASE_PRIVATE_KEY ?? '';
  const key = normalizePrivateKey(raw) ?? '';
  const body = key.replace(/-----[A-Z ]+-----/g, '').replace(/\s/g, '');
  const required = ['FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY', 'FIREBASE_STORAGE_BUCKET'];
  return {
    ok: false,
    error: 'The API could not start: check the Firebase environment variables in Vercel, then redeploy.',
    detail: err instanceof Error ? err.message.split('\n')[0] : String(err),
    missing: required.filter((k) => !env[k]),
    projectId: env.FIREBASE_PROJECT_ID ?? null,
    clientEmail: env.FIREBASE_CLIENT_EMAIL ?? null,
    privateKey: {
      pastedLength: raw.length,
      hasBegin: raw.includes('BEGIN PRIVATE KEY'),
      hasEnd: raw.includes('END PRIVATE KEY'),
      // A complete 2048-bit service-account key has about 1620 base64 characters.
      base64Characters: body.length,
    },
  };
}

let app: express.Express;
try {
  app = createApp(createFirebaseDeps());
} catch (err) {
  console.error('PanelKit API failed to start:', err instanceof Error ? err.message : err);
  const report = settingsReport(err);
  app = express();
  app.use((_req, res) => { res.status(500).json(report); });
}

export default app;
