import type { Session } from '../domain/types';
import { db } from './db';
import { touchPlace } from './places';
import { localDate, newId, nowTimestamp } from './time';

/** The session that has started and not ended yet, if any. */
export async function getActiveSession(): Promise<Session | undefined> {
  const sessions = await db.sessions.orderBy('startedAt').reverse().toArray();
  return sessions.find((s) => !s.endedAt);
}

/** Starts a session at a place; refuses while another session is running. */
export async function startSession(placeId: string, now = new Date()): Promise<Session> {
  return db.transaction('rw', db.sessions, db.places, async () => {
    if (await getActiveSession()) throw new Error('A session is already running');
    if (!(await db.places.get(placeId))) throw new Error('Unknown place');
    const session: Session = {
      id: newId(),
      placeId,
      date: localDate(now),
      startedAt: nowTimestamp(now),
    };
    await db.sessions.add(session);
    await touchPlace(placeId, now);
    return session;
  });
}

export async function endSession(id: string, now = new Date()): Promise<void> {
  const updated = await db.sessions.update(id, { endedAt: nowTimestamp(now) });
  if (!updated) throw new Error('Unknown session');
}

export async function updateSessionNote(id: string, note: string): Promise<void> {
  await db.sessions.update(id, { note: note.trim() || undefined });
}

/** All sessions, newest first. */
export function listSessions(): Promise<Session[]> {
  return db.sessions.orderBy('startedAt').reverse().toArray();
}

/** Deletes a session together with its ascents. */
export async function deleteSession(id: string): Promise<void> {
  await db.transaction('rw', db.sessions, db.ascents, async () => {
    await db.ascents.where('sessionId').equals(id).delete();
    await db.sessions.delete(id);
  });
}
