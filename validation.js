// Варіант 3: «Студентські проєкти».
// Правило валідації: назва проєкту має містити від 5 до 80 символів після trim.
export const MIN_TITLE = 5;
export const MAX_TITLE = 80;
export const STATUSES = ['planned', 'active', 'done'];

export function normalizeTitle(value) {
  if (typeof value !== 'string') return null;
  const title = value.trim();
  return title.length >= MIN_TITLE && title.length <= MAX_TITLE
    ? title : null;
}

export function isStatus(value) {
  return STATUSES.includes(value);
}
