import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsState, initialState, reducer } from './symbol-points.reducer';

describe('SymbolPoints Reducer', () => {
  beforeEach(() => {});

  describe('loadSymbolPointsSuccess', () => {
    it('should set loadSymbolPointsSuccess and loadedSelectedSymbolPoints to true', () => {
      const mockPayload: SymbolPoint[] = [{ id: '1', name: 'primary', tags: [], url: '', fileType: '' } as SymbolPoint];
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
      expect(result.loadedUpdatedSymbolPointIds).toEqual(false);
    });
  });

  describe('LoadUpdatedSymbolPointIdsSuccess', () => {
    it('should update symbolPoints and loadedSymbolPoints to true', () => {
      const mockPayload = ['1', '2'];
      const action = SymbolPointsActions.loadUpdatedSymbolPointIdsSuccess({ payload: mockPayload });
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.selectedSymbolPointIds).toEqual(mockPayload);
      expect(result.loadedUpdatedSymbolPointIds).toBeTruthy();
    });
  });

  describe('LoadUpdatedSymbolPointIdsFailure', () => {
    it('should set loadedUpdatedSymbolPointIds to false', () => {
      const action = SymbolPointsActions.loadUpdatedSymbolPointIdsFailure();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedUpdatedSymbolPointIds).toEqual(false);
    });
  });

  describe('LoadCompanySelectedSymbolPointIds', () => {
    it('should set loadedCompanySelectedSymbolPointIds to false', () => {
      const action = SymbolPointsActions.loadCompanySelectedSymbolPointIds();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedCompanySelectedSymbolPointIds).toEqual(false);
    });
  });

  describe('LoadCompanySelectedSymbolPointIdsSuccess', () => {
    it('should update companySelectedSymbolPointIds, companySelectedDefaultSymbolPointIds and loadedCompanySelectedSymbolPointIds to true', () => {
      const mockPayload = ['1', '2'];
      const action = SymbolPointsActions.loadCompanySelectedSymbolPointIdsSuccess({
        chosenSymbolPointIds: mockPayload,
        chosenDefaultSymbolPointIds: mockPayload,
      });
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.companySelectedSymbolPointIds).toEqual(mockPayload);
      expect(result.companySelectedDefaultSymbolPointIds).toEqual(mockPayload);
      expect(result.loadedCompanySelectedSymbolPointIds).toBeTruthy();
    });
  });

  describe('LoadCompanySelectedSymbolPointIdsFailure', () => {
    it('should set loadedCompanySelectedSymbolPointIds to false', () => {
      const action = SymbolPointsActions.loadCompanySelectedSymbolPointIdsFailure();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedCompanySelectedSymbolPointIds).toEqual(false);
    });
  });

  describe('SaveCompanySelectedSymbolPointIds', () => {
    it('should set savedCompanySymbolPointIds to false', () => {
      const action = SymbolPointsActions.saveCompanySelectedSymbolPointIds({
        chosenSymbolPointIds: ['1', '2'],
        areDefaultSymbolPointIds: false,
      });
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.savedCompanySymbolPointIds).toEqual(false);
    });
  });

  describe('SaveCompanySelectedSymbolPointIdsSuccess', () => {
    it('should update companySelectedSymbolPointIds, companySelectedDefaultSymbolPointIds and savedCompanySymbolPointIds to true', () => {
      const mockPayload = ['1', '2'];
      const action = SymbolPointsActions.saveCompanySelectedSymbolPointIdsSuccess({
        chosenSymbolPointIds: mockPayload,
        chosenDefaultSymbolPointIds: mockPayload,
      });
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.companySelectedSymbolPointIds).toEqual(mockPayload);
      expect(result.companySelectedDefaultSymbolPointIds).toEqual(mockPayload);
      expect(result.savedCompanySymbolPointIds).toBeTruthy();
    });
  });

  describe('SaveCompanySelectedSymbolPointIdsFailure', () => {
    it('should set savedCompanySymbolPointIds to false', () => {
      const action = SymbolPointsActions.saveCompanySelectedSymbolPointIdsFailure();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.savedCompanySymbolPointIds).toEqual(false);
    });
  });

  describe('createCustomCompanySymbolPointSuccess', () => {
    it('should update symbolPoints', () => {
      const mockPayload = { id: '1', name: 'test 1', tags: [], url: 'https://test.url', fileType: 'svg' } as SymbolPoint;
      const action = SymbolPointsActions.createCustomCompanySymbolPointSuccess({ symbolPoint: mockPayload });

      const result: SymbolPointsState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.symbolPoints).toEqual([mockPayload]);
    });
  });
});
