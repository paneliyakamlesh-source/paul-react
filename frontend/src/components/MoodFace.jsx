import React from 'react';
import { moodById } from '../moods.js';

const FACE_STROKE = '#1f2937';

function Eyebrows({ mood }) {
  const sw = 3;
  const common = { stroke: FACE_STROKE, strokeWidth: sw, strokeLinecap: 'round', fill: 'none' };
  switch (mood) {
    case 'excited':
      return (
        <g {...common}>
          <path d="M26 30 Q35 22 44 30" />
          <path d="M56 30 Q65 22 74 30" />
        </g>
      );
    case 'happy':
      return (
        <g {...common}>
          <path d="M28 32 Q35 29 42 32" />
          <path d="M58 32 Q65 29 72 32" />
        </g>
      );
    case 'neutral':
      return (
        <g {...common}>
          <path d="M28 32 L42 32" />
          <path d="M58 32 L72 32" />
        </g>
      );
    case 'sad':
      return (
        <g {...common}>
          <path d="M28 35 L42 30" />
          <path d="M58 30 L72 35" />
        </g>
      );
    case 'angry':
      return (
        <g {...common} strokeWidth={4}>
          <path d="M26 28 L44 36" />
          <path d="M56 36 L74 28" />
        </g>
      );
    default:
      return null;
  }
}

function Eyes({ mood }) {
  if (mood === 'angry') {
    return (
      <g stroke={FACE_STROKE} strokeWidth="3" strokeLinecap="round">
        <path d="M30 44 L40 46" fill="none" />
        <path d="M60 46 L70 44" fill="none" />
      </g>
    );
  }
  if (mood === 'excited') {
    return (
      <g>
        <circle cx="35" cy="44" r="5" fill={FACE_STROKE} />
        <circle cx="65" cy="44" r="5" fill={FACE_STROKE} />
        <circle cx="36.5" cy="42.5" r="1.4" fill="#fff" />
        <circle cx="66.5" cy="42.5" r="1.4" fill="#fff" />
      </g>
    );
  }
  return (
    <g>
      <circle cx="35" cy="44" r="3.8" fill={FACE_STROKE} />
      <circle cx="65" cy="44" r="3.8" fill={FACE_STROKE} />
    </g>
  );
}

function Mouth({ mood }) {
  const common = { stroke: FACE_STROKE, strokeWidth: 3, strokeLinecap: 'round', fill: 'none' };
  switch (mood) {
    case 'excited':
      return (
        <g>
          <ellipse cx="50" cy="66" rx="10" ry="8" fill={FACE_STROKE} />
          <path d="M42 64 Q50 60 58 64" stroke="#fff" strokeWidth="1.5" fill="none" />
        </g>
      );
    case 'happy':
      return <path {...common} d="M30 60 Q50 76 70 60" />;
    case 'neutral':
      return <path {...common} d="M36 66 L64 66" />;
    case 'sad':
      return (
        <g>
          <path {...common} d="M32 72 Q50 56 68 72" />
          <path d="M30 52 Q28 60 32 62 Q36 60 34 52 Z" fill="#4D9DE0" opacity="0.85" />
        </g>
      );
    case 'angry':
      return (
        <g {...common}>
          <path d="M32 70 L40 66 L48 70 L56 66 L64 70" />
        </g>
      );
    default:
      return null;
  }
}

export default function MoodFace({ mood, size = 110, animate = false }) {
  const m = moodById(mood);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{
        transformOrigin: '50% 50%',
        animation: animate ? 'mood-bounce 600ms ease-out' : 'none',
        filter: animate ? `drop-shadow(0 0 18px ${m.color})` : 'none',
        transition: 'filter 200ms ease'
      }}
      aria-label={`${m.label} face`}
    >
      <defs>
        <radialGradient id={`grad-${m.id}`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={m.accent} />
          <stop offset="100%" stopColor={m.color} />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="44" fill={`url(#grad-${m.id})`} stroke={FACE_STROKE} strokeWidth="2.5" />
      <Eyebrows mood={m.id} />
      <Eyes mood={m.id} />
      <Mouth mood={m.id} />
    </svg>
  );
}
