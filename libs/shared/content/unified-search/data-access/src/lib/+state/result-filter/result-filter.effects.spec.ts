import { ReplaySubject, of, throwError } from 'rxjs';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ResultFilterEffects } from './result-filter.effects';
import { MockService } from 'ng-mocks';
import { SearchProviderFacade } from '../providers/search-provider.facade';
import { delay, map } from 'rxjs/operators';
import { createActionWithScope } from '../scope/scope.actions';
import { ScopeService } from '../scope/scope.service';
import { SearchFacade } from '../search/search.facade';
import { ContentSearchAdapter } from '../../models/content-search-adapter';
import { ResultFilterCategory } from '../../models/result-filter-category';
import * as ResultFilterActions from './result-filter.actions';
import { ResultFilterFacade } from './result-filter.facade';
import * as SearchActions from '../search/search.actions';
import { SearchFilterFacade } from '../filters/search-filter.facade';
import { SearchFilterCategory } from '../../models/search-filter-category';

describe('Result Filter Effects', () => {
  let actions$: ReplaySubject<any>;
  const scopeKey = 'scope-key';

  beforeEach(() => {
    jest.clearAllMocks();
    actions$ = new ReplaySubject(1);
    const initialState = {
      contentSearch: {},
    };
    const searchFacade = MockService(SearchFacade);
    const searchProviderFacade = MockService(SearchProviderFacade);
    const scopeService = MockService(ScopeService, {
      registeredScope$: of(scopeKey),
    });
    const resultFilterFacadeStub = MockService(ResultFilterFacade, {
      isPanelOpen$: of(true),
    });
    const searchFilterFacade = MockService(SearchFilterFacade);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacade },
        { provide: ScopeService, useFactory: () => scopeService },
        { provide: SearchFacade, useFactory: () => searchFacade },
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacadeStub },
        { provide: SearchFilterFacade, useFactory: () => searchFilterFacade },
        ResultFilterEffects,
        provideMockActions(() =>
          actions$.asObservable().pipe(map((action) => createActionWithScope(scopeKey, action)))
        ),
        provideMockStore({ initialState }),
      ],
    });
  });

  describe('loadResultFilters$', () => {
    [
      ResultFilterActions.loadResultFilters(),
      SearchActions.loadSearchResultsSuccess(<any>{}),
      SearchActions.loadPagedSearchResultsSuccess(<any>{}),
    ].forEach(actionType => {
      it(`should emit an event when the action ${actionType.type} emits`, () => {
        const searchFacade = TestBed.inject(SearchFacade);
        searchFacade.searchTerm$ = of('steel');
        const searchFilterFacade = TestBed.inject(SearchFilterFacade);
        searchFilterFacade.combinedSelectedFilterCategories$ = of([
          { filterKey: 'productClass', filterValue: 'product-class-1' } as SearchFilterCategory,
        ]);
        const searchProviderFacade = TestBed.inject(SearchProviderFacade);
        const provider = {
          id: 'provider-1',
          key: 'provider-1',
          name: 'provider-1',
          searchAdapter: {
            loadResultFilters(searchText: string, categoryFilters: SearchFilterCategory[]) {},
            resultsFilteringSupported: true
          } as ContentSearchAdapter,
        };
        const resultFilters = [{ filterTitle: 'Item Type', filterItems: ['cable'] }] as Array<ResultFilterCategory>;
        jest
          .spyOn(provider.searchAdapter, 'loadResultFilters')
          .mockImplementation((searchText: string, categoryFilters: SearchFilterCategory[]) => {
            if (
              searchText === 'steel' &&
              categoryFilters[0].filterKey === 'productClass' &&
              categoryFilters[0].filterValue === 'product-class-1'
            ) {
              return of(resultFilters);
            }
          });

        searchProviderFacade.selectedSearchProvider$ = of(provider);
        const emits = [];
        const subject = TestBed.inject(ResultFilterEffects);
        subject.loadResultFilters$.subscribe((result) => emits.push(result));

        // Create and dispatch the action
        const action = actionType;
        actions$.next(action);

        expect(emits[0]).toEqual({
          scopeKey,
          ...ResultFilterActions.loadResultFiltersSuccess({ filterCategories: resultFilters }),
        });
      });
    });

    it('should emit an event when load result filters got failed', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchTerm$ = of('steel');
      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.combinedSelectedFilterCategories$ = of([
        { filterKey: 'productClass', filterValue: 'product-class-1' } as SearchFilterCategory,
      ]);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: {
          loadResultFilters(searchText: string, categoryFilters: SearchFilterCategory[]) {},
          resultsFilteringSupported: true
        } as ContentSearchAdapter,
      };
      jest
        .spyOn(provider.searchAdapter, 'loadResultFilters')
        .mockImplementation((searchText: string, categoryFilters: SearchFilterCategory[]) => {
          if (
            searchText === 'steel' &&
            categoryFilters[0].filterKey === 'productClass' &&
            categoryFilters[0].filterValue === 'product-class-1'
          ) {
            return throwError('error');
          }
        });
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.loadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(ResultFilterActions.loadResultFilters());

      expect(emits[0]).toEqual({ scopeKey, ...ResultFilterActions.loadResultFiltersFailure() });
    });

    it('should emit a failed event when load result filters is not implemented', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchTerm$ = of('steel');
      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.combinedSelectedFilterCategories$ = of([
        { filterKey: 'productClass', filterValue: 'product-class-1' } as SearchFilterCategory,
      ]);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: {resultsFilteringSupported: true} as ContentSearchAdapter,
      };
           
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.loadResultFilters$.subscribe((result) => emits.push(result));

      // Create and dispatch the action
      const action = SearchActions.loadSearchResultsSuccess(<any>{});
      actions$.next(action);

      expect(emits[0]).toEqual({ scopeKey, ...ResultFilterActions.loadResultFiltersFailure() });
    });


    it('should cancel load result filters when result filter panel is closed', fakeAsync(() => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchTerm$ = of('steel');
      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.combinedSelectedFilterCategories$ = of([
        { filterKey: 'productClass', filterValue: 'product-class-1' } as SearchFilterCategory,
      ]);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: {
          loadResultFilters(searchText: string, categoryFilters: SearchFilterCategory[]) {},
          resultsFilteringSupported: true
        } as ContentSearchAdapter,
      };
      const resultFilters = [{ filterTitle: 'Item Type', filterItems: ['cable'] }] as Array<ResultFilterCategory>;
      jest
        .spyOn(provider.searchAdapter, 'loadResultFilters')
        .mockImplementation((searchText: string, categoryFilters: SearchFilterCategory[]) => {
          if (
            searchText === 'steel' &&
            categoryFilters[0].filterKey === 'productClass' &&
            categoryFilters[0].filterValue === 'product-class-1'
          ) {
            return of(resultFilters).pipe(delay(100));
          }
        });
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.loadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(ResultFilterActions.loadResultFilters());
      actions$.next(ResultFilterActions.closeResultFilterPanel());
      tick(100);

      expect(emits[0]).toEqual({
        scopeKey,
        ...ResultFilterActions.loadResultFiltersCancelled(),
      });
    }));

    it('should not emit if the adapter does not support result filtering', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchTerm$ = of('steel');
      const searchFilterFacade = TestBed.inject(SearchFilterFacade);
      searchFilterFacade.combinedSelectedFilterCategories$ = of([]);

      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: {
          resultsFilteringSupported: false,
        } as ContentSearchAdapter,
      };
           
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.loadResultFilters$.subscribe((result) => emits.push(result));

      // Create and dispatch the action
      const action = SearchActions.loadSearchResultsSuccess(<any>{});
      actions$.next(action);

      expect(emits).toEqual([]);
    });
  });

  describe('reloadloadResultFilters$', () => {
    it('should reload load result filter and emit an event on success when search term updated', () => {
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.isPanelOpen$ = of(true);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: {
          loadResultFilters(searchText: string) {},
        } as ContentSearchAdapter,
      };
      const resultFilters = [{ filterTitle: 'Item Type', filterItems: ['cable'] }] as Array<ResultFilterCategory>;
      jest.spyOn(provider.searchAdapter, 'loadResultFilters').mockImplementation((searchText: string) => {
        if (searchText === 'steel') {
          return of(resultFilters);
        }
      });
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.reloadloadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'steel' }));

      expect(emits[0]).toEqual({
        scopeKey,
        ...ResultFilterActions.loadResultFiltersSuccess({ filterCategories: resultFilters }),
      });
    });

    it('should reload load result filter and emit an event on failure when search term updated', () => {
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.isPanelOpen$ = of(true);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: {
          loadResultFilters(searchText: string) {},
        } as ContentSearchAdapter,
      };
      jest.spyOn(provider.searchAdapter, 'loadResultFilters').mockImplementation((searchText: string) => {
        if (searchText === 'steel') {
          return throwError('error');
        }
      });
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.reloadloadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'steel' }));

      expect(emits[0]).toEqual({ scopeKey, ...ResultFilterActions.loadResultFiltersFailure() });
    });

    it('should cancel reload result filters when result filter panel is closed', fakeAsync(() => {
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.isPanelOpen$ = of(true);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: {
          loadResultFilters(searchText: string) {},
        } as ContentSearchAdapter,
      };
      const resultFilters = [{ filterTitle: 'Item Type', filterItems: ['cable'] }] as Array<ResultFilterCategory>;
      jest.spyOn(provider.searchAdapter, 'loadResultFilters').mockImplementation((searchText: string) => {
        if (searchText === 'steel') {
          return of(resultFilters).pipe(delay(100));
        }
      });
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.reloadloadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'steel' }));
      actions$.next(ResultFilterActions.closeResultFilterPanel());
      tick(100);

      expect(emits[0]).toEqual({
        scopeKey,
        ...ResultFilterActions.loadResultFiltersCancelled(),
      });
    }));

    it('should not load result filters on search term updated when result filter panel is closed', () => {
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.isPanelOpen$ = of(false);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: {
          loadResultFilters(searchText: string) {},
        } as ContentSearchAdapter,
      };
      const resultFilters = [{ filterTitle: 'Item Type', filterItems: ['cable'] }] as Array<ResultFilterCategory>;
      jest.spyOn(provider.searchAdapter, 'loadResultFilters').mockImplementation((searchText: string) => {
        if (searchText === 'steel') {
          return of(resultFilters);
        }
      });
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.reloadloadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'steel' }));

      expect(provider.searchAdapter.loadResultFilters).not.toHaveBeenCalled();
    });
  });
});
