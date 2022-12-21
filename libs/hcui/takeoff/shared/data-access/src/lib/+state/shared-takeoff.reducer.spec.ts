import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  cancelTakeoff,
  endTakeoff,
  measureTypeSelected,
  startTakeoff,
  takeoffCountCleared,
  takeoffCountUpdated,
  takeoffDetailsLoaded,
  takeoffLengthCleared,
  takeoffLengthUpdated,
  takeoffPanelClosed,
  updateTakeoffCount,
  updateTakeoffLength,
} from './shared-takeoff.actions';
import { initialState, sharedTakeoffReducer, SharedTakeoffState } from './shared-takeoff.reducer';

describe('SharedTakeoffReducer', () => {
  let state: SharedTakeoffState;

  beforeEach(() => {
    state = { ...initialState };
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = sharedTakeoffReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

  describe('takeoffDetailsLoaded', () => {
    it('should set activeTakeoff', () => {
      const result = sharedTakeoffReducer(state, takeoffDetailsLoaded(<any>{}));

      expect(result.activeTakeoff).toBeTruthy();
      expect(result.isTakeoffPanelOpen).toEqual(false);
    });
  });

  describe('startTakeoff', () => {
    it('should set the panel to open', () => {
      const result = sharedTakeoffReducer(state, startTakeoff(<any>{}));

      expect(result.isTakeoffPanelOpen).toEqual(true);
    });
  });

  describe('takeoffPanelClosed', () => {
    it('should set isTakeoffPanelOpen to true', () => {
      state.isTakeoffPanelOpen = true;

      const result = sharedTakeoffReducer(state, takeoffPanelClosed());

      expect(result.isTakeoffPanelOpen).toEqual(false);
    });
  });

  describe('cancelTakeoff', () => {
    it('should set isTakeoffPanelOpen to true', () => {
      state.isTakeoffPanelOpen = true;

      const result = sharedTakeoffReducer(state, cancelTakeoff());

      expect(result.isTakeoffPanelOpen).toEqual(false);
    });
  });

  describe('endTakeoff', () => {
    it('should set isTakeoffPanelOpen to true', () => {
      state.isTakeoffPanelOpen = true;

      const result = sharedTakeoffReducer(state, endTakeoff());

      expect(result.isTakeoffPanelOpen).toEqual(false);
    });
  });

  describe('updateTakeoffCount', () => {
    it('should update the takeoff count and make the quantity read-only', () => {
      state.activeTakeoff = <any>{ count: undefined };

      const result = sharedTakeoffReducer(state, updateTakeoffCount({ count: 123 }));

      expect(result.activeTakeoff.count).toEqual(123);
      expect(result.isTakeoffQuantityReadOnly).toEqual(true);
    });
  });

  describe('updateTakeoffLength', () => {
    it('should update the takeoff length and make the quantity read-only', () => {
      state.activeTakeoff = <any>{ length: undefined };

      const result = sharedTakeoffReducer(state, updateTakeoffLength({ length: 123 }));

      expect(result.activeTakeoff.length).toEqual(123);
      expect(result.isTakeoffQuantityReadOnly).toEqual(true);
    });
  });

  describe('takeoffCountCleared', () => {
    it('should clear the takeoff count', () => {
      state.activeTakeoff = <any>{ count: 234 };

      const result = sharedTakeoffReducer(state, takeoffCountCleared());

      expect(result.activeTakeoff.count).toEqual(null);
    });
  });

  describe('takeoffLengthCleared', () => {
    it('should clear the takeoff length', () => {
      state.activeTakeoff = <any>{ length: 234 };

      const result = sharedTakeoffReducer(state, takeoffLengthCleared());

      expect(result.activeTakeoff.length).toEqual(null);
    });
  });

  describe('takeoffCountUpdated', () => {
    it('should update the takeoff count', () => {
      state.activeTakeoff = <any>{ count: undefined };

      const result = sharedTakeoffReducer(state, takeoffCountUpdated({ count: 123 }));

      expect(result.activeTakeoff.count).toEqual(123);
      expect(result.isTakeoffQuantityReadOnly).toEqual(false);
    });
  });

  describe('takeoffLengthUpdated', () => {
    it('should update the takeoff length', () => {
      state.activeTakeoff = <any>{ length: undefined };

      const result = sharedTakeoffReducer(state, takeoffLengthUpdated({ length: 123 }));

      expect(result.activeTakeoff.length).toEqual(123);
      expect(result.isTakeoffQuantityReadOnly).toEqual(false);
    });
  });

  describe('measureTypeSelected', () => {
    it('should update the takeoff length', () => {
      state.activeTakeoff = <any>{ length: undefined };

      const result = sharedTakeoffReducer(state, measureTypeSelected({ measureType: ItemMeasureType.Length }));

      expect(result.activeTakeoff.measureType).toEqual(ItemMeasureType.Length);
      expect(result.isTakeoffQuantityReadOnly).toEqual(false);
    });
  });
});
