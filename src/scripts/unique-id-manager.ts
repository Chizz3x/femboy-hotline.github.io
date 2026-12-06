import { v4 as uuid } from 'uuid';
import { localStorageSet } from '../utils/local-storage';

// Used when localStorage is unavailable (private mode, blocked storage), so a
// user still gets an id for this session instead of an empty header.
let fallbackId = '';

const readStored = () => {
  try {
    return localStorage.getItem('uniqueId') || '';
  } catch {
    return '';
  }
};

const uniqueIdManager = () => {
  if (readStored()) return;
  if (fallbackId) return;

  const uid = uuid();

  try {
    localStorageSet('uniqueId', uid);
  } catch {
    // handled below
  }

  // Never leave the session without an id, even if storage silently ate it.
  if (!readStored()) fallbackId = uid;
};

const getUniqueId = () => {
  const stored = readStored();
  if (stored) return stored;

  if (!fallbackId) uniqueIdManager();

  return fallbackId || readStored();
};

export default uniqueIdManager;
export { getUniqueId };
