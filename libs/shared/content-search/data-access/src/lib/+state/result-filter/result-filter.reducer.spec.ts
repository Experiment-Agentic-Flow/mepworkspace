import { initialResultFilterState, resultFilterReducer, ResultFilterState } from './result-filter.reducer';
import * as ResultFilterActions from './result-filter.actions';
import * as SearchActions from '../search/search.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';

describe('Result Filter Reducer', () => {
  it('should return initial state', () => {
    const action = {} as any;
    const newState = resultFilterReducer(undefined, action);

    expect(newState).toEqual(initialResultFilterState);
  });

  describe('toggleResultFilterPanelOpen', () => {
    it('should toggle result filter panel open', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        isPanelOpen: false,
      };
      const action = ResultFilterActions.toggleResultFilterPanelOpen({ isOpen: true });
      const newState = resultFilterReducer(initialState, action);

      expect(newState.isPanelOpen).toBeTruthy();
    });
  });

  describe('loadResultFilters', () => {
    it('should clear filter categoreis when loading result filters', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        filterCategories: [{ filterTitle: 'Item Type', filterItems: ['cable'] }],
      };
      const action = ResultFilterActions.loadResultFilters();
      const newState = resultFilterReducer(initialState, action);

      expect(newState.filterCategories).toEqual([]);
    });

    it('should change result filter loading is true when loading result filters', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        isResultFiltersLoading: false,
      };
      const action = ResultFilterActions.loadResultFilters();
      const newState = resultFilterReducer(initialState, action);

      expect(newState.isResultFiltersLoading).toBeTruthy();
    });
  });

  describe('loadResultFiltersSuccess', () => {
    it('should load filter categories when loading result filters got success', () => {
      const expected = [{ filterTitle: 'Item Type', filterItems: ['cable'] }];
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        filterCategories: [],
      };
      const action = ResultFilterActions.loadResultFiltersSuccess({ filterCategories: expected });
      const newState = resultFilterReducer(initialState, action);

      expect(newState.filterCategories).toEqual(expected);
    });

    it('should change result filter loading is false when loading result filters got success', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        isResultFiltersLoading: true,
      };
      const action = ResultFilterActions.loadResultFiltersSuccess({
        filterCategories: [{ filterTitle: 'Item Type', filterItems: ['cable'] }],
      });
      const newState = resultFilterReducer(initialState, action);

      expect(newState.isResultFiltersLoading).toBeFalsy();
    });
  });

  describe('loadResultFiltersFailure', () => {
    it('should clear filter categoreis when loading result filters got failed', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        filterCategories: [{ filterTitle: 'Item Type', filterItems: ['cable'] }],
      };
      const action = ResultFilterActions.loadResultFiltersFailure();
      const newState = resultFilterReducer(initialState, action);

      expect(newState.filterCategories).toEqual([]);
    });

    it('should change result filter loading is false when loading result filters got failed', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        isResultFiltersLoading: true,
      };
      const action = ResultFilterActions.loadResultFiltersFailure();
      const newState = resultFilterReducer(initialState, action);

      expect(newState.isResultFiltersLoading).toBeFalsy();
    });
  });

  describe('clearResultFilters', () => {
    it('should assign initial value when clear result filters is triggered', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        filterCategories: [{ filterTitle: 'Item Type', filterItems: ['cable'] }],
        isResultFiltersLoading: true,
        isPanelOpen: true,
      };
      const action = ResultFilterActions.clearResultFilters();
      const newState = resultFilterReducer(initialState, action);

      expect(newState).toEqual(initialResultFilterState);
    });
  });

  describe('SearchActions', () => {
    describe('searchTermUpdated', () => {
      it('should clear filter categoreis when search term updated', () => {
        const initialState: ResultFilterState = {
          ...initialResultFilterState,
          filterCategories: [{ filterTitle: 'Item Type', filterItems: ['cable'] }],
        };
        const action = SearchActions.searchTermUpdated({ searchTerm: 'steel' });
        const newState = resultFilterReducer(initialState, action);
  
        expect(newState.filterCategories).toEqual([]);
      });

      it('should change result filter loading is false when search term updated', () => {
        const initialState: ResultFilterState = {
          ...initialResultFilterState,
          isResultFiltersLoading: false,
        };
        const action = SearchActions.searchTermUpdated({ searchTerm: 'steel' });
        const newState = resultFilterReducer(initialState, action);

        expect(newState.isResultFiltersLoading).toBeTruthy();
      });
    });

    describe('clearState', () => {
      it('should assign initial value if search action clear state is triggered', () => {
        const initialState: ResultFilterState = {
          ...initialResultFilterState,
          filterCategories: [{ filterTitle: 'Item Type', filterItems: ['cable'] }],
          isResultFiltersLoading: true,
          isPanelOpen: true,
        };
        const action = SearchActions.clearState();
        const newState = resultFilterReducer(initialState, action);

        expect(newState).toEqual(initialResultFilterState);
      });
    });

    describe('cancelSearch', () => {
      it('should assign initial value when canceling search', () => {
        const initialState: ResultFilterState = {
          ...initialResultFilterState,
          filterCategories: [{ filterTitle: 'Item Type', filterItems: ['cable'] }],
          isResultFiltersLoading: true,
          isPanelOpen: true,
        };
        const action = SearchActions.cancelSearch();
        const newState = resultFilterReducer(initialState, action);

        expect(newState).toEqual(initialResultFilterState);
      });
    });
  });

  describe('SearchProviderActions', () => {
    describe('searchProviderSelected', () => {
      it('should assign initial value if search provider is changed', () => {
        const initialState: ResultFilterState = {
          ...initialResultFilterState,
          filterCategories: [{ filterTitle: 'Item Type', filterItems: ['cable'] }],
          isResultFiltersLoading: true,
          isPanelOpen: true,
        };
        const action = SearchProviderActions.searchProviderSelected({ providerId: 'provider-id-1' });
        const newState = resultFilterReducer(initialState, action);

        expect(newState).toEqual(initialResultFilterState);
      });
    });
  });
});
