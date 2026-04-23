// Mapping bidirezionale fra il modello "task" del design e l'event di Google Calendar.

const COLOR_TO_GCAL = {
  cream: '8',   // graphite
  accent: '6',  // tangerine
  violet: '3',  // grape
  sage: '2',    // sage
  amber: '5',   // banana
  ink: '9',     // blueberry
};
const GCAL_TO_COLOR = Object.fromEntries(
  Object.entries(COLOR_TO_GCAL).map(([k, v]) => [v, k])
);

function addDaysYMD(ymd, days) {
  const [y, m, d] = ymd.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// Trasforma un task (dal frontend) in un event Google Calendar.
// Su GCal gli eventi all-day hanno `end.date` ESCLUSIVO, quindi +1 giorno.
function taskToEvent(task) {
  const event = {
    summary: task.title || '(senza titolo)',
    start: { date: task.start },
    end: { date: addDaysYMD(task.end || task.start, 1) },
    extendedProperties: {
      private: {
        personId: task.personId || '',
        done: task.done ? 'true' : 'false',
        color: task.color || 'cream',
      },
    },
  };
  if (task.color && COLOR_TO_GCAL[task.color]) {
    event.colorId = COLOR_TO_GCAL[task.color];
  }
  return event;
}

// Trasforma un event Google Calendar in un task per il frontend.
function eventToTask(event) {
  const priv = (event.extendedProperties && event.extendedProperties.private) || {};
  const startDate = event.start && (event.start.date || (event.start.dateTime && event.start.dateTime.slice(0, 10)));
  const endDateRaw = event.end && (event.end.date || (event.end.dateTime && event.end.dateTime.slice(0, 10)));
  // Se all-day, end è esclusivo -> -1 giorno. Se timed, lasciamo la stessa data.
  const endDate = event.end && event.end.date ? addDaysYMD(endDateRaw, -1) : endDateRaw;

  return {
    id: event.id,
    personId: priv.personId || '',
    title: event.summary || '',
    start: startDate,
    end: endDate || startDate,
    color: priv.color || GCAL_TO_COLOR[event.colorId] || 'cream',
    done: priv.done === 'true',
  };
}

// Patch parziale su un task -> patch parziale su event GCal.
function taskPatchToEventPatch(patch) {
  const out = {};
  if (patch.title !== undefined) out.summary = patch.title;
  if (patch.start !== undefined) out.start = { date: patch.start };
  if (patch.end !== undefined) out.end = { date: addDaysYMD(patch.end, 1) };
  if (patch.color !== undefined && COLOR_TO_GCAL[patch.color]) out.colorId = COLOR_TO_GCAL[patch.color];

  const privateProps = {};
  if (patch.personId !== undefined) privateProps.personId = patch.personId;
  if (patch.done !== undefined) privateProps.done = patch.done ? 'true' : 'false';
  if (patch.color !== undefined) privateProps.color = patch.color;
  if (Object.keys(privateProps).length) {
    out.extendedProperties = { private: privateProps };
  }
  return out;
}

module.exports = { taskToEvent, eventToTask, taskPatchToEventPatch, addDaysYMD };
