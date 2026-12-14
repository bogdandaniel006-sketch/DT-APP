/**
 * Christmas: from 1 December to Twelfth Night (6 January) the site dresses up, in red and white,
 * with snow and decorations; the rest of the year it is as ever. Read once, when the page opens
 * (index.html sets data-season on <html> before the first frame, from the same dates).
 */
export const isChristmasDate = (d: Date) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6)

export const CHRISTMAS = typeof document !== 'undefined' && document.documentElement.dataset.season === 'navidad'
