// Hostinger / Node.js fallback entrypoint forwarding to the ESM Express server.
import('./server/src/index.js').catch((err) => {
  console.error('[Entrypoint Error]', err);
  process.exit(1);
});
