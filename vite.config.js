import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { handler as geminiWordHandler } from './netlify/functions/gemini-word.js'

function netlifyDevFunctionsPlugin() {
  return {
    name: 'netlify-dev-functions',
    configureServer(server) {
      server.middlewares.use('/.netlify/functions/gemini-word', async (req, res) => {
        const latestEnv = loadEnv('development', process.cwd(), '');
        if (latestEnv.GEMINI_API_KEY) process.env.GEMINI_API_KEY = latestEnv.GEMINI_API_KEY;
        if (latestEnv.GEMINI_MODEL) process.env.GEMINI_MODEL = latestEnv.GEMINI_MODEL;

        const chunks = [];
        for await (const chunk of req) {
          chunks.push(chunk);
        }
        const body = Buffer.concat(chunks).toString('utf8');

        const result = await geminiWordHandler({
          httpMethod: req.method,
          body,
          headers: req.headers,
        });

        res.statusCode = result.statusCode || 200;
        if (result.headers) {
          for (const [k, v] of Object.entries(result.headers)) {
            res.setHeader(k, v);
          }
        }
        res.end(result.body);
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
    plugins: [react(), tailwindcss(), netlifyDevFunctionsPlugin()],
  };
});
