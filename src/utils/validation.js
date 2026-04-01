import 'dotenv/config';
import logger from './logger.js';

console.log('🔧 [VALIDATION] Loading validation module...');

/**
 * Validate name field
 * @param {string} name - Name to validate
 * @returns {Object} { valid: boolean, error?: string }
 */
export function validateName(name) {
  if (!name || typeof name !== 'string') {
    const error = 'Name is required and must be a string';
    logger.error('Name validation failed', { error, value: name });
    return { valid: false, error };
  }

  const trimmedName = name.trim();
  if (trimmedName.length < 2) {
    const error = 'Name must be at least 2 characters';
    logger.error('Name validation failed', { error, length: trimmedName.length });
    return { valid: false, error };
  }

  return { valid: true };
}

/**
 * Validate email field
 * @param {string} email - Email to validate
 * @returns {Object} { valid: boolean, error?: string }
 */
export function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    const error = 'Email is required and must be a string';
    logger.error('Email validation failed', { error, value: email });
    return { valid: false, error };
  }

  const trimmedEmail = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(trimmedEmail)) {
    const error = 'Invalid email format';
    logger.error('Email validation failed', { error, email: trimmedEmail });
    return { valid: false, error };
  }

  return { valid: true };
}

/**
 * Validate message field
 * @param {string} message - Message to validate
 * @returns {Object} { valid: boolean, error?: string }
 */
export function validateMessage(message) {
  if (!message || typeof message !== 'string') {
    const error = 'Message is required and must be a string';
    logger.error('Message validation failed', { error, value: message });
    return { valid: false, error };
  }

  const trimmedMessage = message.trim();
  if (trimmedMessage.length < 10) {
    const error = 'Message must be at least 10 characters';
    logger.error('Message validation failed', { error, length: trimmedMessage.length });
    return { valid: false, error };
  }

  return { valid: true };
}

/**
 * Validate phone field (optional)
 * @param {string} phone - Phone to validate
 * @returns {Object} { valid: boolean, error?: string }
 */
export function validatePhone(phone) {
  // Phone is optional - if not provided or empty, it's valid
  if (!phone || phone.trim() === '') {
    return { valid: true };
  }

  if (typeof phone !== 'string') {
    const error = 'Phone must be a string';
    logger.error('Phone validation failed', { error, type: typeof phone });
    return { valid: false, error };
  }

  const trimmedPhone = phone.trim();

  // Allow formats: +1-234-567-8900, 1234567890, (123) 456-7890, +1 234 567 8900, etc.
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/;

  if (!phoneRegex.test(trimmedPhone)) {
    const error = 'Invalid phone format. Use formats like: +1-234-567-8900, (123) 456-7890, or 1234567890';
    logger.error('Phone validation failed', { error, phone: trimmedPhone });
    return { valid: false, error };
  }

  return { valid: true };
}

/**
 * Validate entire contact form
 * @param {string} name - Name
 * @param {string} email - Email
 * @param {string} message - Message
 * @param {string} phone - Phone (optional)
 * @returns {Object} { valid: boolean, errors?: { name?, email?, message?, phone? } }
 */
export function validateContactForm(name, email, message, phone) {
  console.log('🔍 [VALIDATION] Validating contact form...');
  logger.info('Form validation started', {
    hasName: !!name,
    hasEmail: !!email,
    hasMessage: !!message,
    hasPhone: !!phone,
  });

  const errors = {};

  const nameValidation = validateName(name);
  if (!nameValidation.valid) {
    errors.name = nameValidation.error;
  }

  const emailValidation = validateEmail(email);
  if (!emailValidation.valid) {
    errors.email = emailValidation.error;
  }

  const messageValidation = validateMessage(message);
  if (!messageValidation.valid) {
    errors.message = messageValidation.error;
  }

  const phoneValidation = validatePhone(phone);
  if (!phoneValidation.valid) {
    errors.phone = phoneValidation.error;
  }

  const isValid = Object.keys(errors).length === 0;

  if (isValid) {
    console.log('✅ [VALIDATION] Contact form validation passed');
    logger.info('Form validation passed', {
      valid: true,
      timestamp: new Date().toISOString(),
    });
    return { valid: true };
  }

  console.log('❌ [VALIDATION] Contact form validation failed', { errors });
  logger.error('Form validation failed', {
    valid: false,
    errors,
    timestamp: new Date().toISOString(),
  });
  return { valid: false, errors };
}

/**
 * Escape HTML special characters to prevent injection
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
export function escapeHtml(text) {
  if (!text) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}

console.log('✅ [VALIDATION] validation module loaded - all validators exported');

export default {
  validateName,
  validateEmail,
  validateMessage,
  validatePhone,
  validateContactForm,
  escapeHtml,
};
