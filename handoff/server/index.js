require('dotenv').config();
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');

const authRoutes = require('./auth/routes');
const apiRoutes = require('./api/routes');

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser(process.env.SESSION_SECRET || 'dev-secret'));

app.use('/auth', authRoutes);
app.use('/api', apiRoutes);

// Serve il frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// Fallback per navigazione SPA
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/auth')) return next();
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Error handler centralizzato
app.use((err, req, res, _next) => {
  console.error('[error]', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal error' });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  const mode = process.env.DEMO_MODE === 'true' ? 'DEMO (in-memory)' : 'GOOGLE CALENDAR';
  console.log(`Team Calendar in ascolto su http://localhost:${port}  [modalità: ${mode}]`);
});
