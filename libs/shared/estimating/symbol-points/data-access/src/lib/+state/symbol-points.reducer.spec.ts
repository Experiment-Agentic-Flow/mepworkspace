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

  describe('SaveCompanySelectedSymbolPointIdsSuccess', () => {
    it('happy', () => {
      let state: SymbolPointsState = {
        ...initialState,
        allSymbolPoints: [
          { id: 'default1', isDefault: true },
          { id: 'default2', isDefault: true },
          { id: 'default3', isDefault: true },
          { id: 'company1', isDefault: false },
          { id: 'company2', isDefault: false },
          { id: 'company3', isDefault: false },
          { id: 'company4', isDefault: false },
        ] as SymbolPoint[],
        selectedDefaultSymbolPointIds: ['default1', 'default3'],
        selectedCompanySymbolPointIds: ['company2', 'company4'],
      };

      // select default
      state = reducer(
        state,
        SymbolPointsActions.toggleCompanySelectedSymbolPoint({ symbolPointId: 'default2', selected: true })
      );
      expect(state.selectedDefaultSymbolPointIds).toEqual(['default1', 'default3', 'default2']);
      expect(state.selectedCompanySymbolPointIds).toEqual(['company2', 'company4']);

      // deselect default
      state = reducer(
        state,
        SymbolPointsActions.toggleCompanySelectedSymbolPoint({ symbolPointId: 'default3', selected: false })
      );
      expect(state.selectedDefaultSymbolPointIds).toEqual(['default1', 'default2']);
      expect(state.selectedCompanySymbolPointIds).toEqual(['company2', 'company4']);

      // select company
      state = reducer(
        state,
        SymbolPointsActions.toggleCompanySelectedSymbolPoint({ symbolPointId: 'company1', selected: true })
      );
      expect(state.selectedDefaultSymbolPointIds).toEqual(['default1', 'default2']);
      expect(state.selectedCompanySymbolPointIds).toEqual(['company2', 'company4', 'company1']);

      // deselect company
      state = reducer(
        state,
        SymbolPointsActions.toggleCompanySelectedSymbolPoint({ symbolPointId: 'company2', selected: false })
      );
      expect(state.selectedDefaultSymbolPointIds).toEqual(['default1', 'default2']);
      expect(state.selectedCompanySymbolPointIds).toEqual(['company4', 'company1']);
    });

    it('should do nothing if the symbol point is not found by id', () => {
      const state: SymbolPointsState = {
        ...initialState,
        allSymbolPoints: [
          { id: 'default1', isDefault: true },
          { id: 'default2', isDefault: true },
          { id: 'company1', isDefault: false },
          { id: 'company2', isDefault: false },
        ] as SymbolPoint[],
        selectedDefaultSymbolPointIds: ['default1'],
        selectedCompanySymbolPointIds: ['company2'],
      };

      const result = reducer(
        state,
        SymbolPointsActions.toggleCompanySelectedSymbolPoint({ symbolPointId: 'company3', selected: true })
      );
      expect(result).toBe(state);
    });
  });

  describe('SaveCompanySelectedSymbolPointIdsFailure', () => {
    it('should set savedCompanySymbolPointIds to false', () => {
      const action = SymbolPointsActions.saveCompanySettingsFailure();
      const result: SymbolPointsState = reducer(initialState, action);
      expect(result).toBeDefined();
    });
  });

  describe('createCustomCompanySymbolPointSuccess', () => {
    it('should update symbolPoints', () => {
      const createdSymbolPoint = {
        id: '1',
        name: 'test 1',
        tags: [],
        url: 'https://test.url',
        fileType: 'svg',
      } as SymbolPoint;
      const action = SymbolPointsActions.createCustomCompanySymbolPointSuccess({ symbolPoint: createdSymbolPoint });

      const result: SymbolPointsState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.allSymbolPoints).toEqual([createdSymbolPoint]);
      expect(result.selectedCompanySymbolPointIds).toEqual([createdSymbolPoint.id]);
    });
  });

  describe('deleteCompanySymbolPointsSuccess', () => {
    it('should delete symbolPoints', () => {
      const state: SymbolPointsState = {
        ...initialState,
        allSymbolPoints: [
          { id: '1', name: 'test 1', tags: [], url: 'https://test.url', fileType: 'svg' },
          { id: '2', name: 'test 2', tags: [], url: 'https://test.url', fileType: 'svg' },
          { id: '3', name: 'test 3', tags: [], url: 'https://test.url', fileType: 'svg' },
        ] as SymbolPoint[],
        selectedCompanySymbolPointIds: ['1', '3'],
      };

      const action = SymbolPointsActions.deleteCompanySymbolPointsSuccess({ symbolPointIds: ['1', '3'] });

      const result: SymbolPointsState = reducer(state, action);

      expect(result).toBeDefined();
      expect(result.allSymbolPoints).toEqual([state.allSymbolPoints[1]]);
      expect(result.selectedCompanySymbolPointIds).toEqual([]);
    });
  });

  describe('updateCustomCompanySymbolPointSuccess', () => {
    it('should update symbolPoints', () => {
      const state: SymbolPointsState = {
        ...initialState,
        allSymbolPoints: [
          { id: '1', name: 'test 1', tags: [], url: 'https://test.url', fileType: 'svg' },
          { id: '2', name: 'test 2', tags: [], url: 'https://test.url', fileType: 'svg' },
          { id: '3', name: 'test 3', tags: [], url: 'https://test.url', fileType: 'svg' },
        ] as SymbolPoint[],
      };

      const updatedSymbolPoint = {
        id: '2',
        name: 'updated test 2',
        tags: [],
        url: 'https://test.url',
        fileType: 'svg',
      } as SymbolPoint;

      const action = SymbolPointsActions.updateCustomCompanySymbolPointSuccess({
        symbolPointUpdateRequest: { id: '2', name: 'updated test 2' },
      });

      const result: SymbolPointsState = reducer(state, action);

      expect(result).toBeDefined();
      expect(result.allSymbolPoints).toEqual([state.allSymbolPoints[0], updatedSymbolPoint, state.allSymbolPoints[2]]);
    });

    it('should do nothing if the symbol point is not found by id', () => {
      const state: SymbolPointsState = {
        ...initialState,
        allSymbolPoints: [
          { id: '1', name: 'test 1', tags: [], url: 'https://test.url', fileType: 'svg' },
          { id: '2', name: 'test 2', tags: [], url: 'https://test.url', fileType: 'svg' },
          { id: '3', name: 'test 3', tags: [], url: 'https://test.url', fileType: 'svg' },
        ] as SymbolPoint[],
      };

      const action = SymbolPointsActions.updateCustomCompanySymbolPointSuccess({
        symbolPointUpdateRequest: { id: '4', name: 'updated test 4' },
      });

      const result: SymbolPointsState = reducer(state, action);

      expect(result).toBe(state);
    });
  });
});
