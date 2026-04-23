const { google } = require('googleapis');
const { getAuthedClient } = require('../auth/oauthClient');

function getCalendarClient() {
  const auth = getAuthedClient();
  if (!auth) return null;
  return google.calendar({ version: 'v3', auth });
}

function calendarId() {
  return process.env.GOOGLE_CALENDAR_ID || 'primary';
}

async function listEvents({ timeMin, timeMax }) {
  const cal = getCalendarClient();
  if (!cal) throw Object.assign(new Error('Not connected'), { status: 401 });
  const res = await cal.events.list({
    calendarId: calendarId(),
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: 'startTime',
    maxResults: 2500,
  });
  return res.data.items || [];
}

async function createEvent(event) {
  const cal = getCalendarClient();
  if (!cal) throw Object.assign(new Error('Not connected'), { status: 401 });
  const res = await cal.events.insert({ calendarId: calendarId(), requestBody: event });
  return res.data;
}

async function updateEvent(eventId, patch) {
  const cal = getCalendarClient();
  if (!cal) throw Object.assign(new Error('Not connected'), { status: 401 });
  const res = await cal.events.patch({ calendarId: calendarId(), eventId, requestBody: patch });
  return res.data;
}

async function deleteEvent(eventId) {
  const cal = getCalendarClient();
  if (!cal) throw Object.assign(new Error('Not connected'), { status: 401 });
  await cal.events.delete({ calendarId: calendarId(), eventId });
}

module.exports = { listEvents, createEvent, updateEvent, deleteEvent };
