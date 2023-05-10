import cloneDeep from 'lodash/cloneDeep';
import { TAKEOFF_FEATURE_KEY, TakeoffPartialState } from '../takeoff.reducer';
import { TakeoffPanelState, initialPanelState } from './takeoff-panel.reducer';
import * as TakeoffPanelQuery from './takeoff-panel.selectors';

describe('Takeoff Panel Selectors', () => {
  let storeState: TakeoffPartialState;
  let panelState: TakeoffPanelState;
  beforeEach(() => {
    panelState = cloneDeep(initialPanelState);
    storeState = {
      [TAKEOFF_FEATURE_KEY]: { takeoffPanel: panelState } as any,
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
