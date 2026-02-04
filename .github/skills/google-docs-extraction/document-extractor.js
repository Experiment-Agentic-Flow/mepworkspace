/**
 * Google Docs/Presentations content extractor via n8n webhook
 * Handles OAuth bearer token lifecycle and document content extraction
 */

const OAUTH_ENDPOINT = 'https://stage.id.trimblecloud.com/oauth/token';
const N8N_WEBHOOK = 'https://flows-webhook.stage.trimble-ai.com/agentic/workflows/v1/webhook/b698bb8f-2bf9-4e88-b061-fc27945f2ae6';

// Token cache (in-memory, persists during skill execution)
let cachedToken = null;
let tokenExpiry = null;

/**
 * Check if current token is valid and not expired
 */
function isTokenValid() {
  if (!cachedToken || !tokenExpiry) return false;

  // Add 60s buffer before actual expiry
  const now = Date.now();
  return now < (tokenExpiry - 60000);
}

/**
 * Fetch new OAuth token from Trimble ID
 * @param {Object} env - Environment variables object
 * @returns {Promise<string>} Access token
 */
async function fetchToken(env) {
  const { TRIMBLE_CLIENT_ID, TRIMBLE_CLIENT_SECRET, TRIMBLE_OAUTH_SCOPE } = env;

  if (!TRIMBLE_CLIENT_ID || !TRIMBLE_CLIENT_SECRET) {
    throw new Error('Missing required environment variables: TRIMBLE_CLIENT_ID, TRIMBLE_CLIENT_SECRET');
  }

  const params = new URLSearchParams({
    grant_type: 'client_credentials',
    scope: TRIMBLE_OAUTH_SCOPE || 'default',
    client_id: TRIMBLE_CLIENT_ID,
    client_secret: TRIMBLE_CLIENT_SECRET,
  });

  try {
    const response = await fetch(OAUTH_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OAuth token fetch failed: ${response.status} - ${error}`);
    }

    const data = await response.json();

    // Cache token and calculate expiry
    cachedToken = data.access_token;
    tokenExpiry = Date.now() + (data.expires_in * 1000);

    return cachedToken;
  } catch (error) {
    throw new Error(`Failed to obtain OAuth token: ${error.message}`);
  }
}

/**
 * Get valid bearer token (cached or fresh)
 * @param {Object} env - Environment variables object
 * @returns {Promise<string>} Valid access token
 */
async function getBearerToken(env) {
  if (isTokenValid()) {
    return cachedToken;
  }

  return await fetchToken(env);
}

/**
 * Extract content from Google Doc/Presentation via n8n
 * @param {string} url - Google Doc/Presentation URL
 * @param {Object} env - Environment variables object
 * @returns {Promise<Object>} Extracted content response
 */
async function extractDocument(url, env) {
  const token = await getBearerToken(env);

  try {
    // Construct webhook URL with document URL as query parameter
    const webhookUrl = new URL(N8N_WEBHOOK);
    webhookUrl.searchParams.set('url', url);

    const response = await fetch(webhookUrl.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`n8n webhook failed: ${response.status} - ${error}`);
    }

    return await response.json();
  } catch (error) {
    throw new Error(`Document extraction failed: ${error.message}`);
  }
}

module.exports = {
  extractDocument,
  getBearerToken,
  isTokenValid
};
