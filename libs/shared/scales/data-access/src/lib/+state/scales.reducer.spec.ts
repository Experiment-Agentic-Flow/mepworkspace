import * as scalesActions from './scales.actions';
import { reducer, ScalesState, initialState } from './scales.reducer';
import { Scales } from '@hcworkspace/data-models/estimate-models';

describe('Scales Reducer', () => {

  beforeEach(() => {});

  describe('loadScalesSuccess', () => {
    it('should set loadScalesSuccess and scalesLoaded to true', () => {
      const mockPayload: Scales[] = [{ id: 132557, name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches", drawingLength: 5, drawingUoM: "Meters", category: "Metric" }];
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
  
  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });
  
});
