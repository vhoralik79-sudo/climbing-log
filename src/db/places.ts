import type { Place, PlaceType } from '../domain/types';
import { db } from './db';
import { newId, nowTimestamp } from './time';

export interface NewPlace {
  name: string;
  type: PlaceType;
  location?: Place['location'];
}

export async function createPlace(input: NewPlace, now = new Date()): Promise<Place> {
  const name = input.name.trim();
  if (!name) throw new Error('Place name is required');
  const place: Place = {
    id: newId(),
    name,
    type: input.type,
    location: input.location,
    createdAt: nowTimestamp(now),
    lastUsedAt: nowTimestamp(now),
  };
  await db.places.add(place);
  return place;
}

/** All places, most recently used first. */
export function listPlaces(): Promise<Place[]> {
  return db.places.orderBy('lastUsedAt').reverse().toArray();
}

export async function touchPlace(id: string, now = new Date()): Promise<void> {
  await db.places.update(id, { lastUsedAt: nowTimestamp(now) });
}
