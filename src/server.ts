import Fastify from 'fastify';
import cors from '@fastify/cors';
import { healthRoutes } from './routes/health.js';
import { automationRoutes } from './routes/automation.js';

const fastify = Fastify({ logger: true });

// CORS - only allow localhost and GitHub Pages
await fastify.register(cors, {
  origin: [
    'http://localhost:4321',
    'http://localhost:3000',
    'http://127.0.0.1:4321',
    'https://falses00.github.io',
  ],
  methods: ['GET', 'POST'],
});

// Routes
await fastify.register(healthRoutes);
await fastify.register(automationRoutes, { prefix: '/api/automation' });

// Start - only listen on localhost
const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '8799');
    await fastify.listen({ port, host: '127.0.0.1' });
    console.log(`🤖 MIMO Automation Agent running at http://127.0.0.1:${port}`);
    console.log('⚠️  Only accessible from localhost for security');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();