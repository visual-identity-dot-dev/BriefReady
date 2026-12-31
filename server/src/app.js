import express from 'express';
import cors from 'cors';
import { analyzeRequest } from './analyze.js';

export const app = express();
app.use(cors({
  origin(origin, callback) {
    const clientOrigin = process.env.CLIENT_ORIGIN;
    callback(null, Boolean(origin && clientOrigin && origin === clientOrigin));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.post('/api/analyze', (request, response) => {
  const input = request.body?.request;

  if (typeof input !== 'string' || !input.trim()) {
    return response.status(400).json({
      error: 'Request must be a non-empty string.',
    });
  }
  if (input.length > 10000) {
    return response.status(413).json({
      error: 'Request must be 10,000 characters or fewer.',
    });
  }

  return response.json(analyzeRequest(input));
});

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  if (error.type === 'entity.too.large') {
    return response.status(413).json({
      error: 'Request body must be 20 KB or smaller.',
    });
  }
  console.error(error);
  return response.status(500).json({ error: 'An unexpected server error occurred.' });
});

export default app;
