import type { Settings } from '../domain/types';
import { db } from './db';

export const DEFAULT_SETTINGS: Settings = {
  id: 'settings',
  ropeScale: 'uiaa',
  boulderScale: 'font',
  language: 'cs',
};

/** Stored settings, or the defaults when nothing has been saved yet. */
export async function getSettings(): Promise<Settings> {
  return (await db.settings.get('settings')) ?? DEFAULT_SETTINGS;
}

export async function updateSettings(changes: Partial<Omit<Settings, 'id'>>): Promise<Settings> {
  const next: Settings = { ...(await getSettings()), ...changes, id: 'settings' };
  await db.settings.put(next);
  return next;
}
