import logger from '../utils/logger.js';

console.log('🔧 [HEALTH] Loading health-check route...');

export default async (req, res) => {
  console.log('🏥 [HEALTH] GET /health endpoint called');
  logger.info('GET /health called');
  
  res.json({
    status: 'ok',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
};

console.log('✅ [HEALTH] Health-check route loaded');