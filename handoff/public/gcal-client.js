// Client fetch verso il nostro backend Express. In DEMO_MODE il backend
// risponde da un in-memory store; in produzione parla con Google Calendar.
// Entrambi i casi sono trasparenti per il frontend.
(function () {
  const base = '';

  const listeners = new Set();
  const emit = (event) => listeners.forEach((fn) => { try { fn(event); } catch (_) {} });

  async function request(path, opts = {}) {
    const res = await fetch(base + path, {
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      credentials: 'same-origin',
      ...opts,
    });
    if (res.status === 401) {
      emit({ type: 'disconnected' });
      throw Object.assign(new Error('Not connected'), { status: 401 });
    }
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const body = await res.json();
        if (body && body.error) msg = body.error;
      } catch (_) {}
      throw Object.assign(new Error(msg), { status: res.status });
    }
    if (res.status === 204) return null;
    return res.json();
  }

  window.gcalClient = {
    connectUrl: '/auth/google',
    async status() {
      return request('/auth/status');
    },
    async fetchAll({ from, to } = {}) {
      const qs = new URLSearchParams();
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);
      const query = qs.toString();
      return request('/api/events' + (query ? `?${query}` : ''));
    },
    async create(task) {
      return request('/api/events', { method: 'POST', body: JSON.stringify(task) });
    },
    async update(id, patch) {
      return request(`/api/events/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    },
    async remove(id) {
      return request(`/api/events/${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
    async logout() {
      return request('/auth/logout', { method: 'POST' });
    },
    async resetDemo() {
      return request('/api/demo/reset', { method: 'POST' });
    },
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
})();
