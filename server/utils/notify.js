import { insert } from './store.js';
export const notify = (userId, type, message, link = '/') => insert('notifications', { userId, type, message, link, read: false }, false);
