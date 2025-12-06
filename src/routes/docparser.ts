import { Elysia, t } from 'elysia';
import crypto from 'crypto';

export const documentRoutes = new Elysia()
  .post('/document', async ({ body, set }) => {
    const { file } = body;

    if (!file) {
      set.status = 400;
      return {
        error: 'Bad Request',
        message: 'No file provided',
      };
    }

    // Generate a unique job ID
    const jobId = crypto.randomUUID();

    console.log(`Job ${jobId}: Queued document ${file.name}`);

    return {
      jobId,
      status: 'queued',
    };
  }, {
    body: t.Object({
      file: t.File({
        type: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      }),
    }),
  });
