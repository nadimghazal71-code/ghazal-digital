// The terrace: twelve tables drawn on the overhead plan (sea along the top edge, as in the opening scene).
// Coordinates are in the plan's 1000 x 720 viewBox.
export const TABLES = [
  { id: 'T1', zone: 'rail', seats: [1, 2], x: 120, y: 168, shape: 'round', r: 30, sea: true, shade: false, stepFree: true },
  { id: 'T2', zone: 'rail', seats: [1, 2], x: 238, y: 168, shape: 'round', r: 30, sea: true, shade: false, stepFree: true },
  { id: 'T3', zone: 'rail', seats: [1, 2], x: 356, y: 168, shape: 'round', r: 30, sea: true, shade: false, stepFree: true },
  { id: 'T4', zone: 'rail', seats: [1, 2], x: 474, y: 168, shape: 'round', r: 30, sea: true, shade: false, stepFree: false },
  { id: 'T5', zone: 'terrace', seats: [2, 4], x: 190, y: 330, shape: 'square', r: 46, sea: true, shade: false, stepFree: true },
  { id: 'T6', zone: 'terrace', seats: [2, 4], x: 380, y: 330, shape: 'square', r: 46, sea: true, shade: false, stepFree: true },
  { id: 'T7', zone: 'pergola', seats: [4, 6], x: 640, y: 300, shape: 'long', r: 56, sea: true, shade: true, stepFree: true },
  { id: 'T8', zone: 'pergola', seats: [2, 4], x: 600, y: 470, shape: 'square', r: 44, sea: false, shade: true, stepFree: true },
  { id: 'T9', zone: 'pergola', seats: [2, 4], x: 760, y: 470, shape: 'square', r: 44, sea: false, shade: true, stepFree: true },
  { id: 'T10', zone: 'platform', seats: [4, 6], x: 875, y: 205, shape: 'round', r: 54, sea: true, shade: false, stepFree: false },
  { id: 'T11', zone: 'olive', seats: [1, 2], x: 150, y: 520, shape: 'round', r: 28, sea: false, shade: true, stepFree: true },
  { id: 'T12', zone: 'olive', seats: [1, 2], x: 290, y: 545, shape: 'round', r: 28, sea: false, shade: true, stepFree: true },
];
export const byId = (id) => TABLES.find((t) => t.id === id);
export const fits = (t, party) => party >= t.seats[0] && party <= t.seats[1];
// The kitchen paces arrivals: each sitting has its own cover limit.
export const COVER_LIMIT = { golden: 16, sunset: 22, blue: 18 };
export const PRICE_PER_GUEST = 50; // USD, fictional

