export const MOODS = [
  { id: 'excited',  label: 'Excited',  color: '#FF6B6B', accent: '#FFB4B4' },
  { id: 'happy',    label: 'Happy',    color: '#FFD93D', accent: '#FFE98A' },
  { id: 'neutral',  label: 'Neutral',  color: '#A0AEC0', accent: '#D4DBE4' },
  { id: 'sad',      label: 'Sad',      color: '#4D9DE0', accent: '#A9CDEC' },
  { id: 'angry',    label: 'Angry',    color: '#C0392B', accent: '#E8867A' }
];

export const moodById = (id) => MOODS.find((m) => m.id === id) ?? MOODS[2];
