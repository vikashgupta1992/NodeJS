import 'dotenv/config';
import { google } from 'googleapis';
import logger from './logger.js';

console.log('🔧 [SHEETS] Loading googleSheets module...');

let sheetsClient = null;
let authInitialized = false;

/**
 * Initialize Google Sheets API client
 * @throws {Error} If credentials are missing or invalid
 */
function initializeGoogleSheets() {
  try {
    console.log('🔧 [SHEETS] Initializing Google Sheets client...');
    logger.info('Initializing Google Sheets client...');

    if (!process.env.GOOGLE_SHEETS_CREDENTIALS) {
      const error = 'GOOGLE_SHEETS_CREDENTIALS environment variable is not set';
      console.error('❌ [SHEETS]', error);
      logger.error(error);
      throw new Error(error);
    }

    if (!process.env.GOOGLE_SHEET_ID) {
      const error = 'GOOGLE_SHEET_ID environment variable is not set';
      console.error('❌ [SHEETS]', error);
      logger.error(error);
      throw new Error(error);
    }

    console.log('🔧 [SHEETS] Parsing service account JSON...');
    let serviceAccountJson;
    try {
      serviceAccountJson = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS);
    } catch (parseError) {
      const error = `Failed to parse GOOGLE_SHEETS_CREDENTIALS JSON: ${parseError.message}`;
      console.error('❌ [SHEETS]', error);
      logger.error(error, { parseError: parseError.message });
      throw new Error(error);
    }

    const serviceAccountEmail = serviceAccountJson.client_email;
    const projectId = serviceAccountJson.project_id;

    console.log('✅ [SHEETS] Service account loaded:', {
      email: serviceAccountEmail,
      projectId,
    });
    logger.info('Service account loaded', {
      email: serviceAccountEmail,
      projectId,
    });

    const auth = new google.auth.GoogleAuth({
      credentials: serviceAccountJson,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    sheetsClient = google.sheets({ version: 'v4', auth });
    authInitialized = true;

    console.log('✅ [SHEETS] Google Sheets client initialized successfully');
    logger.info('Google Sheets client initialized successfully', {
      serviceAccountEmail,
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
    });
  } catch (error) {
    console.error('❌ [SHEETS] Failed to initialize Google Sheets client:', error.message);
    logger.error('Failed to initialize Google Sheets client', {
      error: error.message,
      stack: error.stack,
      envVarPresent: !!process.env.GOOGLE_SHEETS_CREDENTIALS,
    });
    throw error;
  }
}

/**
 * Append data to Google Sheet
 * @param {Array} data - Array of values [name, email, phone, message, timestamp]
 * @returns {Promise<Object>} { success: true } or { success: false, error: errorMessage }
 * @throws {Error} If API call fails
 */
export async function appendToSheet(data) {
  console.log('📊 [SHEETS] appendToSheet function called');
  console.log('📊 [SHEETS] Data to append:', {
    name: data[0],
    email: data[1],
    phone: data[2],
    messageLength: data[3]?.length || 0,
    timestamp: data[4],
  });

  logger.info('appendToSheet called', {
    name: data[0],
    email: data[1],
    phone: data[2],
    messageLength: data[3]?.length || 0,
    timestamp: data[4],
  });

  if (!authInitialized || !sheetsClient) {
    console.log('🔧 [SHEETS] Sheets client not initialized, initializing now...');
    logger.info('Sheets client not initialized, initializing now...');
    initializeGoogleSheets();
  }

  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const sheetName = 'Sheet1'; // Default sheet name
  const range = `${sheetName}!A:E`;

  const values = [data];

  try {
    console.log('📝 [SHEETS] Preparing to append to Google Sheet');
    console.log('📝 [SHEETS] Configuration:', {
      spreadsheetId,
      range,
      rowData: {
        name: data[0],
        email: data[1],
        phone: data[2],
        messageLength: data[3]?.length || 0,
        timestamp: data[4],
      },
    });

    logger.info('Appending to Google Sheets', {
      spreadsheetId,
      range,
      rowData: {
        name: data[0],
        email: data[1],
        phone: data[2],
        messageLength: data[3]?.length || 0,
        timestamp: data[4],
      },
    });

    console.log('🔄 [SHEETS] Executing Google Sheets append request...');
    const response = await sheetsClient.spreadsheets.values.append({
      spreadsheetId,
      range,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values,
      },
    });

    console.log('✅ [SHEETS] Row appended to Google Sheet successfully');
    console.log('✅ [SHEETS] Response:', {
      spreadsheetId: response.data.spreadsheetId,
      updatedRange: response.data.updates?.updatedRange,
      updatedRows: response.data.updates?.updatedRows,
      updatedColumns: response.data.updates?.updatedColumns,
      updatedCells: response.data.updates?.updatedCells,
    });

    logger.info('Google Sheets append successful', {
      success: true,
      spreadsheetId: response.data.spreadsheetId,
      updatedRange: response.data.updates?.updatedRange,
      updatedRows: response.data.updates?.updatedRows,
      updatedColumns: response.data.updates?.updatedColumns,
      updatedCells: response.data.updates?.updatedCells,
      timestamp: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    const errorCode = error.code || error.status || 'UNKNOWN';
    const errorMessage = error.message || 'Unknown error';

    console.error('❌ [SHEETS] Failed to append to Google Sheet');
    console.error('❌ [SHEETS] Error details:', {
      errorCode,
      errorMessage,
      errorStatus: error.status,
      errorErrors: error.errors,
    });

    logger.error('Google Sheets append failed', {
      success: false,
      error: errorMessage,
      errorCode,
      errorStatus: error.status,
      errorErrors: error.errors,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });

    // Handle specific error cases
    if (errorCode === 'UNAUTHENTICATED' || errorCode === 401) {
      throw new Error('Google Sheets authentication failed. Please check your credentials.');
    }
    if (errorCode === 'PERMISSION_DENIED' || errorCode === 403) {
      throw new Error('Permission denied. Service account does not have access to this spreadsheet.');
    }
    if (errorCode === 'NOT_FOUND' || errorCode === 404) {
      throw new Error('Spreadsheet not found. Please check GOOGLE_SHEET_ID.');
    }
    if (errorMessage.includes('quota')) {
      throw new Error('Google Sheets API quota exceeded. Please try again later.');
    }

    throw new Error(`Google Sheets API error: ${errorMessage}`);
  }
}

console.log('✅ [SHEETS] googleSheets module loaded - appendToSheet exported');

export default { appendToSheet };
