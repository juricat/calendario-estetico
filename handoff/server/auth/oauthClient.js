const { google } = require('googleapis');
const { loadTokens, saveTokens } = require('./tokenStore');

function buildOAuth2Client() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
    throw new Error(
      'Credenziali Google mancanti. Imposta GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET e GOOGLE_REDIRECT_URI in .env, oppure usa DEMO_MODE=true.'
    );
  }
  return new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI);
}

function getAuthedClient() {
  const tokens = loadTokens();
  if (!tokens || !tokens.refresh_token) return null;

  const client = buildOAuth2Client();
  client.setCredentials(tokens);

  client.on('tokens', (newTokens) => {
    saveTokens(newTokens);
  });

  return client;
}

function getClientForConsent() {
  return buildOAuth2Client();
}

module.exports = { getAuthedClient, getClientForConsent };
