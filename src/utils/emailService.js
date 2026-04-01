import 'dotenv/config';
import nodemailer from 'nodemailer';
import logger from './logger.js';
import { escapeHtml } from './validation.js';

console.log('🔧 [EMAIL] Loading emailService module...');

let transporter = null;

/**
 * Initialize nodemailer transporter with SMTP configuration
 */
function initializeMailer() {
  try {
    console.log('🔧 [EMAIL] Initializing nodemailer transporter...');
    logger.info('Initializing nodemailer transporter...');

    if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.error('❌ [EMAIL] Missing SMTP configuration in environment variables');
      logger.error('Missing SMTP configuration', {
        SMTP_HOST: !!process.env.SMTP_HOST,
        SMTP_PORT: !!process.env.SMTP_PORT,
        SMTP_USER: !!process.env.SMTP_USER,
        SMTP_PASS: !!process.env.SMTP_PASS,
      });
      throw new Error('SMTP configuration is incomplete. Required: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS');
    }

    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT, 10),
      secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    console.log('✅ [EMAIL] Nodemailer transporter initialized successfully');
    logger.info('Nodemailer transporter initialized successfully', {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      user: process.env.SMTP_USER,
    });
  } catch (error) {
    console.error('❌ [EMAIL] Failed to initialize nodemailer transporter:', error.message);
    logger.error('Failed to initialize nodemailer transporter:', error);
    throw new Error(`Email service initialization failed: ${error.message}`);
  }
}

/**
 * Send email notification for contact form submission
 * @param {string} name - Full name of the contact
 * @param {string} email - Email address
 * @param {string} phone - Phone number
 * @param {string} message - Message content
 * @param {string} recipientEmail - Recipient email address (admin email)
 * @returns {Promise<Object>} Success/failure response
 */
export async function sendContactEmail(name, email, phone, message, recipientEmail) {
  console.log('📧 [EMAIL] sendContactEmail function called');
  console.log('📧 [EMAIL] Parameters:', {
    name,
    email,
    phone,
    messageLength: message?.length || 0,
    recipientEmail,
  });

  logger.info('sendContactEmail called', {
    name,
    email,
    phone,
    messageLength: message?.length || 0,
    recipientEmail,
  });

  if (!recipientEmail) {
    console.error('❌ [EMAIL] Recipient email is not provided');
    logger.error('Recipient email is not provided');
    throw new Error('Recipient email is required');
  }

  if (!transporter) {
    console.log('🔧 [EMAIL] Transporter not initialized, initializing now...');
    logger.info('Transporter not initialized, initializing now...');
    initializeMailer();
  }

  // Format email body with professional HTML layout
  const emailBody = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <style>
      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background-color: #2c3e50; color: white; padding: 20px; border-radius: 5px 5px 0 0; }
      .content { background-color: #f9f9f9; padding: 20px; border: 1px solid #ddd; border-radius: 0 0 5px 5px; }
      .field { margin: 15px 0; }
      .field-label { font-weight: bold; color: #2c3e50; }
      .field-value { margin: 5px 0; color: #555; white-space: pre-wrap; word-wrap: break-word; }
      .divider { border: none; border-top: 1px solid #ddd; margin: 20px 0; }
      .footer { font-size: 12px; color: #999; margin-top: 20px; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h2 style="margin: 0;">New Contact Form Submission</h2>
      </div>
      <div class="content">
        <div class="field">
          <div class="field-label">Name:</div>
          <div class="field-value">${escapeHtml(name)}</div>
        </div>
        
        <div class="field">
          <div class="field-label">Email:</div>
          <div class="field-value">${escapeHtml(email)}</div>
        </div>
        
        ${phone ? `
        <div class="field">
          <div class="field-label">Phone:</div>
          <div class="field-value">${escapeHtml(phone)}</div>
        </div>
        ` : ''}
        
        <div class="field">
          <div class="field-label">Message:</div>
          <div class="field-value">${escapeHtml(message)}</div>
        </div>
        
        <hr class="divider">
        <div class="footer">
          <p>Submitted on: ${new Date().toISOString()}</p>
        </div>
      </div>
    </div>
  </body>
</html>
  `.trim();

  try {
    console.log('📧 [EMAIL] Preparing to send contact notification email');
    logger.info('Sending contact notification email', {
      to: recipientEmail,
      from: process.env.MAILER_FROM_EMAIL,
      subject: 'New Contact Form Submission',
    });

    const mailOptions = {
      from: process.env.MAILER_FROM_EMAIL || 'noreply@abhaconnect.com',
      to: recipientEmail,
      subject: 'New Contact Form Submission',
      html: emailBody,
      replyTo: email,
    };

    console.log('📧 [EMAIL] Sending email via nodemailer...');
    const info = await transporter.sendMail(mailOptions);

    console.log('✅ [EMAIL] Email sent successfully');
    console.log('✅ [EMAIL] Email response:', {
      messageId: info.messageId,
      response: info.response,
    });
    logger.info('Email sent successfully', {
      messageId: info.messageId,
      to: recipientEmail,
      from: process.env.MAILER_FROM_EMAIL,
    });

    return {
      success: true,
      message: 'Email notification sent',
      messageId: info.messageId,
    };
  } catch (error) {
    console.error('❌ [EMAIL] Failed to send contact notification email:', error.message);
    logger.error('Failed to send contact notification email:', error);
    throw new Error(`Email sending failed: ${error.message}`);
  }
}

console.log('✅ [EMAIL] emailService module loaded - sendContactEmail exported');

export default { sendContactEmail };
