import express from 'express';
import logger from '../utils/logger.js';
import { appendToSheet } from '../utils/googleSheets.js';
import { validateContactForm } from '../utils/validation.js';

console.log('🔧 [CONTACT] Loading contact router...');

const router = express.Router();

/**
 * POST /contact/submit - Contact form submission endpoint
 * Body: { name, email, message, phone (optional) }
 * Returns: { success: true, message: 'Contact form submitted successfully' }
 * On error: { error: 'Validation failed', details: { field: 'error message' } } with status 400
 */
router.post('/submit', async (req, res) => {
  console.log('📨 [CONTACT] POST /contact/submit endpoint called');
  const timestamp = new Date().toISOString();
  const clientIp = req.ip || req.connection.remoteAddress || 'unknown';

  logger.info('Contact form submission received', {
    ip: clientIp,
    timestamp,
    hasName: !!req.body.name,
    hasEmail: !!req.body.email,
    hasMessage: !!req.body.message,
    hasPhone: !!req.body.phone,
  });

  const { name, email, message, phone } = req.body;

  console.log('🔍 [CONTACT] Validating contact form...');
  const validation = validateContactForm(name, email, message, phone);

  if (!validation.valid) {
    console.log('❌ [CONTACT] Validation failed', { errors: validation.errors });
    logger.error('Contact form validation failed', {
      errors: validation.errors,
      timestamp,
    });
    return res.status(400).json({
      error: 'Validation failed',
      details: validation.errors,
    });
  }

  console.log('✅ [CONTACT] Validation passed, preparing to submit to Google Sheets');
  logger.info('Contact form validation passed', {
    name,
    email,
    timestamp,
  });

  // Prepare data array for Google Sheets: [name, email, phone, message, timestamp]
  const data = [name, email, phone || '', message, timestamp];

  console.log('📊 [CONTACT] Calling appendToSheet...');
  logger.info('Appending contact form to Google Sheets', {
    name,
    email,
    phone: phone || 'not provided',
    messageLength: message.length,
    timestamp,
  });

  // Call appendToSheet - if it fails, error will be thrown and caught by errorMiddleware
  const sheetResult = await appendToSheet(data);

  if (!sheetResult.success) {
    console.log('❌ [CONTACT] Google Sheets append failed');
    logger.error('Google Sheets append failed', {
      error: sheetResult.error,
      timestamp,
    });
    throw new Error(`Failed to save contact form: ${sheetResult.error}`);
  }

  console.log('✅ [CONTACT] Contact form submitted successfully');
  logger.info('Contact form submitted successfully', {
    name,
    email,
    timestamp,
  });

  res.status(200).json({
    success: true,
    message: 'Contact form submitted successfully',
  });
});

console.log('✅ [CONTACT] Contact router loaded with 1 endpoint: POST /submit');

export default router;