import React, { useState } from 'react';
import MoodFace from './MoodFace.jsx';
import { moodById } from '../moods.js';

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export default function Timeline({ entries }) {
  const [animatingId, setAnimatingId] = useState(null);

  const handleClick = (id) => {
    setAnimatingId(id);
    window.setTimeout(() => setAnimatingId((cur) => (cur === id ? null : cur)), 650);
  };

  if (!entries.length) {
    return (
      <div className="timeline-empty">
        No mood entries yet — pick how you feel above to start your timeline.
      </div>
    );
  }

  return (
    <div className="timeline-scroll" role="list">
      {entries.map((e) => {
        const m = moodById(e.mood);
        const isAnimating = animatingId === e.id;
        return (
          <button
            key={e.id}
            role="listitem"
            type="button"
            className="timeline-card"
            onClick={() => handleClick(e.id)}
            style={{
              borderColor: m.color,
              boxShadow: isAnimating
                ? `0 0 0 4px ${m.accent}, 0 12px 28px ${m.color}55`
                : `0 4px 12px rgba(0,0,0,0.08)`
            }}
            aria-label={`${m.label} on ${formatDate(e.createdAt)} at ${formatTime(e.createdAt)}`}
          >
            <div className="timeline-face">
              <MoodFace mood={e.mood} size={84} animate={isAnimating} />
            </div>
            <div className="timeline-meta">
              <div className="timeline-date">{formatDate(e.createdAt)}</div>
              <div className="timeline-time">{formatTime(e.createdAt)}</div>
              <div className="timeline-mood-label" style={{ color: m.color }}>
                {m.label}
              </div>
              {e.note ? <div className="timeline-note" title={e.note}>{e.note}</div> : null}
            </div>
            <div className="timeline-accent" style={{ background: m.color }} />
          </button>
        );
      })}
    </div>
  );
}
