import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

console.log('🔧 [STARTUP] Starting server...');
console.log('🔧 [STARTUP] Loading environment variables...');

import routes from './routes/index.js';
import { errorMiddleware } from './middleware/index.js';
import logger from './utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

console.log('✅ [STARTUP] Environment variables loaded');
console.log('✅ [STARTUP] Express app initialized');

logger.info('🔧 [STARTUP] Starting server...');
logger.info('🔧 [STARTUP] Loading environment variables...');

process.on('uncaughtException', (error) => {
  console.error('❌ [ERROR] Uncaught exception:', error);
  logger.error('Uncaught exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ [ERROR] Unhandled rejection at:', promise, 'reason:', reason);
  logger.error('Unhandled rejection at:', promise, 'reason:', reason);
});

process.on('SIGINT', async () => {
  console.log('⚠️ [SHUTDOWN] Interrupted');
  logger.info('Interrupted');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('⚠️ [SHUTDOWN] SIGTERM signal received');
  logger.info('SIGTERM signal received');
  await new Promise(resolve => setTimeout(resolve, 3000));
  console.log('⚠️ [SHUTDOWN] Exiting');
  logger.info('Exiting');
  process.exit();
});

console.log('🔧 [STARTUP] Initializing middleware...');
logger.info('🔧 [STARTUP] Initializing middleware...');

app.use(helmet());
console.log('✅ [STARTUP] Helmet middleware initialized');
logger.info('✅ [STARTUP] Helmet middleware initialized');

app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
}));
console.log('✅ [STARTUP] CORS middleware initialized');
logger.info('✅ [STARTUP] CORS middleware initialized');

app.use(morgan('combined'));
console.log('✅ [STARTUP] Morgan middleware initialized');
logger.info('✅ [STARTUP] Morgan middleware initialized');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
console.log('✅ [STARTUP] Body parsing middleware initialized');
logger.info('✅ [STARTUP] Body parsing middleware initialized');

console.log('🔧 [STARTUP] Mounting API routes...');
logger.info('🔧 [STARTUP] Mounting API routes...');

// (1) API routes FIRST - mounted at /hcgi/api
app.use('/hcgi/api', routes());

console.log('✅ [STARTUP] Routes mounted successfully at /hcgi/api');
logger.info('✅ [STARTUP] Routes mounted successfully at /hcgi/api');

console.log('🔧 [STARTUP] Setting up static file serving...');
logger.info('🔧 [STARTUP] Setting up static file serving...');

// (2) Static file serving for React build
const distPath = join(__dirname, '../../apps/web/dist');
console.log('📁 [STARTUP] Checking for dist directory at:', distPath);
logger.info('Checking for dist directory', { path: distPath });

if (existsSync(distPath)) {
  console.log('✅ [STARTUP] dist/ directory found, serving static files');
  logger.info('dist/ directory found, serving static files', { path: distPath });
  app.use(express.static(distPath));
  console.log('✅ [STARTUP] Static file serving configured');
  logger.info('✅ [STARTUP] Static file serving configured');
} else {
  console.warn('⚠️ [STARTUP] Warning: dist/ directory not found. React build may not be complete.');
  logger.warn('Warning: dist/ directory not found. React build may not be complete.', { path: distPath });
}

// (3) Error middleware
app.use(errorMiddleware);
console.log('✅ [STARTUP] Error middleware initialized');
logger.info('✅ [STARTUP] Error middleware initialized');

// (4) SPA catch-all middleware LAST - serves index.html for all non-API, non-static routes
// This allows React Router to handle client-side routing
const indexPath = join(__dirname, '../../apps/web/dist/index.html');
console.log('📄 [STARTUP] React index.html path:', indexPath);
logger.info('React index.html path', { path: indexPath });

app.use((req, res) => {
  // Skip API routes - they should have been handled by routes() middleware
  if (req.path.startsWith('/hcgi/api/')) {
    console.log('🔄 [ROUTER] API route not found:', req.path);
    logger.info('API route not found', { path: req.path });
    return res.status(404).json({ error: 'Route not found' });
  }

  // Check if dist directory exists before trying to serve index.html
  if (!existsSync(distPath)) {
    console.warn('⚠️ [ROUTER] dist/ directory not found, cannot serve SPA');
    logger.warn('dist/ directory not found, cannot serve SPA', { path: distPath });
    return res.status(503).json({
      error: 'Service Unavailable',
      message: 'React build not found. Please build the frontend.',
    });
  }

  console.log('🔄 [ROUTER] Catch-all middleware triggered for:', req.path);
  logger.info('Catch-all middleware triggered for non-API path', { path: req.path });

  console.log('📄 [ROUTER] Serving index.html from:', indexPath);
  logger.info('Serving index.html for React Router', { path: indexPath });

  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error('❌ [ROUTER] Error serving index.html:', err.message);
      logger.error('Error serving index.html', { error: err.message, path: indexPath });
      res.status(404).json({ error: 'Route not found' });
    }
  });
});

const port = process.env.PORT || 3001;

console.log(`🚀 [STARTUP] Server running on PORT ${port}`);
console.log(`🚀 [STARTUP] API Server running on http://localhost:${port}`);
logger.info(`🚀 [STARTUP] Server running on PORT ${port}`);
logger.info(`🚀 [STARTUP] API Server running on http://localhost:${port}`);

app.listen(port, () => {
  console.log(`✅ [STARTUP] Server successfully started and listening on PORT ${port}`);
  console.log(`✅ [STARTUP] Backend server running on port ${port}`);
  console.log(`✅ [STARTUP] API endpoints available at http://localhost:${port}/hcgi/api`);
  logger.info(`✅ [STARTUP] Server successfully started and listening on PORT ${port}`);
  logger.info(`✅ [STARTUP] Backend server running on port ${port}`);
  logger.info(`✅ [STARTUP] API endpoints available at http://localhost:${port}/hcgi/api`);
});

export default app;
