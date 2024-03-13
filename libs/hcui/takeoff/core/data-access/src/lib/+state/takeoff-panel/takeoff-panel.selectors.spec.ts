import cloneDeep from 'lodash/cloneDeep';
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

  describe('getIsTakeoffPanelOpenForEdit', () => {
    it('should return the true if the panel is open and in edit mode', () => {
      panelState.isInEditMode = true;
      panelState.isTakeoffPanelOpen = true;

      const result = TakeoffPanelQuery.getIsTakeoffPanelOpenForEdit(storeState);

      expect(result).toEqual(true);
    });

    it('should return false if the panel is open but not in edit mode', () => {
      panelState.isInEditMode = false;
      panelState.isTakeoffPanelOpen = true;

      const result = TakeoffPanelQuery.getIsTakeoffPanelOpenForEdit(storeState);

      expect(result).toEqual(false);
    });

    it('should return false if the panel is closed but in edit mode', () => {
      panelState.isInEditMode = true;
      panelState.isTakeoffPanelOpen = false;

      const result = TakeoffPanelQuery.getIsTakeoffPanelOpenForEdit(storeState);

      expect(result).toEqual(false);
    });

    it('should return false if the panel is closed and not in edit mode', () => {
      panelState.isInEditMode = false;
      panelState.isTakeoffPanelOpen = false;

      const result = TakeoffPanelQuery.getIsTakeoffPanelOpenForEdit(storeState);

      expect(result).toEqual(false);
    });
  });

  describe('getIsTakeoffPanelOpenForLinking ', () => {
    [
      {isInLinkingMode: false, isTakeoffPanelOpen: false, expected: false},
      {isInLinkingMode: true, isTakeoffPanelOpen: false, expected: false},
      {isInLinkingMode: false, isTakeoffPanelOpen: true, expected: false},
      {isInLinkingMode: true, isTakeoffPanelOpen: true, expected: true},
    ].forEach((test) => {
      it(`should return the ${test.expected} if the takeoff panel is ${test.isTakeoffPanelOpen ? 'open' : 'closed'} 
        and ${test.isInLinkingMode ? "" : 'not'} in linking mode`, () => {
        panelState.isInLinkingMode = test.isInLinkingMode;
        panelState.isTakeoffPanelOpen = test.isTakeoffPanelOpen;

        const result = TakeoffPanelQuery.getIsTakeoffPanelOpenForLinking(storeState);

        expect(result).toEqual(test.expected);
      });
    });
  });

  describe('getIsTakeoffPanelBusy', () => {
    it('should return the current state value', () => {
      panelState.isTakeoffPanelBusy = true;

      const result = TakeoffPanelQuery.getIsTakeoffPanelBusy(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getIsInLinkingMode', () => {
    it('should return the current state value', () => {
      panelState.isInLinkingMode = true;

      const result = TakeoffPanelQuery.getIsInLinkingMode(storeState);

      expect(result).toEqual(true);
    });
  });
});
