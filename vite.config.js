import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import geminiWordHandler from './api/gemini-word.js'

function apiDevFunctionsPlugin() {
  return {
    name: 'api-dev-functions',
    configureServer(server) {
      server.middlewares.use('/api/gemini-word', async (req, res) => {
        const latestEnv = loadEnv('development', process.cwd(), '');
        if (latestEnv.GEMINI_API_KEY) process.env.GEMINI_API_KEY = latestEnv.GEMINI_API_KEY;
        if (latestEnv.GEMINI_MODEL) process.env.GEMINI_MODEL = latestEnv.GEMINI_MODEL;

        const chunks = [];
        for await (const chunk of req) {
          chunks.push(chunk);
        }
        const rawBody = Buffer.concat(chunks).toString('utf8');

        const mockReq = {
          method: req.method,
          headers: req.headers,
          body: rawBody,
        };

        const mockRes = {
          statusCode: 200,
          status(code) {
            this.statusCode = code;
            return this;
          },
          json(payload) {
            res.statusCode = this.statusCode;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(payload));
          },
        };

        await geminiWordHandler(mockReq, mockRes);
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }
  if (env.GEMINI_MODEL && !process.env.GEMINI_MODEL) {
    process.env.GEMINI_MODEL = env.GEMINI_MODEL;
  }

  return {
    plugins: [react(), tailwindcss(), apiDevFunctionsPlugin()],
  };
});
