import { FastifyInstance } from 'fastify';

export async function healthRoutes(fastify: FastifyInstance) {
  fastify.get('/api/health', async () => {
    return {
      status: 'ok',
      agent: 'mimo-automation-agent',
      version: '1.0.0',
      mode: 'localhost-only',
      capabilities: ['automation', 'browser', 'files', 'command'],
      security: {
        dryRun: true,
        confirmationRequired: true,
        localhostOnly: true,
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  });
}