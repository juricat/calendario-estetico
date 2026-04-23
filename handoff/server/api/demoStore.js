// Store in-memory usato in DEMO_MODE=true. Seedato con task equivalenti a
// quelli del design originale (Team_Calendar.html). Le date sono calcolate
// relativamente a "oggi" cosi' il prototipo navigabile e' sempre popolato
// in un intorno temporale visibile.

function today() {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function on(offsetDays) {
  const base = today();
  const d = new Date(base.getTime() + offsetDays * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function seedTasks() {
  return [
    { id: 't1',  personId: 'gf', title: 'Q2 Brand Refresh',        start: on(-3),  end: on(-1), color: 'cream',  done: false },
    { id: 't2',  personId: 'gf', title: 'Review LAICA Copy',       start: on(1),   end: on(1),  color: 'violet', done: false },
    { id: 't3',  personId: 'gf', title: 'Budget Sign-off',         start: on(5),   end: on(5),  color: 'accent', done: false },
    { id: 't4',  personId: 'gf', title: 'Yamaha Campaign Launch',  start: on(12),  end: on(14), color: 'cream',  done: false },
    { id: 't5',  personId: 'gf', title: 'Monthly Report',          start: on(28),  end: on(28), color: 'sage',   done: false },
    { id: 't6',  personId: 'gf', title: 'Offsite Planning',        start: on(-10), end: on(-8), color: 'amber',  done: true  },
    { id: 't7',  personId: 'mb', title: 'Dashboard IA Overhaul',   start: on(-2),  end: on(4),  color: 'violet', done: false },
    { id: 't8',  personId: 'mb', title: 'Design Review',           start: on(0),   end: on(0),  color: 'accent', done: false },
    { id: 't9',  personId: 'mb', title: 'Component Audit',         start: on(7),   end: on(10), color: 'sage',   done: false },
    { id: 't10', personId: 'mb', title: 'Sprint 14 Handoff',       start: on(15),  end: on(15), color: 'cream',  done: false },
    { id: 't11', personId: 'mb', title: 'Holkjeg System',          start: on(20),  end: on(24), color: 'ink',    done: false },
    { id: 't12', personId: 'ar', title: 'API Rate-limit Rework',   start: on(-4),  end: on(2),  color: 'ink',    done: false },
    { id: 't13', personId: 'ar', title: 'Staging Deploy',          start: on(3),   end: on(3),  color: 'sage',   done: false },
    { id: 't14', personId: 'ar', title: 'On-call Rotation',        start: on(6),   end: on(12), color: 'amber',  done: false },
    { id: 't15', personId: 'ar', title: 'Perf Review',             start: on(16),  end: on(17), color: 'violet', done: false },
    { id: 't16', personId: 'ec', title: 'Editorial Calendar Q2',   start: on(-1),  end: on(3),  color: 'cream',  done: false },
    { id: 't17', personId: 'ec', title: 'Newsletter #42',          start: on(4),   end: on(4),  color: 'accent', done: false },
    { id: 't18', personId: 'ec', title: 'Casalasco Story',         start: on(9),   end: on(13), color: 'violet', done: false },
    { id: 't19', personId: 'ec', title: 'Social Recap April',      start: on(25),  end: on(27), color: 'sage',   done: false },
    { id: 't20', personId: 'lv', title: 'Art Direction — Yamaha',  start: on(-5),  end: on(6),  color: 'accent', done: false },
    { id: 't21', personId: 'lv', title: 'Pitch: Bernareggi',       start: on(8),   end: on(8),  color: 'cream',  done: false },
    { id: 't22', personId: 'lv', title: 'Photo Shoot Location',    start: on(18),  end: on(19), color: 'amber',  done: false },
    { id: 't23', personId: 'sg', title: 'Offsite Logistics',       start: on(-6),  end: on(1),  color: 'amber',  done: false },
    { id: 't24', personId: 'sg', title: 'Vendor Renewals',         start: on(2),   end: on(2),  color: 'violet', done: false },
    { id: 't25', personId: 'sg', title: 'Finance Close',           start: on(11),  end: on(14), color: 'sage',   done: true  },
    { id: 't26', personId: 'sg', title: 'Hiring Loop — Designer',  start: on(21),  end: on(23), color: 'cream',  done: false },
  ];
}

let tasks = seedTasks();
let nextId = tasks.length + 1;

function list({ from, to } = {}) {
  if (!from && !to) return tasks.slice();
  return tasks.filter((t) => {
    const overlapsStart = !from || t.end >= from;
    const overlapsEnd = !to || t.start <= to;
    return overlapsStart && overlapsEnd;
  });
}

function create(task) {
  const id = `demo-${nextId++}`;
  const created = { ...task, id };
  tasks.push(created);
  return created;
}

function update(id, patch) {
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...patch, id };
  return tasks[idx];
}

function remove(id) {
  const before = tasks.length;
  tasks = tasks.filter((t) => t.id !== id);
  return tasks.length < before;
}

function reset() {
  tasks = seedTasks();
  nextId = tasks.length + 1;
}

module.exports = { list, create, update, remove, reset };
