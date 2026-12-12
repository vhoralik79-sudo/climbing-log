import { DEFAULT_SETTINGS } from '../../db/settings';
import type { Ascent, Settings } from '../../domain/types';
import { editDraft, newDraft, withType } from './draft';

const settings: Settings = { ...DEFAULT_SETTINGS, ropeScale: 'uiaa', boulderScale: 'font' };

const ascent: Ascent = {
  id: 'a1',
  sessionId: 's1',
  type: 'lead',
  gradeValue: 8,
  gradeScale: 'french',
  gradeLabel: '6a',
  style: 'flash',
  attempts: 3,
  routeName: 'Hladová zeď',
  createdAt: '2026-12-12T10:00:00.000Z',
  updatedAt: '2026-12-12T10:00:00.000Z',
};

describe('newDraft', () => {
  it('starts with a boulder in the default boulder scale when nothing was logged', () => {
    const draft = newDraft(settings);
    expect(draft).toMatchObject({ type: 'boulder', scale: 'font', attempts: 1 });
  });

  it('prefills type and style from the last ascent, converted to the default scale', () => {
    const draft = newDraft(settings, ascent);
    expect(draft).toMatchObject({
      type: 'lead',
      scale: 'uiaa',
      label: '7-',
      style: 'flash',
      attempts: 1,
      routeName: '',
    });
  });
});

describe('editDraft', () => {
  it('keeps the logged scale and label', () => {
    expect(editDraft(ascent)).toMatchObject({
      scale: 'french',
      label: '6a',
      attempts: 3,
      routeName: 'Hladová zeď',
    });
  });
});

describe('withType', () => {
  it('keeps the grade between lead and top rope', () => {
    const draft = withType(editDraft(ascent), settings, 'toprope');
    expect(draft).toMatchObject({ type: 'toprope', scale: 'french', label: '6a' });
  });

  it('moves to the boulder scale when switching to bouldering', () => {
    const draft = withType(editDraft(ascent), settings, 'boulder');
    expect(draft.scale).toBe('font');
  });
});
