import { SearchFilterState, searchFilterReducer, initialFilterState } from './search-filter.reducer';
import * as SearchFilterActions from './search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';
import * as SearchActions from '../search/search.actions';

describe('Search Filter Reducer', () => {
  it('should return initial state', () => {
    const action = {} as any;
    const newState = searchFilterReducer(undefined, action);

    expect(newState).toBe(initialFilterState);
  });

  describe('loadingFilterCategories', () => {
    it('should set isLoadingFilters to the specified value', () => {
      const initialState: SearchFilterState = {
        ...initialFilterState,
        filterCategories: [],
        isLoadingFilters: false,
      };
      const action = SearchFilterActions.loadingFilterCategories({ loading: true });
      const newState: SearchFilterState = searchFilterReducer(initialState, action);

      expect(newState.isLoadingFilters).toEqual(true);
    });
  });

  describe('loadFilterCategoriesSuccess', () => {
    it('should create a new list of filter categories that contains the loaded categories', () => {
      const initialState: SearchFilterState = { ...initialFilterState };
      const action = SearchFilterActions.loadFilterCategoriesSuccess({
        filters: <any>[{ filterHeading: 'filter-heading', hasChildren: true }],
      });
      const newState: SearchFilterState = searchFilterReducer(initialState, action);

      expect(newState.filterCategories).not.toBe(initialState.filterCategories);
      expect(newState.filterCategories).toEqual(<any>[{ filterHeading: 'filter-heading', hasChildren: true }]);
    });

    it('should update the filter loading flag as not loading', () => {
      const initialState: SearchFilterState = <any>{ isLoadingFilters: true };
      const action = SearchFilterActions.loadFilterCategoriesSuccess({ filters: [] });
      const newState: SearchFilterState = searchFilterReducer(initialState, action);

      expect(newState.isLoadingFilters).toEqual(false);
    });

    it('should updated the selected filters with any loaded filters categories that are flagged as expanded', () => {
      const initialState: SearchFilterState = { ...initialFilterState };
      const action = SearchFilterActions.loadFilterCategoriesSuccess({
        filters: <any>[
          { id: 'expanded-filter', expanded: true },
          { id: 'non-expanded-filter', expanded: false },
        ],
      });
      const newState: SearchFilterState = searchFilterReducer(initialState, action);

      expect(newState.selectedFilterKeys).toEqual(['expanded-filter']);
    });
  });

  describe('loadFilterCategoriesFailed', () => {
    it('should update the filter loading flag as not loading', () => {
      const initialState: SearchFilterState = {
        ...initialFilterState,
        isLoadingFilters: true,
      };
      const action = SearchFilterActions.loadFilterCategoriesFailed();
      const newState: SearchFilterState = searchFilterReducer(initialState, action);

      expect(newState.isLoadingFilters).toEqual(false);
    });
  });

  describe('filterCategoriesAutoSelected', () => {
    it('should update the selected filter keys', () => {
      const initialState: SearchFilterState = {
        ...initialFilterState,
        selectedFilterKeys: [],
        filterCategories: [],
      };
      const action = SearchFilterActions.filterCategoriesAutoSelected({
        selectedFilterIds: ['filter-a', 'filter-b'],
      });
      const newState: SearchFilterState = searchFilterReducer(initialState, action);

      expect(newState.selectedFilterKeys).toEqual(<any>['filter-a', 'filter-b']);
    });
  });

  describe('loadFilterSubCategoriesSuccess', () => {
    it('should make a copy of the existing parent filter and add the loaded sub categories as children', () => {
      const childFilterForUpdate = <any>{ id: 'sub-category-filter-1', children: [] };
      const initialState: SearchFilterState = {
        ...initialFilterState,
        filterCategories: <any>[
          { id: 'filter-a' },
          {
            id: 'filter-b',
            children: [childFilterForUpdate],
          },
          { id: 'filter-c' },
        ],
        selectedFilterKeys: ['filter-b', 'sub-category-filter-1'],
      };
      const action = SearchFilterActions.loadFilterSubCategoriesSuccess(<any>{
        filters: [{ filerHeading: 'sub-category-filter-heading' }],
        parentFilterId: 'sub-category-filter-1',
      });
      const newState: SearchFilterState = searchFilterReducer(initialState, action);

      expect(newState.filterCategories[1].children[0].children).toEqual(<any>[
        { filerHeading: 'sub-category-filter-heading' },
      ]);
    });

    it('should update the filter loading flag as not loading', () => {
      const initialState: SearchFilterState = {
        ...initialFilterState,
        filterCategories: <any>[{ id: 'filter-a' }],
        selectedFilterKeys: ['filter-a'],
        isLoadingFilters: true,
      };
      const action = SearchFilterActions.loadFilterSubCategoriesSuccess({ filters: [], parentFilterId: 'filter-a' });
      const newState: SearchFilterState = searchFilterReducer(initialState, action);

      expect(newState.isLoadingFilters).toEqual(false);
    });
  });

  describe('loadFilterSubCategoriesFailed', () => {
    it('should replace the filter categories list', () => {
      const initialState: SearchFilterState = {
        ...initialFilterState,
        filterCategories: [],
      };
      const action = SearchFilterActions.loadFilterSubCategoriesFailed();
      const newState: SearchFilterState = searchFilterReducer(initialState, action);

      expect(newState.filterCategories).not.toBe(initialState.filterCategories);
    });

    it('should update the filter loading flag as not loading', () => {
      const initialState: SearchFilterState = <any>{ filterCategories: [], isLoadingFilters: true };
      const action = SearchFilterActions.loadFilterSubCategoriesFailed();
      const newState: SearchFilterState = searchFilterReducer(initialState, action);

      expect(newState.isLoadingFilters).toEqual(false);
    });
  });

  describe('non filter actions', () => {
    [SearchActions.clearState(), SearchProviderActions.searchProviderSelected({ providerId: 'provider-id' })].forEach(
      (action) => {
        describe(`${action.type}`, () => {
          it('should re-initialize the filter state', () => {
            const initialState: SearchFilterState = {
              isLoadingFilters: true,
              filterCategories: [<any>{}],
              selectedFilterKeys: [''],
            };
            const newState = searchFilterReducer(initialState, action);

            expect(newState).toEqual(initialFilterState);
          });
        });
      }
    );

    describe('categorySearchCancelled / searchTermUpdated', () => {
      [
        SearchFilterActions.categorySearchCancelled(),
        SearchActions.searchTermUpdated({ searchTerm: 'search-term' }),
      ].forEach((action) => {
        it('should update the searching flag as NOT in progress', () => {
          const initialState: SearchFilterState = {
            ...initialFilterState,
            isLoadingFilters: true,
          };
          const newState = searchFilterReducer(initialState, action);
          expect(newState.isLoadingFilters).toBeFalsy();
        });

        it('should reset the selected filter keys', () => {
          const initialState: SearchFilterState = {
            ...initialFilterState,
            selectedFilterKeys: ['filter-key'],
          };
          const newState = searchFilterReducer(initialState, action);

          expect(newState.selectedFilterKeys).toEqual([]);
        });
      });
    });
  });
});
