import * as scalesActions from './scales.actions';
import { reducer, ScalesState, initialState } from './scales.reducer';
import { Scale } from '@hcworkspace/data-models/estimate-models';

describe('Scales Reducer', () => {

  beforeEach(() => {});

  describe('loadScalesSuccess', () => {
    it('should set loadScalesSuccess and scalesLoaded to true', () => {
      const mockPayload: Scale[] = <any>[{ id: 132557, name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches", drawingLength: 5, drawingUoM: "Meters", category: "Metric" }];
      const action = scalesActions.loadScalesSuccess({payload: mockPayload});
      const result: ScalesState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.scales).toEqual(mockPayload);
    });
  });

  describe('loadScalesError', () => {
    it('should set loadScalesError to false', () => {
      const action = scalesActions.loadScalesError();
      const result: ScalesState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.scales).toEqual([]);
      expect(result.error).toBeTruthy();
    });
  });

  describe('createScale', () => {
    it('should set isSavingScale to true', () => {
      const mockPayload:Scale = <any>{ id: 132557, name: "1/39 = 1"};
      const action = scalesActions.createScale({payload: mockPayload});
      const result: ScalesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.isSavingScale).toBeTruthy();
    });
  });

  describe('openCreateScaleDialog', () => {
    it('should set popupVisible to true', () => {
      const action = scalesActions.openCreateScaleDialog();
      const result: ScalesState = reducer(initialState, action);

      expect(result.popupVisible).toBeTruthy();
    });
  });

  describe('cancelCreateScaleDialog', () => {
    it('should set popupVisible to false', () => {
      const action = scalesActions.cancelCreateScaleDialog();
      const result: ScalesState = reducer(initialState, action);

      expect(result.popupVisible).toBeFalsy();
    });
  });

  describe('createScaleSuccess', () => {
    it('should set createScalesSuccess and createSuccess to true', () => {
      const mockPayload:Scale = <any>{ id: 132557, name: "1/39 = 1"};
      const action = scalesActions.createScaleSuccess({payload: mockPayload});
      const result: ScalesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.createSuccess).toBeTruthy();
      expect(result.scales).toEqual([mockPayload]);
      expect(result.popupVisible).toBeFalsy();
      expect(result.createError).toBeFalsy();
    });
  });

  describe('createScalesError', () => {
    it('should set createScalesError to false', () => {
      const action = scalesActions.createScaleError();
      const result: ScalesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.scales).toEqual([]);
      expect(result.createSuccess).toBeFalsy();
      expect(result.popupVisible).toBeFalsy();
      expect(result.createError).toBeTruthy();
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });

  describe('selectScale', () => {
    it('should set the selectedScale', () => {
      const action = scalesActions.selectScale({ scaleId: 'test-id'});
      const result: ScalesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.selectedScale).toEqual('test-id');
    });
  });

  describe('clearSelectedScale', () => {
    it('should clear the selected', () => {
      const action = scalesActions.clearSelectedScale();
      const result: ScalesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.selectedScale).toBeNull();
    });
  });

  describe('deleteScaleSuccess', () => {
    it('should clear the selected', () => {
      const action = scalesActions.deleteScaleSuccess({ scaleId: 'test-id'});
      const result: ScalesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.selectedScale).toBeNull();
      expect(result.scales).toEqual(result.scales.filter(x => x.id !== 'test-id'));
    });
  });
});
