import React, { useEffect, useState } from 'react';
import MoodFace from './components/MoodFace.jsx';
import Timeline from './components/Timeline.jsx';
import { MOODS } from './moods.js';
import { fetchRecent, createEntry } from './api.js';

export default function App() {
  const [entries, setEntries] = useState([]);
  const [selected, setSelected] = useState('happy');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState({ kind: 'idle', message: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await fetchRecent();
        if (active) setEntries(data);
      } catch (err) {
        if (active) setStatus({ kind: 'error', message: err.message });
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ kind: 'saving', message: 'Saving…' });
    try {
      const created = await createEntry({ mood: selected, note: note.trim() });
      setEntries((prev) => [created, ...prev].slice(0, 7));
      setNote('');
      setStatus({ kind: 'success', message: 'Saved!' });
      window.setTimeout(() => setStatus({ kind: 'idle', message: '' }), 1800);
    } catch (err) {
      setStatus({ kind: 'error', message: err.message });
    }
  };

  return (
    <div className="app">
      <header className="hero">
        <h1>How are you feeling?</h1>
        <p className="subtitle">Log your mood and look back at the last week.</p>
      </header>

      <section className="picker" aria-label="Pick a mood">
        <div className="picker-row">
          {MOODS.map((m) => {
            const isSelected = m.id === selected;
            return (
              <button
                key={m.id}
                type="button"
                className={`picker-btn ${isSelected ? 'is-selected' : ''}`}
                onClick={() => setSelected(m.id)}
                style={{
                  borderColor: isSelected ? m.color : 'transparent',
                  background: isSelected ? `${m.accent}33` : 'transparent'
                }}
                aria-pressed={isSelected}
              >
                <MoodFace mood={m.id} size={isSelected ? 96 : 78} />
                <span style={{ color: m.color }}>{m.label}</span>
              </button>
            );
          })}
        </div>

        <form className="submit-row" onSubmit={submit}>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note (what's on your mind?)"
            maxLength={500}
          />
          <button type="submit" disabled={status.kind === 'saving'}>
            {status.kind === 'saving' ? 'Saving…' : 'Log mood'}
          </button>
        </form>

        {status.message ? (
          <div className={`status status-${status.kind}`}>{status.message}</div>
        ) : null}
      </section>

      <section className="history" aria-label="Recent mood history">
        <h2>Last 7 entries</h2>
        {loading ? <div className="timeline-empty">Loading…</div> : <Timeline entries={entries} />}
      </section>

      <footer className="footer">
        <small>Mood Tracker • ASP.NET Core + React</small>
      </footer>
    </div>
  );
}
