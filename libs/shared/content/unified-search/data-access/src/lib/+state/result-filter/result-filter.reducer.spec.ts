import { initialResultFilterState, resultFilterReducer, ResultFilterState } from './result-filter.reducer';
import * as ResultFilterActions from './result-filter.actions';
import * as SearchActions from '../search/search.actions';
import * as SearchFilterActions from '../filters/search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';

describe('Result Filter Reducer', () => {
  it('should return initial state', () => {
    const action = {} as any;
    const newState = resultFilterReducer(undefined, action);

    expect(newState).toEqual(initialResultFilterState);
  });

  describe('applyResultFilters', () => {
    it('should apply result filters', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        selectedFilterCategories: [],
      };
      const action = ResultFilterActions.resultFiltersApplied({
        filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
      });
      const newState = resultFilterReducer(initialState, action);

      expect(newState.selectedFilterCategories).toEqual([
        { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] },
      ]);
    });

    it('should panel be open after applying result filters', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        isPanelOpen: true,
      };
      const action = ResultFilterActions.resultFiltersApplied({
        filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
      });
      const newState = resultFilterReducer(initialState, action);

      expect(newState.isPanelOpen).toBeTruthy();
    });
  });

  describe('openResultFilterPanel', () => {
    it('should open the result filter panel', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        isPanelOpen: false,
      };
      const action = ResultFilterActions.openResultFilterPanel();
      const newState = resultFilterReducer(initialState, action);

      expect(newState.isPanelOpen).toBeTruthy();
    });
  });

  describe('clearFiltersApplied', () => {
    it('should clear all the filters applied', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        selectedFilterCategories: [
          { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['Burndy', 'ERICO'] },
          { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['Miscellaneous Hangers', 'Tape'] },
        ],
      };
      const action = ResultFilterActions.clearFiltersApplied();
      const newState = resultFilterReducer(initialState, action);

      expect(newState.selectedFilterCategories).toBeTruthy();
    });
  });

  describe('clearSelectedFilter', () => {
    it('should clear the selected filter when there are multiple filters applied', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        selectedFilterCategories: [
          { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['Burndy', 'ERICO'] },
          { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['Miscellaneous Hangers', 'Tape'] },
        ],
      };
      const action = ResultFilterActions.clearSelectedFilter({ selectedFilter: 'Burndy' });
      const newState = resultFilterReducer(initialState, action);

      expect(newState.selectedFilterCategories).toEqual([
        { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['ERICO'] },
        { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['Miscellaneous Hangers', 'Tape'] },
      ]);
    });

    it('should clear the selected filter when there is a single filter applied', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        selectedFilterCategories: [
          { filterKey: 'manufacturerName', filterTitle: 'Manufacturer', filterItems: ['Burndy'] },
        ],
      };
      const action = ResultFilterActions.clearSelectedFilter({ selectedFilter: 'Burndy' });
      const newState = resultFilterReducer(initialState, action);

      expect(newState.selectedFilterCategories).toBeTruthy();
    });
  });

  describe('closeResultFilterPanel', () => {
    it('should close the result filter panel', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        isPanelOpen: true,
      };
      const action = ResultFilterActions.closeResultFilterPanel();
      const newState = resultFilterReducer(initialState, action);

      expect(newState.isPanelOpen).toBeFalsy();
    });

    it('should stop busy spinner when closing the result filter panel', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        isResultFiltersLoading: true,
      };
      const action = ResultFilterActions.closeResultFilterPanel();
      const newState = resultFilterReducer(initialState, action);

      expect(newState.isResultFiltersLoading).toBeFalsy();
    });

    it('should clear result filter categories when closing the result filter panel', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
      };
      const action = ResultFilterActions.closeResultFilterPanel();
      const newState = resultFilterReducer(initialState, action);

      expect(newState.filterCategories).toEqual([]);
    });
  });

  describe('loadResultFilters', () => {
    it('should clear filter categories when loading result filters', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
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
      const expected = [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }];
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
        filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
      });
      const newState = resultFilterReducer(initialState, action);

      expect(newState.isResultFiltersLoading).toBeFalsy();
    });
  });

  describe('loadResultFiltersFailure', () => {
    it('should clear filter categories when loading result filters got failed', () => {
      const initialState: ResultFilterState = {
        ...initialResultFilterState,
        filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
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

  describe('SearchActions', () => {
    describe('searchTermUpdated', () => {
      it('should clear filter categories when search term updated', () => {
        const initialState: ResultFilterState = {
          ...initialResultFilterState,
          filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
        };
        const action = SearchActions.searchTermUpdated({ searchTerm: 'steel' });
        const newState = resultFilterReducer(initialState, action);

        expect(newState.filterCategories).toEqual([]);
      });

      it('should clear selected filter categories when search term updated', () => {
        const initialState: ResultFilterState = {
          ...initialResultFilterState,
          selectedFilterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
        };
        const action = SearchActions.searchTermUpdated({ searchTerm: 'steel' });
        const newState = resultFilterReducer(initialState, action);

        expect(newState.selectedFilterCategories).toEqual([]);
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

      describe('clearSearchTerm', () => {
        it('should assign initial value if search term is cleared', () => {
          const initialState: ResultFilterState = {
            ...initialResultFilterState,
            filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
            isResultFiltersLoading: true,
            isPanelOpen: true,
            selectedFilterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
          };
          const action = SearchActions.searchTermUpdated({ searchTerm: '' });
          const newState = resultFilterReducer(initialState, action);

          expect(newState).toEqual(initialResultFilterState);
        });
      });
    });

    describe('clearState', () => {
      it('should assign initial value if search action clear state is triggered', () => {
        const initialState: ResultFilterState = {
          ...initialResultFilterState,
          filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
          isResultFiltersLoading: true,
          isPanelOpen: true,
          selectedFilterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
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
          filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
          isResultFiltersLoading: true,
          isPanelOpen: true,
          selectedFilterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
        };
        const action = SearchActions.searchCancelled();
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
          filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
          isResultFiltersLoading: true,
          isPanelOpen: true,
          selectedFilterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
        };
        const action = SearchProviderActions.searchProviderSelected({ providerId: 'provider-id-1' });
        const newState = resultFilterReducer(initialState, action);

        expect(newState).toEqual(initialResultFilterState);
      });
    });
  });

  describe('SearchFilterActions', () => {
    describe('filterCategoriesSelected', () => {
      it('should assign initial value if a category search has been started', () => {
        const initialState: ResultFilterState = {
          ...initialResultFilterState,
          filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
          isResultFiltersLoading: true,
          isPanelOpen: true,
          selectedFilterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
        };
        const action = SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: ['1'] });
        const newState = resultFilterReducer(initialState, action);

        expect(newState).toEqual(initialResultFilterState);
      });
    });
  });
});
