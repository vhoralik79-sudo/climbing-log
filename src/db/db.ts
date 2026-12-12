import Dexie, { type EntityTable } from 'dexie';
import type { Ascent, Place, Session, Settings } from '../domain/types';

export type ClimbingDb = Dexie & {
  settings: EntityTable<Settings, 'id'>;
  places: EntityTable<Place, 'id'>;
  sessions: EntityTable<Session, 'id'>;
  ascents: EntityTable<Ascent, 'id'>;
};

export const db = new Dexie('climbing-log') as ClimbingDb;

// Never edit an existing version: add db.version(n + 1) with an upgrade instead.
db.version(1).stores({
  settings: 'id',
  places: 'id, name, type, lastUsedAt',
  sessions: 'id, placeId, date, startedAt',
  ascents: 'id, sessionId, type, gradeValue, style, routeName, createdAt',
});
