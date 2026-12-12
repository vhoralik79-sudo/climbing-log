export type RopeScale = 'uiaa' | 'french' | 'yds';
export type BoulderScale = 'v' | 'font';
export type GradeScale = RopeScale | BoulderScale;

export type ClimbType = 'boulder' | 'toprope' | 'lead';
export type AscentStyle = 'onsight' | 'flash' | 'redpoint' | 'attempt' | 'repeat';
export type PlaceType = 'gym' | 'crag';

/** ISO 8601 timestamp in UTC, e.g. 2026-12-12T13:45:00.000Z */
export type Timestamp = string;
/** Local calendar date, YYYY-MM-DD */
export type LocalDate = string;

export interface Settings {
  id: 'settings';
  ropeScale: RopeScale;
  boulderScale: BoulderScale;
  language: 'cs';
  lastBackupAt?: Timestamp;
}

export interface Place {
  id: string;
  name: string;
  type: PlaceType;
  location?: { lat: number; lng: number };
  createdAt: Timestamp;
  lastUsedAt: Timestamp;
}

export interface Session {
  id: string;
  placeId: string;
  date: LocalDate;
  startedAt: Timestamp;
  endedAt?: Timestamp;
  note?: string;
}

export interface Ascent {
  id: string;
  sessionId: string;
  type: ClimbType;
  /** Internal numeric difficulty used for sorting and statistics. */
  gradeValue: number;
  /** Scale and label exactly as entered; always shown to the user. */
  gradeScale: GradeScale;
  gradeLabel: string;
  style: AscentStyle;
  attempts: number;
  routeName?: string;
  note?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
