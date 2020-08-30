import { ReplaySubject, of, throwError, EMPTY } from "rxjs";
import { delay } from "rxjs/operators";
import { ContentSearchEffects } from "./content-search.effects";
import { TestBed, tick, fakeAsync } from "@angular/core/testing";
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ContentProviderFacade } from "./content-provider.facade";
import * as ContentSearchActions from '../+state/content-search.actions';
import { ContentSearchFacade } from "./content-search.facade";

describe('Content Search Effects', () => {

  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const initialState = {
      contentSearch: {
      }
    };
    const contentProviderFacade = {};

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: ContentProviderFacade, useFactory: () => contentProviderFacade },
        ContentSearchEffects,
        provideMockActions(() => actions$),
        provideMockStore({ initialState })
      ],
    })
  });

  describe('loadSearchResults$', () => {
    it('should perform a search on the currently selected content provider when the search term is updated', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = { searchProvider: { runSearchQuery: jasmine.createSpy('runSearchQuery') } }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      subject.loadSearchResults$.subscribe(() => { }, () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(mockProvider.searchProvider.runSearchQuery).toHaveBeenCalledWith({ searchTerm: 'search-term' });
    });

    it('should dispatch an action containing the list of succesfully retrieved search results from the selected content provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          runSearchQuery() { return of(['search-result-1', 'search-result-2']) }
        }
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      const emits = [];
      subject.loadSearchResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadSearchResultsSuccess(['search-result-1', 'search-result-2']));
    });

    it('should dispatch a failure action when there is an error while searching the selected content provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          runSearchQuery() { return throwError('error searching provider'); }
        }
      };

      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      const emits = [];
      subject.loadSearchResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadSearchResultsFailed());
    });

    it('should cancel the running search and not emit any results', fakeAsync(() => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          runSearchQuery() { return of([{ id: '1' }]).pipe(delay(5000)); }
        }
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      const emits = [];
      subject.loadSearchResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'))
      tick(3000);
      actions$.next(ContentSearchActions.cancelSearch());
      tick(3000); // tick to 6 seconds total time meaning search would have finished.

      // Assert
      expect(emits.length === 0).toBeTruthy();
    }));

    it('should dispatch a action to perform a inital page search when the paging mode has been configured as "server"', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          paginationMode: 'server',
          pageSize: 5,
          runSearchQuery: jasmine.createSpy('runSearchQuery')
        }
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      let dispatchedAction;
      subject.loadSearchResults$.subscribe((action) => dispatchedAction = action, () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(mockProvider.searchProvider.runSearchQuery).not.toHaveBeenCalled();
      expect(dispatchedAction).toEqual(ContentSearchActions.loadPagedSearchResults({ pageNumber: 1, pageSize: 5 }));
    });
  });

  describe('loadPagedResults$', () => {
    it('should perform a paged search on the currently selected provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          runPagedSearchQuery: jasmine.createSpy('runPagedSearchQuery').and.returnValue(of(EMPTY))
        }
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.searchTerm$ = of('search-term');

      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      subject.loadPagedResults$.subscribe(() => { }, () => { });

      // Act
      actions$.next(ContentSearchActions.loadPagedSearchResults({ pageNumber: 1, pageSize: 2 }));

      // Assert
      expect(mockProvider.searchProvider.runPagedSearchQuery).toHaveBeenCalledWith({ searchTerm: 'search-term', pageNumber: 1, pageSize: 2 });
    });

    it('should dispatch a success action that contains the paging information and the list of succesfully loaded paged results from the selected content provider ', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          runPagedSearchQuery() { return of({ data: ['paged-result-1', 'paged-result-2'], totalCount: 3 }) }
        }
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.searchTerm$ = of('');
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);

      let dispatchedAction
      subject.loadPagedResults$.subscribe(action => dispatchedAction = action, () => { });

      // Act
      actions$.next(ContentSearchActions.loadPagedSearchResults({ pageNumber: 1, pageSize: 2 }));

      // Assert
      expect(dispatchedAction).toEqual(ContentSearchActions.loadPagedSearchResultsSuccess({ pageNumber: 1, data: ['paged-result-1', 'paged-result-2'], totalCount: 3 }));
    });

    it('should dispatch a failure action when there is an error while loading the paged results from the selected content provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          runPagedSearchQuery() { return throwError('error searching provider'); }
        }
      };
      const searchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.searchTerm$ = of('');

      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      const emits = [];
      subject.loadPagedResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadPagedSearchResults({ pageNumber: 2, pageSize: 4 }));

      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadPagedSearchResultsFailed());
    });

    it('should cancel the currently running search and not emit any results', fakeAsync(() => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          runPagedSearchQuery() { return of([{ id: '1' }]).pipe(delay(5000)); }
        }
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      const emits = [];
      subject.loadPagedResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadPagedSearchResults({ pageNumber: 1, pageSize: 2 }));
      tick(3000);
      actions$.next(ContentSearchActions.cancelSearch());
      tick(3000); // tick to 6 seconds total time meaning search would have finished.

      // Assert
      expect(emits.length === 0).toBeTruthy();
    }));
  });

  describe('loadFilterCategories$', () => {
    it('should load filter categories for the currently selected provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          loadFilterCategories: jasmine.createSpy('loadFilterCategories').and.returnValue(of(EMPTY))
        }
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.filterCategories$ = of([]);

      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      subject.loadFilterCategories$.subscribe(() => { }, () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterCategories());

      // Assert
      expect(mockProvider.searchProvider.loadFilterCategories).toHaveBeenCalled();
    });

    it('should dispatch a success action that contains the filter categories for the selected content provider ', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          loadFilterCategories() { return of(['1']) }
        }
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.searchTerm$ = of('');
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);

      let dispatchedAction
      subject.loadFilterCategories$.subscribe(action => dispatchedAction = action, () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterCategories());

      // Assert
      expect(dispatchedAction).toEqual(ContentSearchActions.loadFilterCategoriesSuccess(<any>['1']));
    });

    it('should dispatch a failure action when there is an error while loading the filter categories for the selected content provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          loadFilterCategories() { return throwError('error searching provider'); }
        }
      };
      const searchFacade = TestBed.get(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.filterCategories$ = of([]);

      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      const emits = [];
      subject.loadFilterCategories$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterCategories());

      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadFilterCategoriesFailed());
    });

    it('should cancel the currently running search and not emit any results', fakeAsync(() => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          loadFilterCategories() { return of([{ id: '1' }]).pipe(delay(5000)); }
        }
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      const emits = [];
      subject.loadFilterCategories$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterCategories());
      tick(3000);
      actions$.next(ContentSearchActions.cancelSearch());
      tick(3000); // tick to 6 seconds total time meaning search would have finished.

      // Assert
      expect(emits.length === 0).toBeTruthy();
    }));
  });
});
