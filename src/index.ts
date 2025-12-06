import { Elysia } from 'elysia';
import { documentRoutes } from './routes/docparser';

const app = new Elysia()
  .get('/', () => ({
    message: 'Dictate API',
    version: '0.1.0',
    endpoints: {
      document: 'POST /document',
    },
  }))
  .use(documentRoutes)
  .listen({
    hostname: '0.0.0.0',
    port: Number(process.env.PORT) || 3000,
  });

console.log(
  `🦊 Dictate API is running at ${app.server?.hostname}:${app.server?.port}`
);
