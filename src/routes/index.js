import { Router } from 'express';
import healthCheck from './health-check.js';
import stripeRouter from './stripe.js';
import contactRouter from './contact.js';

console.log('🔧 [ROUTES] Loading route modules...');

export default function routes() {
  const router = Router();

  console.log('🔧 [ROUTES] Registering health check route...');
  router.get('/health', healthCheck);
  console.log('✅ [ROUTES] Health check route registered at GET /health');

  console.log('🔧 [ROUTES] Registering contact routes...');
  router.use('/contact', contactRouter);
  console.log('✅ [ROUTES] Contact routes mounted at /contact');

  console.log('🔧 [ROUTES] Registering stripe routes...');
  router.use('/stripe', stripeRouter);
  console.log('✅ [ROUTES] Stripe routes registered at /stripe');

  console.log('✅ [ROUTES] All routes registered successfully');
  console.log('📋 [ROUTES] Available endpoints:');
  console.log('   - GET /hcgi/api/health');
  console.log('   - POST /hcgi/api/contact/submit');
  console.log('   - POST /hcgi/api/stripe/create-checkout');
  console.log('   - GET /hcgi/api/stripe/session/:sessionId');

  return router;
}

console.log('✅ [ROUTES] Route index loaded');