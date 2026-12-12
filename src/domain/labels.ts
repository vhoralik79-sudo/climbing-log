import type { AscentStyle, ClimbType, PlaceType } from './types';

export const CLIMB_TYPE_LABELS: Record<ClimbType, string> = {
  boulder: 'Boulder',
  toprope: 'Top rope',
  lead: 'Prvolezec',
};

export const STYLE_LABELS: Record<AscentStyle, string> = {
  onsight: 'OS',
  flash: 'Flash',
  redpoint: 'RP',
  attempt: 'Pokus',
  repeat: 'Projíždění',
};

export const PLACE_TYPE_LABELS: Record<PlaceType, string> = {
  gym: 'Stěna',
  crag: 'Skály',
};

/** Czech plural of "pokus": 1 pokus, 2–4 pokusy, 5+ pokusů. */
export function attemptsLabel(count: number): string {
  if (count === 1) return '1 pokus';
  if (count >= 2 && count <= 4) return `${count} pokusy`;
  return `${count} pokusů`;
}

export function formatTime(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
}
