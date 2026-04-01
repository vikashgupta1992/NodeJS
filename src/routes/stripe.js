import express from 'express';
import Stripe from 'stripe';
import logger from '../utils/logger.js';

console.log('🔧 [STRIPE] Loading stripe router...');

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create Checkout Session
router.post('/create-checkout', async (req, res) => {
  console.log('💳 [STRIPE] POST /stripe/create-checkout endpoint called');
  logger.info('POST /stripe/create-checkout received');
  
  // Set Content-Type BEFORE any response
  res.setHeader('Content-Type', 'application/json');
  
  const { amount, productName, successUrl, cancelUrl } = req.body;

  if (!amount || !productName || !successUrl || !cancelUrl) {
    console.log('❌ [STRIPE] Validation failed - missing required fields');
    logger.warn('POST /stripe/create-checkout validation failed - missing required fields');
    return res.status(400).json({
      success: false,
      error: 'Missing required fields: amount, productName, successUrl, cancelUrl',
    });
  }

  console.log('✅ [STRIPE] Validation passed, creating checkout session...');
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'inr',
        product_data: { name: productName },
        unit_amount: Math.round(amount * 100), // Convert INR to paise
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: successUrl,
    cancel_url: cancelUrl,
  });

  console.log('✅ [STRIPE] Checkout session created:', { sessionId: session.id });
  logger.info('Stripe checkout session created successfully', { sessionId: session.id });
  res.json({
    success: true,
    url: session.url,
  });
});

// Retrieve Checkout Session
router.get('/session/:sessionId', async (req, res) => {
  console.log('💳 [STRIPE] GET /stripe/session/:sessionId endpoint called');
  logger.info('GET /stripe/session/:sessionId received', { sessionId: req.params.sessionId });

  // Set Content-Type BEFORE any response
  res.setHeader('Content-Type', 'application/json');

  const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);

  console.log('✅ [STRIPE] Session retrieved:', { sessionId: session.id, paymentStatus: session.payment_status });
  logger.info('Stripe session retrieved successfully', {
    sessionId: session.id,
    paymentStatus: session.payment_status,
  });

  res.json({
    success: true,
    id: session.id,
    status: session.payment_status,
    amountTotal: session.amount_total,
    customerEmail: session.customer_details?.email,
  });
});

console.log('✅ [STRIPE] Stripe router loaded with 2 endpoints: POST /create-checkout, GET /session/:sessionId');

export default router;
