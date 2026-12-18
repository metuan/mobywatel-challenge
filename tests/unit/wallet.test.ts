import { describe, expect, it } from 'vitest';
import { allOffices, dadStatus, moveProgress, selected } from '@/data/demo';
import type { AppState, MoveSelection } from '@/types';

const initial: AppState = { persona: 'anna', inboxNew: 2 };

describe('address change', () => {
  it('only uses approved offices, even if the draft has been reopened or reordered', () => {
    for (let bits = 0; bits < 16; bits++) {
      const sent: MoveSelection = {
        car: Boolean(bits & 1),
        vote: Boolean(bits & 2),
        gp: Boolean(bits & 4),
        meld: Boolean(bits & 8),
      };
      const expected = Object.entries(sent)
        .filter(([, on]) => on)
        .map(([key]) => key)
        .sort();
      const state = { ...initial, moveSel: allOffices, moveSubmitted: sent };
      const receipt = moveProgress(state);
      expect(receipt.rows.map(([key]) => key).sort()).toEqual(expected);
      expect(receipt.total).toBe(expected.length);
      expect(receipt.correction).toBe(sent.car);
      expect(receipt.completed).toBe(expected.length - Number(sent.car));
      const corrected = moveProgress({ ...state, carCorrected: true });
      expect(corrected.rows).toEqual(selected(sent));
      expect(corrected.completed).toBe(receipt.total);
      expect(corrected.correction).toBe(false);
    }
  });
  it('never counts an unsubmitted draft', () => {
    expect(moveProgress({ ...initial, moveSel: allOffices }).total).toBe(0);
  });
});

describe('family permissions', () => {
  it('the most recent family event wins even after unrelated wallet activity', () => {
    expect(dadStatus(initial)).toBe('none');
    for (const decision of ['pending', 'declined', 'granted', 'revoked'] as const) {
      expect(
        dadStatus({
          ...initial,
          activity: [
            { kind: 'share', scope: 'age' },
            { kind: 'family', decision },
            { kind: 'family', decision: 'granted' },
          ],
        }),
      ).toBe(decision);
    }
  });
});
