import cloneDeep from 'lodash/cloneDeep';
import { SHARED_TAKEOFF_FEATURE_KEY, SharedTakeoffPartialState } from '../shared-takeoff.reducer';
import { TakeoffPanelState, initialPanelState } from './takeoff-panel.reducer';
import * as TakeoffPanelQuery from './takeoff-panel.selectors';

describe('Takeoff Panel Selectors', () => {
  let storeState: SharedTakeoffPartialState;
  let panelState: TakeoffPanelState;
  beforeEach(() => {
    panelState = cloneDeep(initialPanelState);
    storeState = {
      [SHARED_TAKEOFF_FEATURE_KEY]: { takeoffPanel: panelState } as any,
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
});
