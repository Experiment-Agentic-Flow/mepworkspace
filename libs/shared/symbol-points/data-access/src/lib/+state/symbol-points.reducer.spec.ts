import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsState, initialState, reducer } from './symbol-points.reducer';
import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';

describe('SymbolPoints Reducer', () => {

  beforeEach(() => {});

  describe('loadSymbolPointsSuccess', () => {
    it('should set loadSymbolPointsSuccess and loadedSelectedSymbolPoints to true', () => {
      const mockPayload: SymbolPoint[] = [{id: '1', name: 'primary', tags: [], url: '', fileType: ''}];
      const action = SymbolPointsActions.loadSymbolPointsSuccess({payload: mockPayload});
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.symbolPoints).toEqual(mockPayload);
    });
  });

  describe('loadSymbolPointsFailure', () => {
    it('should set loadSymbolPointsFailure to false', () => {
      const action = SymbolPointsActions.loadSymbolPointsFailure();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.symbolPoints).toEqual([]);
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
