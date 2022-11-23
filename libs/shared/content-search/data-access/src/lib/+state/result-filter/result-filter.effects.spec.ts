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

describe('Result Filter Effects', () => {
  let actions$: ReplaySubject<any>;
  const scopeKey = 'scope-key';

  beforeEach(() => {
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

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacade },
        { provide: ScopeService, useFactory: () => scopeService },
        { provide: SearchFacade, useFactory: () => searchFacade },
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacadeStub },
        ResultFilterEffects,
        provideMockActions(() =>
          actions$.asObservable().pipe(map((action) => createActionWithScope(scopeKey, action)))
        ),
        provideMockStore({ initialState }),
      ],
    });
  });

  describe('loadResultFilters$', () => {
    it('should emit an event when load result filters got success', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchTerm$ = of('steel');
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: { loadResultFilters(searchText) {} } as ContentSearchAdapter,
      };
      const resultFilters = [{ filterTitle: 'Item Type', filterItems: ['cable'] }] as Array<ResultFilterCategory>;
      spyOn(provider.searchAdapter, 'loadResultFilters').withArgs('steel').and.returnValue(of(resultFilters));
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.loadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(ResultFilterActions.loadResultFilters({ isResultFiltersApplied: false }));

      expect(emits[0]).toEqual({
        scopeKey,
        ...ResultFilterActions.loadResultFiltersSuccess({ filterCategories: resultFilters }),
      });
    });

    it('should emit an event when load result filters got failed', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchTerm$ = of('steel');
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: { loadResultFilters(searchText) {} } as ContentSearchAdapter,
      };
      spyOn(provider.searchAdapter, 'loadResultFilters').withArgs('steel').and.returnValue(throwError('error'));
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.loadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(ResultFilterActions.loadResultFilters({ isResultFiltersApplied: false }));

      expect(emits[0]).toEqual({ scopeKey, ...ResultFilterActions.loadResultFiltersFailure() });
    });

    it('should cancel load result filters when result filter panel is closed', fakeAsync(() => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.searchTerm$ = of('steel');
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: { loadResultFilters(searchText) {} } as ContentSearchAdapter,
      };
      const resultFilters = [{ filterTitle: 'Item Type', filterItems: ['cable'] }] as Array<ResultFilterCategory>;
      spyOn(provider.searchAdapter, 'loadResultFilters')
        .withArgs('steel')
        .and.returnValue(of(resultFilters).pipe(delay(100)));
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.loadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(ResultFilterActions.loadResultFilters({ isResultFiltersApplied: true }));
      actions$.next(ResultFilterActions.closeResultFilterPanel());
      tick(100);

      expect(emits[0]).toEqual({
        scopeKey,
        ...ResultFilterActions.loadResultFiltersCancelled(),
      });
    }));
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
        searchAdapter: { loadResultFilters(searchText) {} } as ContentSearchAdapter,
      };
      const resultFilters = [{ filterTitle: 'Item Type', filterItems: ['cable'] }] as Array<ResultFilterCategory>;
      spyOn(provider.searchAdapter, 'loadResultFilters').withArgs('steel').and.returnValue(of(resultFilters));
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
        searchAdapter: { loadResultFilters(searchText) {} } as ContentSearchAdapter,
      };
      spyOn(provider.searchAdapter, 'loadResultFilters').withArgs('steel').and.returnValue(throwError('error'));
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.reloadloadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'steel' }));

      expect(emits[0]).toEqual({ scopeKey, ...ResultFilterActions.loadResultFiltersFailure() });
    });

    it('should cancel load result filters when result filter panel is closed', fakeAsync(() => {
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.isPanelOpen$ = of(true);
      const searchProviderFacade = TestBed.inject(SearchProviderFacade);
      const provider = {
        id: 'provider-1',
        key: 'provider-1',
        name: 'provider-1',
        searchAdapter: { loadResultFilters(searchText) {} } as ContentSearchAdapter,
      };
      const resultFilters = [{ filterTitle: 'Item Type', filterItems: ['cable'] }] as Array<ResultFilterCategory>;
      spyOn(provider.searchAdapter, 'loadResultFilters')
        .withArgs('steel')
        .and.returnValue(of(resultFilters).pipe(delay(100)));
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
        searchAdapter: { loadResultFilters(searchText) {} } as ContentSearchAdapter,
      };
      const resultFilters = [{ filterTitle: 'Item Type', filterItems: ['cable'] }] as Array<ResultFilterCategory>;
      spyOn(provider.searchAdapter, 'loadResultFilters').withArgs('steel').and.returnValue(of(resultFilters));
      searchProviderFacade.selectedSearchProvider$ = of(provider);
      const emits = [];
      const subject = TestBed.inject(ResultFilterEffects);
      subject.reloadloadResultFilters$.subscribe((result) => emits.push(result));

      actions$.next(SearchActions.searchTermUpdated({ searchTerm: 'steel' }));

      expect(provider.searchAdapter.loadResultFilters).not.toHaveBeenCalled();
    });
  });
});
