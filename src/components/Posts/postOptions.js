export const GENRES = ['fiction', 'non-fiction', 'mystery', 'romance', 'sci-fi', 'fantasy', 'history', 'biography', 'self-help', 'educational'];
export const CONDITIONS = ['new', 'good', 'fair'];
export const POST_TYPES = ['lend', 'sell', 'donate'];

export const label = (s) => s.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('-');

export const TYPE_BADGE = { lend: 'badge-info', sell: 'badge-success', donate: 'badge-secondary' };
