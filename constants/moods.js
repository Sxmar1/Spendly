// This is the part where we list the moods a user can tag on an expense
export const MOODS = [
  { key: 'happy', emoji: '😊', label: 'Happy' },
  { key: 'stressed', emoji: '😫', label: 'Stressed' },
  { key: 'bored', emoji: '😐', label: 'Bored' },
  { key: 'celebrating', emoji: '🎉', label: 'Celebrating' },
  { key: 'needed', emoji: '🧾', label: 'Needed it' },
];

// This is the part where we find one mood by its key, for example getMood('bored')
export function getMood(key) {
  return MOODS.find((mood) => mood.key === key);
}
