import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { stat } from 'fs';
import {
  cancelTakeoff,
  measureTypeSelected,
  startTakeoff,
  takeoffCountCleared,
  takeoffCountUpdated,
  takeoffDetailsLoaded,
  takeoffLengthCleared,
  takeoffLengthUpdated,
  takeoffPanelClosed,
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
    it('should set the panel to open and set the activeTakeoff details', () => {
      const action = <any>{
        measureType: ItemMeasureType.Length,
        catalog: Catalog.Topaz,
        description: "New Takeoff",
        itemType: "Takeoff Type",       
        itemId: "ID_5678",
        manufacturer: "Test Manufacturer",
      }
      const result = sharedTakeoffReducer(state, startTakeoff(action));

      expect(result.isTakeoffPanelOpen).toEqual(true);
      expect(result.activeTakeoff).toEqual(jasmine.objectContaining({
        count: null,
        length: null,
        measureType: ItemMeasureType.Length,
        catalog: Catalog.Topaz,
        description: "New Takeoff",
        itemType: "Takeoff Type",
        itemId: "ID_5678",
        manufacturer: "Test Manufacturer",
      }));
      expect(result.activeTakeoff.id).toBeTruthy();
    });
  });

  describe('takeoffPanelClosed', () => {
    it('should set isTakeoffPanelOpen to false and clear active takeoff and set takeoff quantity read only to false', () => {
      state.isTakeoffPanelOpen = true;
      state.isTakeoffQuantityReadOnly = true;
      state.activeTakeoff = <any>{id: "1234"};

      const result = sharedTakeoffReducer(state, takeoffPanelClosed());

      expect(result.isTakeoffPanelOpen).toEqual(false);
      expect(result.isTakeoffQuantityReadOnly).toEqual(false);
      expect(result.activeTakeoff).toBeUndefined();
    });
  });

  describe('cancelTakeoff', () => {
    it('should set isTakeoffPanelOpen to false and clear active takeoff and set takeoff quantity read only to false', () => {
      state.isTakeoffPanelOpen = true;
      state.isTakeoffQuantityReadOnly = true;
      state.activeTakeoff = <any>{id: "1234"};

      const result = sharedTakeoffReducer(state, cancelTakeoff());

      expect(result.isTakeoffPanelOpen).toEqual(false);
      expect(result.isTakeoffQuantityReadOnly).toEqual(false);
      expect(result.activeTakeoff).toBeUndefined();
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
