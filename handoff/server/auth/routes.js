const express = require('express');
const crypto = require('crypto');
const { getClientForConsent } = require('./oauthClient');
const { saveTokens, clearTokens, hasRefreshToken } = require('./tokenStore');

const SCOPES = ['https://www.googleapis.com/auth/calendar'];
const STATE_COOKIE = 'gcal_oauth_state';

const router = express.Router();

router.get('/status', (req, res) => {
  if (process.env.DEMO_MODE === 'true') {
    return res.json({ connected: true, demo: true });
  }
  res.json({ connected: hasRefreshToken(), demo: false });
});

router.get('/google', (req, res, next) => {
  try {
    if (process.env.DEMO_MODE === 'true') {
      return res.redirect('/');
    }
    const state = crypto.randomBytes(16).toString('hex');
    res.cookie(STATE_COOKIE, state, { httpOnly: true, sameSite: 'lax', maxAge: 10 * 60 * 1000 });
    const client = getClientForConsent();
    const url = client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: SCOPES,
      state,
    });
    res.redirect(url);
  } catch (err) {
    next(err);
  }
});

router.get('/google/callback', async (req, res, next) => {
  try {
    const { code, state } = req.query;
    const cookieState = req.cookies[STATE_COOKIE];
    if (!code || !state || state !== cookieState) {
      return res.status(400).send('Stato OAuth non valido. Riprova.');
    }
    res.clearCookie(STATE_COOKIE);
    const client = getClientForConsent();
    const { tokens } = await client.getToken(code);
    saveTokens(tokens);
    res.redirect('/?connected=1');
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  clearTokens();
  res.json({ ok: true });
});

module.exports = router;
