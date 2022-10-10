import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsState, initialState, reducer } from './symbol-points.reducer';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';

describe('SymbolPoints Reducer', () => {
  beforeEach(() => {});

  describe('loadSymbolPointsSuccess', () => {
    it('should set loadSymbolPointsSuccess and loadedSelectedSymbolPoints to true', () => {
      const mockPayload: SymbolPoint[] = [{ id: '1', name: 'primary', tags: [], url: '', fileType: '' }];
      const action = SymbolPointsActions.loadSymbolPointsSuccess({ payload: mockPayload });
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

  // selected symbol points
  describe('LoadSelectedSymbolPoints', () => {
    it('should set loadedSelectedSymbolPoints to be false by default', () => {
      const action = SymbolPointsActions.loadSelectedSymbolPointIds();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedSelectedSymbolPointIds).toEqual(false);
    });
  });

  describe('LoadSelectedSymbolPointIdsSuccess', () => {
    it('should set LoadSelectedSymbolPointIdsSuccess and loadedSelectedSymbolPoints to true', () => {
      const mockPayload = ['1', '2'];
      const action = SymbolPointsActions.loadSelectedSymbolPointIdsSuccess({ payload: mockPayload });
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.selectedSymbolPointIds).toEqual(mockPayload);
    });
  });

  describe('LoadSelectedSymbolPointsFailure', () => {
    it('should set loadedSelectedSymbolPoints to false', () => {
      const action = SymbolPointsActions.loadSelectedSymbolPointIdsFailure();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedSelectedSymbolPointIds).toEqual(false);
    });
  });

  describe('LoadUpdatedSymbolPointIds', () => {
    it('should set LoadUpdatedSymbolPointIds to false', () => {
      const symbolPoints = ['1', '2'];
      const action = SymbolPointsActions.loadUpdatedSymbolPointIds({ payload: symbolPoints });
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedupdatedSymbolPointIds).toEqual(false);
    });
  });

  describe('LoadUpdatedSymbolPointIdsSuccess', () => {
    it('should update symbolPoints and loadedsymbolPoints to true', () => {
      const mockPayload = ['1', '2'];
      const action = SymbolPointsActions.loadUpdatedSymbolPointIdsSuccess({ payload: mockPayload });
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.selectedSymbolPointIds).toEqual(mockPayload);
      expect(result.loadedupdatedSymbolPointIds).toBeTruthy();
    });
  });

  describe('LoadUpdatedSymbolPointIdsFailure', () => {
    it('should set loadedupdatedSymbolPointIds to false', () => {
      const action = SymbolPointsActions.loadUpdatedSymbolPointIdsFailure();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedupdatedSymbolPointIds).toEqual(false);
    });
  });
});
