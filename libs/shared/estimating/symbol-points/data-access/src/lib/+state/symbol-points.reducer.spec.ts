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
      expect(result.allSymbolPoints).toEqual(mockPayload);
    });
  });

  describe('loadSymbolPointsFailure', () => {
    it('should set loadSymbolPointsFailure to false', () => {
      const action = SymbolPointsActions.loadSymbolPointsFailure();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.allSymbolPoints).toEqual([]);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });

  describe('LoadCompanySelectedSymbolPointIds', () => {
    it('should set loadedCompanySelectedSymbolPointIds to false', () => {
      const action = SymbolPointsActions.loadCompanySettings();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
    });
  });

  describe('LoadCompanySelectedSymbolPointIdsSuccess', () => {
    it('should update companySelectedSymbolPointIds, companySelectedDefaultSymbolPointIds and loadedCompanySelectedSymbolPointIds to true', () => {
      const mockPayload = ['1', '2'];
      const action = SymbolPointsActions.loadCompanySettingsSuccess({
        chosenSymbolPointIds: mockPayload,
        chosenDefaultSymbolPointIds: mockPayload,
      });
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.selectedCompanySymbolPointIds).toEqual(mockPayload);
      expect(result.selectedDefaultSymbolPointIds).toEqual(mockPayload);
    });
  });

  describe('LoadCompanySelectedSymbolPointIdsFailure', () => {
    it('should set loadedCompanySelectedSymbolPointIds to false', () => {
      const action = SymbolPointsActions.loadCompanySettingsFailure();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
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
      expect(result.selectedCompanySymbolPointIds).toEqual(mockPayload);
      expect(result.selectedDefaultSymbolPointIds).toEqual(mockPayload);
    });
  });

  describe('SaveCompanySelectedSymbolPointIdsFailure', () => {
    it('should set savedCompanySymbolPointIds to false', () => {
      const action = SymbolPointsActions.saveCompanySelectedSymbolPointIdsFailure();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
    });
  });

  describe('createCustomCompanySymbolPointSuccess', () => {
    it('should update symbolPoints', () => {
      const mockPayload = {
        id: '1',
        name: 'test 1',
        tags: [],
        url: 'https://test.url',
        fileType: 'svg',
      } as SymbolPoint;
      const action = SymbolPointsActions.createCustomCompanySymbolPointSuccess({ symbolPoint: mockPayload });

      const result: SymbolPointsState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.allSymbolPoints).toEqual([mockPayload]);
    });
  });
});
