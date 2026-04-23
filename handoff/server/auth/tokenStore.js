const fs = require('fs');
const path = require('path');

const TOKENS_PATH = path.join(__dirname, '..', '..', 'tokens.json');

function loadTokens() {
  try {
    const raw = fs.readFileSync(TOKENS_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

function saveTokens(tokens) {
  const existing = loadTokens() || {};
  const merged = { ...existing, ...tokens };
  fs.writeFileSync(TOKENS_PATH, JSON.stringify(merged, null, 2), { mode: 0o600 });
}

function clearTokens() {
  try {
    fs.unlinkSync(TOKENS_PATH);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}

function hasRefreshToken() {
  const t = loadTokens();
  return !!(t && t.refresh_token);
}

module.exports = { loadTokens, saveTokens, clearTokens, hasRefreshToken };
