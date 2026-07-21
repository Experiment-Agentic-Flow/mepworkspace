import { cloneDeep } from 'lodash';
import { CORE_TAKEOFF_FEATURE_KEY, CoreTakeoffPartialState } from '../core-takeoff.reducer';
import { TakeoffPanelState, initialPanelState } from './takeoff-panel.reducer';
import * as TakeoffPanelQuery from './takeoff-panel.selectors';

describe('Takeoff Panel Selectors', () => {
  let storeState: CoreTakeoffPartialState;
  let panelState: TakeoffPanelState;
  beforeEach(() => {
    panelState = cloneDeep(initialPanelState);
    storeState = {
      [CORE_TAKEOFF_FEATURE_KEY]: { takeoffPanel: panelState } as any,
    };
  });

  describe('getIsTakeoffPanelOpen', () => {
    it('should return the current state value', () => {
      panelState.isTakeoffPanelOpen = true;

      const result = TakeoffPanelQuery.getIsTakeoffPanelOpen(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getIsTakeoffPanelBusy', () => {
    it('should return the current state value', () => {
      panelState.isTakeoffPanelBusy = true;

      const result = TakeoffPanelQuery.getIsTakeoffPanelBusy(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getContentLoadFailed', () => {
    [true, false].forEach((testCase) => {
      it('should return the current state value of contentLoadFailed', () => {
        panelState.contentLoadFailed = testCase;

        const result = TakeoffPanelQuery.getContentLoadFailed(storeState);

        expect(result).toEqual(testCase);
      });
    });
  });
});
