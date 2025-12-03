import { ReplaySubject, of, throwError, EMPTY, BehaviorSubject } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { SearchEffects } from './search.effects';
import { TestBed, tick, fakeAsync } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { SearchProviderFacade } from '../providers/search-provider.facade';
import { SearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { SearchFilterFacade } from '../filters/search-filter.facade';
import * as SearchFilterActions from '../filters/search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';
import { MockService } from 'ng-mocks';
import { ScopeService } from '../scope/scope.service';
import { createActionWithScope } from '../scope/scope.actions';
import * as ResultFilterActions from '../result-filter/result-filter.actions';
import { ResultFilterFacade } from '../result-filter/result-filter.facade';

describe('Search Effects:', () => {
  let actions$: ReplaySubject<any>;
  const scopeKey = 'scope-key';

  beforeEach(() => {
    jest.clearAllMocks();
    actions$ = new ReplaySubject(1);
    const searchFacade = MockService(SearchFacade);
    const searchProviderFacade = MockService(SearchProviderFacade);
    const searchFilterFacade = MockService(SearchFilterFacade);
    const scopeService = MockService(ScopeService, {
      registeredScope$: of(scopeKey),
    });
    const resultFilterFacade = MockService(ResultFilterFacade, {
      selectedFilterCategories$: of([]),
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacade },
        { provide: SearchFilterFacade, useFactory: () => searchFilterFacade },
        { provide: SearchFacade, useFactory: () => searchFacade },
        { provide: ScopeService, useFactory: () => scopeService },
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacade },
        SearchEffects,
        provideMockActions(() =>
          actions$.asObservable().pipe(map((action) => createActionWithScope(scopeKey, action)))
        ),
      ],
    });
  });

  const getDependencies = () => {
    return {
      providerFacade: TestBed.inject(SearchProviderFacade),
      filterFacade: TestBed.inject(SearchFilterFacade),
      searchFacade: TestBed.inject(SearchFacade),
      scopeService: TestBed.inject(ScopeService),
      resultFilterFacade: TestBed.inject(ResultFilterFacade),
    };
  };

  describe('Non-Paged Search:', () => {
    const getMockProvider = () => {
      const mockProvider = {
        searchAdapter: {
          paginationMode: 'client',
          runSearchQuery: jest.fn().mockName('runSearchQuery'),
          categorySearchLevel: 'leaf',
        },
      };

      return { ...mockProvider };
    };

    it('should NOT perform a search when the selected provider is configured for server paging', () => {
      const { providerFacade, filterFacade, searchFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.paginationMode = 'server';
      mockProvider.searchAdapter.runSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      searchFacade.searchTerm$ = of('search-term');

      const subject = TestBed.inject(SearchEffects);
      const emits = [];
      subject.search$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      // Act
      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));

      // Assert
      expect(emits).toEqual([]);
    });

    it('should perform a search when the search term is updated', () => {
      const { providerFacade, filterFacade, searchFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.runSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      searchFacade.searchTerm$ = of('search-term');

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      subject.search$.subscribe();

      // Act
      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));

      expect(mockProvider.searchAdapter.runSearchQuery).toHaveBeenCalledWith(
        expect.objectContaining({ searchTerm: 'search-term' })
      );
    });

    it('should perform a search when a filter search action is dispatched', () => {
      const { providerFacade, filterFacade, searchFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.runSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of(<any>[]);
      searchFacade.searchTerm$ = of('search-term');

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      subject.search$.subscribe();

      // Act
      actions$.next(SearchFilterActions.filterSearch());

      expect(mockProvider.searchAdapter.runSearchQuery).toHaveBeenCalled();
    });

    it('should perform searches using the currently selected filters', () => {
      const { providerFacade, filterFacade, searchFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.runSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of(<any>[{ id: 'filter-id' }]);
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.pageNumber$ = of(1);
      searchFacade.pageSize$ = of(25);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      subject.search$.subscribe();

      // Act
      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));

      expect(mockProvider.searchAdapter.runSearchQuery).toHaveBeenCalledWith(
        expect.objectContaining({ filters: [{ id: 'filter-id' }] })
      );
    });

    it('should dispatch a scoped success action with the loaded search results', () => {
      const { providerFacade, filterFacade, searchFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.runSearchQuery.mockImplementation(() => {
        return of({ data: [{ id: 'search-result-1' }, { id: 'search-result-2' }] });
      });

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.pageNumber$ = of(0);
      searchFacade.pageSize$ = of(0);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      const emits = [];
      subject.search$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      // Act
      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));

      // Assert
      expect(emits[0]).toEqual({
        scopeKey,
        ...SearchActions.loadSearchResultsSuccess({
          results: [{ id: 'search-result-1' }, { id: 'search-result-2' }],
        }),
      });
    });

    it('should dispatch a scoped failure action when search results failed to load', () => {
      const { providerFacade, filterFacade, searchFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.runSearchQuery.mockImplementation(() => {
        return throwError('error');
      });

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      searchFacade.searchTerm$ = of('search-term');

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      const emits = [];
      subject.search$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      // Act
      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));

      // Assert
      expect(emits[0]).toEqual({ scopeKey, ...SearchActions.loadSearchResultsFailed() });
    });

    it('should perform searches when result filters are applied', () => {
      const { providerFacade, filterFacade, searchFacade, resultFilterFacade } = getDependencies();
      const mockProvider = getMockProvider();
      mockProvider.searchAdapter.runSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      resultFilterFacade.selectedFilterCategories$ = of([
        { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] },
      ]);
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.pageNumber$ = of(1);
      searchFacade.pageSize$ = of(25);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      subject.search$.subscribe();

      // Act
      actions$.next(
        ResultFilterActions.resultFiltersApplied({
          filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
        })
      );

      expect(mockProvider.searchAdapter.runSearchQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          resultFilters: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
        })
      );
    });

    describe('Running Search:', () => {
      [
        SearchProviderActions.searchProviderSelected(<any>{}),
        SearchActions.clearState(),
        SearchActions.searchTermUpdated({ searchTerm: '' }),
        SearchFilterActions.filterCategoriesSelected(<any>{}),
      ].forEach((cancelAction) => {
        it(`should cancel the current scoped search when the cancellable action: ${cancelAction.type} is dispatched`, fakeAsync(() => {
          const { providerFacade, filterFacade, searchFacade } = getDependencies();
          const mockProvider = getMockProvider();
          mockProvider.searchAdapter.runSearchQuery.mockImplementation(() => {
            return of({}).pipe(delay(100));
          });

          providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
          filterFacade.selectedFilterCategories$ = of([]);
          searchFacade.searchTerm$ = of('');

          const subject = <SearchEffects>TestBed.inject(SearchEffects);
          const emits = [];
          subject.search$.subscribe(
            (action) => emits.push(action),
            () => {}
          );

          // Act
          actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));
          tick(50);
          actions$.next(cancelAction);
          tick(51);

          // Assert
          expect(emits.length).toEqual(1);
          expect(emits[0]).toEqual({ scopeKey, ...SearchActions.searchCancelled() });
        }));
      });

      it(`should not cancel the current scoped search when filter categories selected with search category search level is all`, fakeAsync(() => {
        const { providerFacade, filterFacade, searchFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.categorySearchLevel = 'all';
        mockProvider.searchAdapter.runSearchQuery.mockImplementation(() => {
          return of({}).pipe(delay(100));
        });

        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of([]);
        searchFacade.searchTerm$ = of('');

        const subject = <SearchEffects>TestBed.inject(SearchEffects);
        const emits = [];
        subject.search$.subscribe(
          (action) => emits.push(action),
          () => {}
        );

        // Act
        actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));
        tick(50);
        actions$.next(SearchFilterActions.filterCategoriesSelected(<any>{}));
        tick(51);

        // Assert
        expect(emits.length).toEqual(1);
        expect(emits[0]).not.toEqual({ scopeKey, ...SearchActions.searchCancelled() });
      }));

      it(`should replace the previous running search when the search term is updated`, fakeAsync(() => {
        const { providerFacade, filterFacade, searchFacade } = getDependencies();
        const mockProvider = getMockProvider();
        mockProvider.searchAdapter.runSearchQuery.mockImplementation(({ searchTerm }) => {
          return searchTerm === 'search-term-a'
            ? of({}).pipe(delay(100))
            : of({ data: [{ id: 'search-result' }] }).pipe(delay(100));
        });

        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of([]);
        const searchTermSubject = new BehaviorSubject<string>('search-term-a');
        searchFacade.searchTerm$ = searchTermSubject.asObservable();

        const subject = <SearchEffects>TestBed.inject(SearchEffects);
        const emits = [];
        subject.search$.subscribe(
          (action) => emits.push(action),
          () => {}
        );

        // Act
        actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term-a' }));
        tick(50);
        searchTermSubject.next('search-term-b');
        actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term-b' }));
        tick(151);

        // Assert
        expect(emits.length).toEqual(1);
        expect(emits[0]).toEqual({
          scopeKey,
          ...SearchActions.loadSearchResultsSuccess({
            results: [{ id: 'search-result' }],
          }),
        });
      }));
    });
  });

  describe('Paged Search', () => {
    const getMockPagedProvider = () => {
      const mockProvider = {
        searchAdapter: {
          paginationMode: 'server',
          runPagedSearchQuery: jest.fn().mockName('runPagedSearchQuery'),
          categorySearchLevel: 'leaf',
        },
      };

      return { ...mockProvider };
    };

    it('should NOT perform any searches when the selected provider does not support server paging', () => {
      const { providerFacade, filterFacade, searchFacade, scopeService } = getDependencies();
      const mockProvider = getMockPagedProvider();
      mockProvider.searchAdapter.paginationMode = 'client';
      mockProvider.searchAdapter.runPagedSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.pageNumber$ = of(0);
      searchFacade.pageSize$ = of(0);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      const emits = [];
      subject.pagedSearch$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      // Act
      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));

      // Assert
      expect(emits).toEqual([]);
    });

    it('should perform a search using the updated search term, when the search term was updated', () => {
      const { providerFacade, filterFacade, searchFacade, scopeService } = getDependencies();
      const mockProvider = getMockPagedProvider();
      mockProvider.searchAdapter.runPagedSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.pageNumber$ = of(0);
      searchFacade.pageSize$ = of(0);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      subject.pagedSearch$.subscribe();

      // Act
      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));

      expect(mockProvider.searchAdapter.runPagedSearchQuery).toHaveBeenCalledWith(
        expect.objectContaining({ searchTerm: 'search-term' })
      );
    });

    it('should perform a search using the latest paging data, when the results page was changed', () => {
      const { providerFacade, filterFacade, searchFacade, scopeService } = getDependencies();
      const mockProvider = getMockPagedProvider();
      mockProvider.searchAdapter.runPagedSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      searchFacade.searchTerm$ = of('');
      searchFacade.pageNumber$ = of(2);
      searchFacade.pageSize$ = of(10);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      subject.pagedSearch$.subscribe();

      // Act
      actions$.next(SearchActions.searchResultsPageChanged({ pageNumber: 2, pageSize: 25 }));

      expect(mockProvider.searchAdapter.runPagedSearchQuery).toHaveBeenCalledWith(
        expect.objectContaining({ pageNumber: 2, pageSize: 10 })
      );
    });

    it('should perform a search when a filter search action is dispatched', () => {
      const { providerFacade, filterFacade, searchFacade } = getDependencies();
      const mockProvider = getMockPagedProvider();
      mockProvider.searchAdapter.runPagedSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of(<any>[]);
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.pageNumber$ = of(0);
      searchFacade.pageSize$ = of(0);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      subject.pagedSearch$.subscribe();

      // Act
      actions$.next(SearchFilterActions.filterSearch());

      expect(mockProvider.searchAdapter.runPagedSearchQuery).toHaveBeenCalled();
    });

    it('should perform searches using the currently selected filters', () => {
      const { providerFacade, filterFacade, searchFacade } = getDependencies();
      const mockProvider = getMockPagedProvider();
      mockProvider.searchAdapter.runPagedSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of(<any>[{ id: 'filter-id' }]);
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.pageNumber$ = of(1);
      searchFacade.pageSize$ = of(25);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      subject.pagedSearch$.subscribe();

      // Act
      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));

      expect(mockProvider.searchAdapter.runPagedSearchQuery).toHaveBeenCalledWith(
        expect.objectContaining({ filters: [{ id: 'filter-id' }] })
      );
    });

    it('should dispatch a scoped success action with the loaded search results', () => {
      const { providerFacade, filterFacade, searchFacade } = getDependencies();
      const mockProvider = getMockPagedProvider();
      mockProvider.searchAdapter.runPagedSearchQuery.mockImplementation(() => {
        return of({
          data: [{ id: 'search-result-1' }, { id: 'search-result-2' }],
          totalCount: 2,
        });
      });

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.pageNumber$ = of(0);
      searchFacade.pageSize$ = of(0);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      const emits = [];
      subject.pagedSearch$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      // Act
      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));

      // Assert
      expect(emits[0]).toEqual({
        scopeKey,
        ...SearchActions.loadPagedSearchResultsSuccess({
          pageNumber: 0,
          results: [{ id: 'search-result-1' }, { id: 'search-result-2' }],
          totalCount: 2,
        }),
      });
    });

    it('should dispatch a scoped failure action when search results failed to load', () => {
      const { providerFacade, filterFacade, searchFacade } = getDependencies();
      const mockProvider = getMockPagedProvider();
      mockProvider.searchAdapter.runPagedSearchQuery.mockImplementation(() => {
        return throwError('error');
      });

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.pageNumber$ = of(0);
      searchFacade.pageSize$ = of(0);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      const emits = [];
      subject.pagedSearch$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      // Act
      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));

      // Assert
      expect(emits[0]).toEqual({ scopeKey, ...SearchActions.loadPagedSearchResultsFailed() });
    });

    it('should perform searches when result filters are applied', () => {
      const { providerFacade, filterFacade, searchFacade, resultFilterFacade } = getDependencies();
      const mockProvider = getMockPagedProvider();
      mockProvider.searchAdapter.runPagedSearchQuery.mockReturnValue(EMPTY);

      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      filterFacade.selectedFilterCategories$ = of([]);
      resultFilterFacade.selectedFilterCategories$ = of([
        { filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] },
      ]);
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.pageNumber$ = of(1);
      searchFacade.pageSize$ = of(25);

      const subject = <SearchEffects>TestBed.inject(SearchEffects);
      subject.pagedSearch$.subscribe();

      // Act
      actions$.next(
        ResultFilterActions.resultFiltersApplied({
          filterCategories: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
        })
      );

      expect(mockProvider.searchAdapter.runPagedSearchQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          resultFilters: [{ filterKey: 'productClass', filterTitle: 'Item Type', filterItems: ['cable'] }],
        })
      );
    });

    describe('Running Paged Search', () => {
      [
        SearchProviderActions.searchProviderSelected(<any>{}),
        SearchActions.clearState(),
        SearchActions.searchTermUpdated({ searchTerm: '' }),
        SearchFilterActions.filterCategoriesSelected(<any>{}),
      ].forEach((cancelAction) => {
        it(`should cancel the current scoped search when the cancellable action: ${cancelAction.type} is dispatched`, fakeAsync(() => {
          const { providerFacade, filterFacade, searchFacade } = getDependencies();
          const mockProvider = getMockPagedProvider();
          mockProvider.searchAdapter.runPagedSearchQuery.mockImplementation(() => {
            return of({}).pipe(delay(100));
          });

          providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
          filterFacade.selectedFilterCategories$ = of([]);
          searchFacade.searchTerm$ = of('');
          searchFacade.pageNumber$ = of(0);
          searchFacade.pageSize$ = of(0);

          const subject = <SearchEffects>TestBed.inject(SearchEffects);
          const emits = [];
          subject.pagedSearch$.subscribe(
            (action) => emits.push(action),
            () => {}
          );

          // Act
          actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));
          tick(50);
          actions$.next(cancelAction);
          tick(51);

          // Assert
          expect(emits.length).toEqual(1);
          expect(emits[0]).toEqual({
            scopeKey,
            ...SearchActions.searchCancelled(),
          });
        }));
      });

      it(`should not cancel the current scoped search when filter categories selected with search category search level is all`, fakeAsync(() => {
        const { providerFacade, filterFacade, searchFacade } = getDependencies();
        const mockProvider = getMockPagedProvider();
        mockProvider.searchAdapter.categorySearchLevel = 'all';
        mockProvider.searchAdapter.runPagedSearchQuery.mockImplementation(() => {
          return of({}).pipe(delay(100));
        });

        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of([]);
        searchFacade.searchTerm$ = of('');
        searchFacade.pageNumber$ = of(0);
        searchFacade.pageSize$ = of(0);

        const subject = <SearchEffects>TestBed.inject(SearchEffects);
        const emits = [];
        subject.pagedSearch$.subscribe(
          (action) => emits.push(action),
          () => {}
        );

        // Act
        actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));
        tick(50);
        actions$.next(SearchFilterActions.filterCategoriesSelected(<any>{}));
        tick(51);

        // Assert
        expect(emits.length).toEqual(1);
        expect(emits[0]).not.toEqual({
          scopeKey,
          ...SearchActions.searchCancelled(),
        });
      }));

      it(`should replace the previous running search when the search term is updated`, fakeAsync(() => {
        const { providerFacade, filterFacade, searchFacade } = getDependencies();
        const mockProvider = getMockPagedProvider();
        mockProvider.searchAdapter.runPagedSearchQuery.mockImplementation(({ searchTerm }) => {
          return searchTerm === 'search-term-a'
            ? of({}).pipe(delay(100))
            : of({ data: [{ id: 'search-result' }], totalCount: 1 }).pipe(delay(100));
        });

        providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
        filterFacade.selectedFilterCategories$ = of([]);
        const searchTermSubject = new BehaviorSubject<string>('search-term-a');
        searchFacade.searchTerm$ = searchTermSubject.asObservable();
        searchFacade.pageNumber$ = of(0);
        searchFacade.pageSize$ = of(0);

        const subject = <SearchEffects>TestBed.inject(SearchEffects);
        const emits = [];
        subject.pagedSearch$.subscribe(
          (action) => emits.push(action),
          () => {}
        );

        // Act
        actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term' }));
        tick(50);
        searchTermSubject.next('search-term-b');
        actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'search-term-b' }));
        tick(151);

        // Assert
        expect(emits.length).toEqual(1);
        expect(emits[0]).toEqual({
          scopeKey,
          ...SearchActions.loadPagedSearchResultsSuccess({
            pageNumber: 0,
            results: [{ id: 'search-result' }],
            totalCount: 1,
          }),
        });
      }));
    });
  });

  describe('loadResultDetails', () => {
    it(`should dispatch loadResultDetailsSuccess using the details from the cache without calling loadResultDetails`, fakeAsync(() => {
      const { providerFacade, searchFacade } = getDependencies();
      const mockProvider = {
        searchAdapter: {
          loadResultDetails: jest.fn(),
        },
      };
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      searchFacade.resultDetails$ = of([{ id: 'id', items: [{ id: 'id', productName: 'name' }] }]);

      const effects = TestBed.inject(SearchEffects);
      const actions: any[] = [];
      effects.loadResultDetails$.subscribe({
        next: (action) => actions.push(action),
      });

      // Act
      actions$.next(SearchActions.loadResultDetails({ itemId: 'id' }));

      // Assert
      expect(actions).toHaveLength(1);
      expect(actions[0]).toEqual({
        scopeKey,
        ...SearchActions.loadResultDetailsSuccess({ itemId: 'id', result: [{ id: 'id', productName: 'name' }] }),
      });
      expect(mockProvider.searchAdapter.loadResultDetails).not.toHaveBeenCalled();
    }));

    it(`should dispatch loadResultDetailsSuccess after calling loadResultDetails`, fakeAsync(() => {
      const { providerFacade, searchFacade } = getDependencies();
      const mockProvider = {
        searchAdapter: {
          loadResultDetails: jest.fn().mockReturnValue(of([{ id: 'id', productName: 'name' }])),
        },
      };
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      searchFacade.resultDetails$ = of([]);

      const effects = TestBed.inject(SearchEffects);
      const actions: any[] = [];
      effects.loadResultDetails$.subscribe({
        next: (action) => actions.push(action),
      });

      // Act
      actions$.next(SearchActions.loadResultDetails({ itemId: 'id' }));

      // Assert
      expect(actions).toHaveLength(1);
      expect(actions[0]).toEqual({
        scopeKey,
        ...SearchActions.loadResultDetailsSuccess({ itemId: 'id', result: [{ id: 'id', productName: 'name' }] }),
      });
      expect(mockProvider.searchAdapter.loadResultDetails).toHaveBeenCalled();
    }));

     it(`should dispatch loadResultDetailsFailed if loadResultDetails throws an error`, fakeAsync(() => {
      const { providerFacade, searchFacade } = getDependencies();
      const mockProvider = {
        searchAdapter: {
          loadResultDetails: jest.fn().mockReturnValue(throwError(() => new Error('error'))),
        },
      };
      providerFacade.selectedSearchProvider$ = of(<any>mockProvider);
      searchFacade.resultDetails$ = of([]);

      const effects = TestBed.inject(SearchEffects);
      const actions: any[] = [];
      effects.loadResultDetails$.subscribe({
        next: (action) => actions.push(action),
      });

      // Act
      actions$.next(SearchActions.loadResultDetails({ itemId: 'id' }));

      // Assert
      expect(actions).toHaveLength(1);
      expect(actions[0]).toEqual({
        scopeKey,
        ...SearchActions.loadResultDetailsFailed({ itemId: 'id' }),
      });
      expect(mockProvider.searchAdapter.loadResultDetails).toHaveBeenCalled();
    }));
  });
});
