import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UI_NOTES_FILE = path.resolve(__dirname, '../.ui-feedback.json');

function uiNotesMiddlewarePlugin() {
  return {
    name: 'covet-ui-notes-middleware',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__ui-notes', (req, res, next) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        if (req.method === 'GET') {
          try {
            const raw = fs.existsSync(UI_NOTES_FILE) ? fs.readFileSync(UI_NOTES_FILE, 'utf-8') : '[]';
            res.statusCode = 200;
            res.end(raw || '[]');
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err.message }));
          }
          return;
        }

        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const parsed = JSON.parse(body || '[]');
              fs.writeFileSync(UI_NOTES_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
              res.statusCode = 200;
              res.end(JSON.stringify({ ok: true, count: Array.isArray(parsed) ? parsed.length : 0 }));
            } catch (err) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        if (req.method === 'DELETE') {
          try {
            fs.writeFileSync(UI_NOTES_FILE, '[]', 'utf-8');
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, count: 0 }));
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err.message }));
          }
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [uiNotesMiddlewarePlugin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://vet-api.142.132.233.38.sslip.io',
        changeOrigin: true,
        secure: true,
      },
      '/health': {
        target: 'https://vet-api.142.132.233.38.sslip.io',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
