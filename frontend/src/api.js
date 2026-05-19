const BASE = '/api/mood';

function normalizeEntry(e) {
  return {
    id: e.id,
    mood: e.mood,
    note: e.note ?? null,
    createdAt: e.createdAt
  };
}

export async function fetchRecent() {
  const res = await fetch(`${BASE}/recent`);
  if (!res.ok) throw new Error(`Failed to load entries (${res.status})`);
  const data = await res.json();
  return data.map(normalizeEntry);
}

export async function createEntry({ mood, note }) {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mood, note: note || null })
  });
  if (!res.ok) {
    let message = `Failed to save (${res.status})`;
    try {
      const body = await res.json();
      if (body?.errors) message = Object.values(body.errors).flat().join(' ');
      else if (body?.title) message = body.title;
    } catch { /* ignore */ }
    throw new Error(message);
  }
  return normalizeEntry(await res.json());
}
