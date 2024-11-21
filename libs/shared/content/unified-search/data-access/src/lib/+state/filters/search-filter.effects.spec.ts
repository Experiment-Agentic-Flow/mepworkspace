import { ReplaySubject, of, throwError, EMPTY, BehaviorSubject } from 'rxjs';
import { TestBed, tick, fakeAsync } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { SearchFilterEffects } from './search-filter.effects';
import { MockService } from 'ng-mocks';
import { SearchProviderFacade } from '../providers/search-provider.facade';
import { SearchFilterFacade } from './search-filter.facade';
import * as SearchProviderActions from '../providers/search-provider.actions';
import * as SearchActions from '../search/search.actions';
import * as SearchFilterActions from './search-filter.actions';
import { delay, map } from 'rxjs/operators';
import { ContentSearchProvider } from '../../models/content-search-provider';
import { createActionWithScope } from '../scope/scope.actions';
import { ScopeService } from '../scope/scope.service';

describe('Search Filter Effects', () => {
  let actions$: ReplaySubject<any>;
  const scopeKey = 'scope-key';

  beforeEach(() => {
    jest.clearAllMocks();
    actions$ = new ReplaySubject(1);
    const initialState = {
      contentSearch: {},
    };
    const searchProviderFacade = MockService(SearchProviderFacade);
    const searchFilterFacade = MockService(SearchFilterFacade);
    const scopeService = MockService(ScopeService, {
      registeredScope$: of(scopeKey),
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacade },
        { provide: SearchFilterFacade, useFactory: () => searchFilterFacade },
        { provide: ScopeService, useFactory: () => scopeService },
        SearchFilterEffects,
        provideMockActions(() =>
          actions$.asObservable().pipe(map((action) => createActionWithScope(scopeKey, action)))
        ),
        provideMockStore({ initialState }),
      ],
    });
  });

  const getDependencies = () => {
    return {
      providerFacade: TestBed.inject(SearchProviderFacade),
      filterFacade: TestBed.inject(SearchFilterFacade),
      scopeService: TestBed.inject(ScopeService),
    };
  };

  const getMockProvider = () => {
    const mockProvider = {
      key: 'mock-provider',
      searchAdapter: {
        filterCategoriesSupported: true,
        loadFilterCategories: jest.fn().mockName('loadFilterCategories'),
        loadFilterSubCategories: jest.fn().mockName('loadFilterSubCategories'),
        categorySearchLevel: 'leaf',
      },
    };

    return { ...mockProvider };
  };

  describe('autoSelectSingleSubCategory$', () => {
    it('should dispatch a scoped action to select the sub category that was loaded for the currently selected filter', () => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]));
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of(<any>[
        { id: 'filter-id', hasChildren: true, children: [{ id: 'sub-category-id' }] },
      ]);

      const subject = TestBed.inject(SearchFilterEffects);
      const emits = [];
      subject.autoSelectSingleSubCategory$.subscribe((action) => emits.push(action));
      actions$.next(SearchFilterActions.loadFilterSubCategoriesSuccess(<any>{}));

      expect(emits[0]).toEqual({
        scopeKey,
        ...SearchFilterActions.filterCategoriesAutoSelected({ selectedFilterIds: ['filter-id', 'sub-category-id'] }),
      });
    });

    it('should Not dispatch a scoped action to select the single sub category if search category level is all', () => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]));
      mockProvider.searchAdapter.categorySearchLevel = 'all';
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of(<any>[
        { id: 'filter-id', hasChildren: true, children: [{ id: 'sub-category-id' }] },
      ]);

      const subject = TestBed.inject(SearchFilterEffects);
      const emits = [];
      subject.autoSelectSingleSubCategory$.subscribe((action) => emits.push(action));
      actions$.next(SearchFilterActions.loadFilterSubCategoriesSuccess(<any>{}));

      expect(emits).toEqual([]);
    });

    it('should NOT dispatch an action to select any sub categories when multiple categories were loaded for the currently selected filter', () => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]));
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of(<any>[
        { id: 'filter-id', hasChildren: true, children: [{ id: 'sub-category-id-1' }, { id: 'sub-category-id-2' }] },
      ]);

      const subject = TestBed.inject(SearchFilterEffects);
      const emits = [];
      subject.autoSelectSingleSubCategory$.subscribe((action) => emits.push(action));
      actions$.next(SearchFilterActions.loadFilterSubCategoriesSuccess(<any>{}));

      expect(emits).toEqual([]);
    });
  });

  describe('beginFilterSearch$', () => {
    [
      SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: ['filter-id'] }),
      SearchFilterActions.filterCategoriesAutoSelected({ selectedFilterIds: ['filter-id'] }),
    ].forEach((selectAction) => {
      it('should dispatch a scoped action to start a filter search when a category is selected that has no additional sub categories', () => {
        const { providerFacade, filterFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]));
        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of(<any>[{ id: 'filter-id', hasChildren: false }]);

        const subject = TestBed.inject(SearchFilterEffects);
        const emits = [];
        subject.beginFilterSearch$.subscribe((action) => emits.push(action));
        actions$.next(selectAction);

        expect(emits[0]).toEqual({ scopeKey, ...SearchFilterActions.filterSearch() });
      });

      it('should NOT dispatch an action to start a filter search when a category is selected that has additional sub categories', () => {
        const { providerFacade, filterFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]));
        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of(<any>[{ id: 'filter-id', hasChildren: true }]);

        const subject = TestBed.inject(SearchFilterEffects);
        const emits = [];
        subject.beginFilterSearch$.subscribe((action) => emits.push(action));
        actions$.next(selectAction);

        expect(emits).toEqual([]);
      });
    });

    it('should dispatch an action to start a filter search when every category is selected', () => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]));
      mockProvider.searchAdapter.categorySearchLevel = 'all';
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of(<any>[{ id: 'filter-id', hasChildren: true }]);

      const subject = TestBed.inject(SearchFilterEffects);
      const emits = [];
      subject.beginFilterSearch$.subscribe((action) => emits.push(action));
      actions$.next(SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: ['filter-id'] }));

      expect(emits[0]).toEqual({ scopeKey, ...SearchFilterActions.filterSearch() });
    });
  });

  describe('loadFilterCategories$', () => {
    it('should load filter categories when a provider is selected that supports filter categories', () => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.loadFilterCategories.mockReturnValue(EMPTY);
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.filterCategories$ = of([]);

      const subject = TestBed.inject(SearchFilterEffects);
      subject.loadFilterCategories$.subscribe();
      actions$.next(SearchProviderActions.searchProviderSelected(<any>{}));

      expect(mockProvider.searchAdapter.loadFilterCategories).toHaveBeenCalled();
    });

    it('should NOT load filter categories when a provider is selected that does not support filter categories', () => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.filterCategoriesSupported = false;
      mockProvider.searchAdapter.loadFilterCategories.mockReturnValue(EMPTY);
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.filterCategories$ = of([]);

      const subject = TestBed.inject(SearchFilterEffects);
      subject.loadFilterCategories$.subscribe();
      actions$.next(SearchProviderActions.searchProviderSelected(<any>{}));

      expect(mockProvider.searchAdapter.loadFilterCategories).not.toHaveBeenCalled();
    });

    it('should NOT re-load filter categories when the categories have already been loaded', () => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.loadFilterCategories.mockReturnValue(EMPTY);
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.filterCategories$ = of(<any>[{ id: 'filter-category-1' }]);

      const subject = TestBed.inject(SearchFilterEffects);
      subject.loadFilterCategories$.subscribe();
      actions$.next(SearchProviderActions.searchProviderSelected(<any>{}));

      expect(mockProvider.searchAdapter.loadFilterCategories).not.toHaveBeenCalled();
    });

    it('should dispatch a scoped filter loading action', () => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.loadFilterCategories.mockReturnValue(EMPTY);
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.filterCategories$ = of([]);

      const subject = TestBed.inject(SearchFilterEffects);
      const emits = [];
      subject.loadFilterCategories$.subscribe((action) => emits.push(action));
      actions$.next(SearchProviderActions.searchProviderSelected(<any>{}));

      expect(emits[0]).toEqual({ scopeKey, ...SearchFilterActions.loadingFilterCategories({ loading: true }) });
    });

    it('should dispatch a scoped success action with the loaded filter categories', () => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.loadFilterCategories.mockReturnValue(of([]));
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.filterCategories$ = of([]);

      const subject = TestBed.inject(SearchFilterEffects);
      const emits = [];
      subject.loadFilterCategories$.subscribe((action) => emits.push(action));
      actions$.next(SearchProviderActions.searchProviderSelected(<any>{}));

      expect(emits[1]).toEqual({ scopeKey, ...SearchFilterActions.loadFilterCategoriesSuccess({ filters: [] }) });
    });

    it('should dispatch a scoped failure action when the filter categories failed to load', () => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.loadFilterCategories.mockReturnValue(throwError('error'));
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.filterCategories$ = of([]);

      const subject = TestBed.inject(SearchFilterEffects);
      const emits = [];
      subject.loadFilterCategories$.subscribe((action) => emits.push(action));
      actions$.next(SearchProviderActions.searchProviderSelected(<any>{}));

      expect(emits[1]).toEqual({ scopeKey, ...SearchFilterActions.loadFilterCategoriesFailed() });
    });

    it('should dispatch an action to cancel loading of filters when the search provider is changed to one that does not support filter categories', fakeAsync(() => {
      const { providerFacade, filterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.loadFilterCategories.mockReturnValue(of([]).pipe(delay(100)));
      const providerSubject = new BehaviorSubject<ContentSearchProvider>(<any>mockProvider);
      providerFacade.selectedSearchProvider$ = providerSubject.asObservable();
      filterFacade.filterCategories$ = of([]);

      const subject = TestBed.inject(SearchFilterEffects);
      const emits = [];
      subject.loadFilterCategories$.subscribe((action) => emits.push(action));
      actions$.next(SearchProviderActions.searchProviderSelected({ providerId: 'mock-provider-a' }));
      tick(50);
      const unsupportedProvider = getMockProvider();
      unsupportedProvider.searchAdapter.filterCategoriesSupported = false;
      providerSubject.next(<any>unsupportedProvider);
      actions$.next(SearchProviderActions.searchProviderSelected({ providerId: 'mock-provider-b' }));
      tick(51);

      expect(emits[1]).toEqual({ scopeKey, ...SearchFilterActions.categorySearchCancelled() });
    }));
  });

  describe('loadFilterSubCategories$', () => {
    [
      SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: ['filter-id'] }),
      SearchFilterActions.filterCategoriesAutoSelected({ selectedFilterIds: ['filter-id'] }),
    ].forEach((selectAction) => {
      it('should load filter sub categories when the filter is selected', () => {
        const { providerFacade, filterFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]));
        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of(<any>[
          { id: 'filter-id', areChildrenLoaded: false, hasChildren: true },
        ]);

        const subject = TestBed.inject(SearchFilterEffects);
        subject.loadFilterSubcategories$.subscribe();
        actions$.next(selectAction);

        expect(mockProvider.searchAdapter.loadFilterSubCategories).toHaveBeenCalled();
      });

      it('should NOT re-load a filters sub categories when the filter is selected and the sub categories are already loaded', () => {
        const { providerFacade, filterFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]));
        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of(<any>[{ id: 'filter-id', areChildrenLoaded: true }]);

        const subject = TestBed.inject(SearchFilterEffects);
        subject.loadFilterSubcategories$.subscribe();
        actions$.next(selectAction);

        expect(mockProvider.searchAdapter.loadFilterSubCategories).not.toHaveBeenCalled();
      });

      it('should dispatch a scoped filter loading action', () => {
        const { providerFacade, filterFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]));
        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of(<any>[
          { id: 'filter-id', areChildrenLoaded: false, hasChildren: true },
        ]);

        const subject = TestBed.inject(SearchFilterEffects);
        const emits = [];
        subject.loadFilterSubcategories$.subscribe((action) => emits.push(action));
        actions$.next(selectAction);

        expect(emits[0]).toEqual({ scopeKey, ...SearchFilterActions.loadingFilterCategories({ loading: true }) });
      });

      it('should dispatch a scoped success action for the loaded filter sub categories', () => {
        const { providerFacade, filterFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([{ id: 'sub-category' }]));
        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of(<any>[
          { id: 'filter-id', areChildrenLoaded: false, hasChildren: true },
        ]);

        const subject = TestBed.inject(SearchFilterEffects);
        const emits = [];
        subject.loadFilterSubcategories$.subscribe((action) => emits.push(action));
        actions$.next(selectAction);

        expect(emits[1]).toEqual({
          scopeKey,
          ...SearchFilterActions.loadFilterSubCategoriesSuccess({
            parentFilterId: 'filter-id',
            filters: <any>[{ id: 'sub-category' }],
          }),
        });
      });

      it('should dispatch a scoped failure action when the filter sub categories failed to load', () => {
        const { providerFacade, filterFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(throwError('error'));
        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of(<any>[
          { id: 'filter-id', areChildrenLoaded: false, hasChildren: true },
        ]);

        const subject = TestBed.inject(SearchFilterEffects);
        const emits = [];
        subject.loadFilterSubcategories$.subscribe((action) => emits.push(action));
        actions$.next(selectAction);

        expect(emits[1]).toEqual({ scopeKey, ...SearchFilterActions.loadFilterSubCategoriesFailed() });
      });

      it('should dispatch a scoped action to cancel the loading of sub category filters when the search provider is changed', fakeAsync(() => {
        const { providerFacade, filterFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]).pipe(delay(100)));
        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of(<any>[
          { id: 'filter-id', areChildrenLoaded: false, hasChildren: true },
        ]);

        const subject = TestBed.inject(SearchFilterEffects);
        const emits = [];
        subject.loadFilterSubcategories$.subscribe((action) => emits.push(action));
        actions$.next(selectAction);
        tick(50);
        actions$.next(SearchProviderActions.searchProviderSelected({ providerId: 'mock-provider' }));
        tick(51);

        expect(emits[1]).toEqual({ scopeKey, ...SearchFilterActions.categorySearchCancelled() });
      }));

      it('should dispatch an action to cancel loading of sub category filters when the search term is updated', fakeAsync(() => {
        const { providerFacade, filterFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([]).pipe(delay(100)));
        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of(<any>[
          { id: 'filter-id', areChildrenLoaded: false, hasChildren: true },
        ]);

        const subject = TestBed.inject(SearchFilterEffects);
        const emits = [];
        subject.loadFilterSubcategories$.subscribe((action) => emits.push(action));
        actions$.next(selectAction);
        tick(50);
        actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));
        tick(51);

        expect(emits[1]).toEqual({ scopeKey, ...SearchFilterActions.categorySearchCancelled() });
      }));

      it('should not emit anything if hasChildren of the filter is false', () => {
        const { providerFacade, filterFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.loadFilterSubCategories.mockReturnValue(of([{ id: 'sub-category' }]));
        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of(<any>[
          { id: 'filter-id', areChildrenLoaded: false, hasChildren: false },
        ]);

        const subject = TestBed.inject(SearchFilterEffects);
        const emits = [];
        subject.loadFilterSubcategories$.subscribe((action) => emits.push(action));
        actions$.next(selectAction);

        expect(emits.length).toEqual(0);
      });
    });
  });
});
