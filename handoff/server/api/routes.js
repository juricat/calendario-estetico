const express = require('express');
const calendar = require('./calendar');
const { taskToEvent, eventToTask, taskPatchToEventPatch } = require('./mapper');
const demoStore = require('./demoStore');

const router = express.Router();

function isDemo() {
  return process.env.DEMO_MODE === 'true';
}

function handleError(err, res) {
  const status = err.status || (err.code === 401 ? 401 : 500);
  res.status(status).json({ error: err.message || 'Internal error' });
}

// GET /api/events?from=YYYY-MM-DD&to=YYYY-MM-DD
router.get('/events', async (req, res) => {
  try {
    const { from, to } = req.query;
    if (isDemo()) {
      return res.json(demoStore.list({ from, to }));
    }
    const timeMin = from ? new Date(`${from}T00:00:00Z`).toISOString() : undefined;
    const timeMax = to ? new Date(`${to}T23:59:59Z`).toISOString() : undefined;
    const events = await calendar.listEvents({ timeMin, timeMax });
    res.json(events.map(eventToTask));
  } catch (err) {
    handleError(err, res);
  }
});

// POST /api/events  body = task
router.post('/events', async (req, res) => {
  try {
    const task = req.body || {};
    if (isDemo()) {
      return res.status(201).json(demoStore.create(task));
    }
    const event = taskToEvent(task);
    const created = await calendar.createEvent(event);
    res.status(201).json(eventToTask(created));
  } catch (err) {
    handleError(err, res);
  }
});

// PATCH /api/events/:id  body = patch parziale
router.patch('/events/:id', async (req, res) => {
  try {
    const patch = req.body || {};
    if (isDemo()) {
      const updated = demoStore.update(req.params.id, patch);
      if (!updated) return res.status(404).json({ error: 'Task non trovato' });
      return res.json(updated);
    }
    const eventPatch = taskPatchToEventPatch(patch);
    const updated = await calendar.updateEvent(req.params.id, eventPatch);
    res.json(eventToTask(updated));
  } catch (err) {
    handleError(err, res);
  }
});

// DELETE /api/events/:id
router.delete('/events/:id', async (req, res) => {
  try {
    if (isDemo()) {
      const ok = demoStore.remove(req.params.id);
      if (!ok) return res.status(404).json({ error: 'Task non trovato' });
      return res.status(204).end();
    }
    await calendar.deleteEvent(req.params.id);
    res.status(204).end();
  } catch (err) {
    handleError(err, res);
  }
});

// POST /api/demo/reset  (solo in demo, utile per il prototipo)
router.post('/demo/reset', (req, res) => {
  if (!isDemo()) return res.status(404).json({ error: 'Disponibile solo in DEMO_MODE' });
  demoStore.reset();
  res.json({ ok: true });
});

module.exports = router;
