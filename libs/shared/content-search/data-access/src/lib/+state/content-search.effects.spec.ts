import { ReplaySubject, of, throwError, EMPTY } from 'rxjs';
import { delay } from 'rxjs/operators';
import { ContentSearchEffects } from './content-search.effects';
import { TestBed, tick, fakeAsync } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ContentProviderFacade } from './content-provider.facade';
import * as ContentSearchActions from '../+state/content-search.actions';
import { ContentSearchFacade } from './content-search.facade';

describe('Content Search Effects', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const initialState = {
      contentSearch: {}
    };
    const contentProviderFacade = {};

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: ContentProviderFacade, useFactory: () => contentProviderFacade },
        ContentSearchEffects,
        provideMockActions(() => actions$),
        provideMockStore({ initialState })
      ]
    });
  });

  describe('selectContentProvider$', () => {
    it('should dispatch the cancelSearch and loadFilterCategories when content provider is selected', () => {
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      let emits = [];
      subject.selectContentProvider$.subscribe(x => emits.push(x));
      actions$.next(ContentSearchActions.selectContentProvider('test'));
      expect(emits[0]).toEqual(ContentSearchActions.cancelSearch());
      expect(emits[1]).toEqual(ContentSearchActions.loadFilterCategories());
      expect(emits.length).toEqual(2);
    })
  });

  describe('loadSearchResults$', () => {
    it('should perform a search on the currently selected content provider when the search term is updated', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = { searchAdapter: { runSearchQuery: jasmine.createSpy('runSearchQuery') } };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.selectedFilterCategories$ = of([]);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);

      subject.loadSearchResults$.subscribe(() => { }, () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(mockProvider.searchAdapter.runSearchQuery).toHaveBeenCalledWith({ searchTerm: 'search-term',filters:[] });
    });

    it('should dispatch an action containing the list of succesfully retrieved search results from the selected content provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runSearchQuery() {
            return of({ data: ['search-result-1', 'search-result-2'] });
          }
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.selectedFilterCategories$ = of([]);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      const emits = [];
      subject.loadSearchResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadSearchResultsSuccess(['search-result-1', 'search-result-2']));
    });

    it('should dispatch an action containing an empty array if the search term is null', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runSearchQuery() {
          }
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.selectedFilterCategories$ = of([]);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      const emits = [];
      subject.loadSearchResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm(''));

      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadSearchResultsSuccess([]));
    });


    it('should dispatch a failure action when there is an error while searching the selected content provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runSearchQuery() {
            return throwError('error searching provider');
          }
        }
      };
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.selectedFilterCategories$ = of([]);
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      const emits = [];
      subject.loadSearchResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadSearchResultsFailed());
    });

    it('should cancel the running search and not emit any results', fakeAsync(() => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runSearchQuery() {
            return of([{ id: '1' }]).pipe(delay(5000));
          }
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      const dispatchedActions = [];
      subject.loadSearchResults$.subscribe(action => dispatchedActions.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));
      tick(3000);
      actions$.next(ContentSearchActions.cancelSearch());
      tick(3000); // tick to 6 seconds total time meaning original search would have finished and emitted.

      // Assert
      expect(dispatchedActions.length === 0).toBeTruthy();
    }));

    it('should dispatch a action to perform a inital page search when the paging mode has been configured as "server"', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          paginationMode: 'server',
          runSearchQuery: jasmine.createSpy('runSearchQuery')
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);

      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.pageSize$ = of(<any>50);
      searchFacade.selectedFilterCategories$ = of([]);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      let dispatchedAction;
      subject.loadSearchResults$.subscribe(action => (dispatchedAction = action), () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(mockProvider.searchAdapter.runSearchQuery).not.toHaveBeenCalled();
      expect(dispatchedAction).toEqual(ContentSearchActions.loadPagedSearchResults({ pageNumber: 1, pageSize: 50 }));
    });

    it('should call the selected content provider, setting the filtercategories to the selected filter categories in the facade ', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = { searchAdapter: { runSearchQuery: jasmine.createSpy('runSearchQuery') } };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      const selectedFilterCategories = {
        filterId: 'filter-id',
        filterKey: 'filter-key',
        filterValue: 'filterValue',
        parentFilters: <any>['parent-filter']
      }

      searchFacade.selectedFilterCategories$ = of(<any>[selectedFilterCategories]);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);

      subject.loadSearchResults$.subscribe(() => { }, () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(mockProvider.searchAdapter.runSearchQuery).toHaveBeenCalledWith({ searchTerm: 'search-term',filters:[selectedFilterCategories] });
    });

    it('should call the selected content provider, setting the filtercategories to an empty array if selected filter categories is falsy ', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = { searchAdapter: { runSearchQuery: jasmine.createSpy('runSearchQuery') } };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.selectedFilterCategories$ = of(null);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);

      subject.loadSearchResults$.subscribe(() => { }, () => { });

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(mockProvider.searchAdapter.runSearchQuery).toHaveBeenCalledWith({ searchTerm: 'search-term',filters:[]});
    });
  });

  describe('loadFilterSearchResults$', () => {
    it('should perform a search on the currently selected content provider passing in the searchFilterCategories and the current search term in the state when the filter Search is loaded', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = { searchAdapter: { runSearchQuery: jasmine.createSpy('runSearchQuery') } };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.searchTerm$ = of('search-term');
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);

      subject.loadFilterSearchResults$.subscribe(() => { }, () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSearch({
        searchFilters: <any>[{id:"f1"},{id: "f2"}],
        searchTerm: ""
      }));

      // Assert
      expect(mockProvider.searchAdapter.runSearchQuery).toHaveBeenCalledWith({ searchTerm: 'search-term',filters:[{id:"f1"},{id: "f2"}] });
    });

    it('should dispatch an action containing the list of succesfully retrieved search results from the selected content provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runSearchQuery() {
            return of({ data: ['search-result-1', 'search-result-2'] });
          }
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.selectedFilterCategories$ = of([]);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      const emits = [];
      subject.loadFilterSearchResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSearch({
        searchFilters: <any>[{id:"f1"},{id: "f2"}],
        searchTerm: ""
      }));


      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadSearchResultsSuccess(['search-result-1', 'search-result-2']));
    });


    it('should dispatch a failure action when there is an error while searching the selected content provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runSearchQuery() {
            return throwError('error searching provider');
          }
        }
      };
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.selectedFilterCategories$ = of([]);
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      const emits = [];
      subject.loadFilterSearchResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSearch({
        searchFilters: <any>[{id:"f1"},{id: "f2"}],
        searchTerm: ""
      }));

      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadSearchResultsFailed());
    });

    it('should cancel the running search and not emit any results', fakeAsync(() => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runSearchQuery() {
            return of([{ id: '1' }]).pipe(delay(5000));
          }
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      const dispatchedActions = [];
      subject.loadFilterSearchResults$.subscribe(action => dispatchedActions.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSearch({
        searchFilters: <any>[{id:"f1"},{id: "f2"}],
        searchTerm: ""
      }));
      tick(3000);
      actions$.next(ContentSearchActions.cancelSearch());
      tick(3000); // tick to 6 seconds total time meaning original search would have finished and emitted.

      // Assert
      expect(dispatchedActions.length === 0).toBeTruthy();
    }));

    it('should dispatch a action to perform a inital page search when the paging mode has been configured as "server"', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          paginationMode: 'server',
          runSearchQuery: jasmine.createSpy('runSearchQuery')
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);

      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.pageSize$ = of(<any>50);
      searchFacade.selectedFilterCategories$ = of([]);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      let dispatchedAction;
      subject.loadFilterSearchResults$.subscribe(action => (dispatchedAction = action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSearch({
        searchFilters: <any>[{id:"f1"},{id: "f2"}],
        searchTerm: ""
      }));

      // Assert
      expect(mockProvider.searchAdapter.runSearchQuery).not.toHaveBeenCalled();
      expect(dispatchedAction).toEqual(ContentSearchActions.loadPagedSearchResults({ pageNumber: 1, pageSize: 50 }));
    });

    it('should call the selected content provider, setting the search term to the search term in the facade ', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = { searchAdapter: { runSearchQuery: jasmine.createSpy('runSearchQuery') } };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;


      searchFacade.searchTerm$ = of("search-term");
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);

      subject.loadFilterSearchResults$.subscribe(() => { }, () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSearch({
        searchFilters: <any>[{id:"f1"},{id: "f2"}],
        searchTerm: ""
      }));

      // Assert
      expect(mockProvider.searchAdapter.runSearchQuery).toHaveBeenCalledWith({ searchTerm: 'search-term',filters:[{id:"f1"},{id: "f2"}] });
    });

  });

  describe('loadPagedResults$', () => {
    it('should perform a paged search on the currently selected provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runPagedSearchQuery: jasmine.createSpy('runPagedSearchQuery').and.returnValue(of(EMPTY))
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);

      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.searchTerm$ = of('search-term');
      searchFacade.selectedFilterCategories$ = of([]);
      searchFacade.pageSize$ = of(<any>50);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      subject.loadPagedResults$.subscribe(() => { }, () => { });

      // Act
      actions$.next(ContentSearchActions.loadPagedSearchResults({ pageNumber: 1, pageSize: 50 }));

      // Assert
      expect(mockProvider.searchAdapter.runPagedSearchQuery).toHaveBeenCalledWith({
        searchTerm: 'search-term',
        pageNumber: 1,
        pageSize: 50,
        filters: []
      });
    });

    it('should dispatch a success action that contains the paging information and the list of paged results from the selected content provider ', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runPagedSearchQuery() {
            return of({ data: ['paged-result-1', 'paged-result-2'], totalCount: 3 });
          }
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.searchTerm$ = of('');
      searchFacade.selectedFilterCategories$ = of([]);
      searchFacade.pageSize$ = of(<any>10);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);

      let dispatchedAction;
      subject.loadPagedResults$.subscribe(action => (dispatchedAction = action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadPagedSearchResults({ pageNumber: 1, pageSize: 10 }));

      // Assert
      expect(dispatchedAction).toEqual(
        ContentSearchActions.loadPagedSearchResultsSuccess({
          pageNumber: 1,
          data: ['paged-result-1', 'paged-result-2'],
          totalCount: 3
        })
      );
    });

    it('should dispatch a failure action when there is an error while loading the paged results from the selected content provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runPagedSearchQuery() {
            return throwError('error searching provider');
          }
        }
      };
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.searchTerm$ = of('');
      searchFacade.selectedFilterCategories$ = of([]);
      searchFacade.pageSize$ = of(<any>4);

      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      const emits = [];
      subject.loadPagedResults$.subscribe(action => emits.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadPagedSearchResults({ pageNumber: 2, pageSize: 4 }));

      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadPagedSearchResultsFailed());
    });

    it('should cancel the currently running search and not emit any results', fakeAsync(() => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          runPagedSearchQuery() {
            return of([{ id: '1' }]).pipe(delay(5000));
          }
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.searchTerm$ = of('');
      searchFacade.selectedFilterCategories$ = of([]);
      searchFacade.pageSize$ = of(<any>2);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      const dispatchedActions = [];
      subject.loadPagedResults$.subscribe(action => dispatchedActions.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadPagedSearchResults({ pageNumber: 1, pageSize: 2 }));
      tick(3000);
      actions$.next(ContentSearchActions.cancelSearch());
      tick(3000); // tick to 6 seconds total time meaning orignal search would have finished and emitted.

      // Assert
      expect(dispatchedActions.length === 0).toBeTruthy();
    }));
  });

  describe('loadFilterCategories$', () => {
    describe('Filter Categories UnLoaded', () => {
      it('should load filter categories for the currently selected provider', () => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        const mockProvider = {
          searchAdapter: {
            loadFilterCategories: jasmine.createSpy('loadFilterCategories').and.returnValue(of(EMPTY))
          }
        };
        providerFacade.selectedContentProvider$ = of(<any>mockProvider);
        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.filterCategories$ = of([]);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        subject.loadFilterCategories$.subscribe(() => { }, () => { });

        // Act
        actions$.next(ContentSearchActions.loadFilterCategories());

        // Assert
        expect(mockProvider.searchAdapter.loadFilterCategories).toHaveBeenCalled();
      });

      it('should dispatch a success action that contains the filter categories for the selected content provider ', () => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        const mockProvider = {
          searchAdapter: {
            loadFilterCategories() {
              return of([{ id: '1' }, { id: '2', expanded: true }]);
            }
          }
        };
        providerFacade.selectedContentProvider$ = of(<any>mockProvider);
        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.filterCategories$ = of([]);
        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);

        const emits = [];
        subject.loadFilterCategories$.subscribe(action => emits.push(action), () => { });

        // Act
        actions$.next(ContentSearchActions.loadFilterCategories());

        // Assert
        expect(emits).toEqual([
          ContentSearchActions.loadFilterCategoriesSuccess(<any>[{ id: '1' }, { id: '2', expanded: true }]),
          ContentSearchActions.updatedSelectedFilters(['2'])
        ]);
      });

      it('should dispatch a failure action when there is an error while loading the filter categories for the selected content provider', () => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        const mockProvider = {
          searchAdapter: {
            loadFilterCategories() {
              return throwError('error searching provider');
            }
          }
        };
        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.filterCategories$ = of([]);

        providerFacade.selectedContentProvider$ = of(<any>mockProvider);
        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const emits = [];
        subject.loadFilterCategories$.subscribe(action => emits.push(action), () => { });

        // Act
        actions$.next(ContentSearchActions.loadFilterCategories());

        // Assert
        expect(emits[0]).toEqual(ContentSearchActions.loadFilterCategoriesFailed());
      });
    });

    describe('Filter Categories Loaded', () => {
      it('should NOT load top level filter categories for the currently selected provider if they have already been loaded', () => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        const mockProvider = {
          searchAdapter: {
            loadFilterCategories: jasmine.createSpy('loadFilterCategories').and.returnValue(of(EMPTY))
          }
        };
        providerFacade.selectedContentProvider$ = of(<any>mockProvider);
        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.filterCategories$ = of(<any>['existing-filter-category']);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        subject.loadFilterCategories$.subscribe(() => { }, () => { });

        // Act
        actions$.next(ContentSearchActions.loadFilterCategories());

        // Assert
        expect(mockProvider.searchAdapter.loadFilterCategories).not.toHaveBeenCalled();
      });

      it('should dispatch a filter loading action that sets loading as finished', fakeAsync(() => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        const mockProvider = {
          searchAdapter: {
            loadFilterCategories() {
              return of([{ id: '1', expanded: true }]).pipe(delay(5000));
            }
          }
        };
        providerFacade.selectedContentProvider$ = of(<any>mockProvider);

        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.filterCategories$ = of(<any>[{ id: '1', expanded: true }]);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const emits = [];
        subject.loadFilterCategories$.subscribe(action => emits.push(action), () => { });

        // Act
        actions$.next(ContentSearchActions.loadFilterCategories());

        // Assert
        expect(emits.length).toEqual(2);
        expect(emits).toEqual([
          ContentSearchActions.updateFilterLoading(false),
          ContentSearchActions.updatedSelectedFilters(['1'])
        ]);
      }));
    });

    it('should cancel the currently running filter request and dispatch an action to flag filter loading as finished', fakeAsync(() => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          loadFilterCategories() {
            return of([{ id: '1' }]).pipe(delay(5000));
          }
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.filterCategories$ = of(<any>[]);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      const dispatchedActions = [];
      subject.loadFilterCategories$.subscribe(action => dispatchedActions.push(action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterCategories());
      tick(3000);
      actions$.next(ContentSearchActions.cancelSearch());
      tick(3000); // tick to 6 seconds total time meaning original filter load would have finished and emitted.

      // Assert
      expect(dispatchedActions[0]).toEqual(ContentSearchActions.updateFilterLoading(false));
      expect(dispatchedActions.length).toEqual(1);
    }));
  });

  describe('loadFilterSubCategories$', () => {
    it('should load filter sub categories for the selected provider passing the filter parameters', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          loadFilterSubCategories: jasmine.createSpy('loadFilterSubCategories').and.returnValue(of(EMPTY))
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      subject.loadFilterSubCategories$.subscribe(() => { }, () => { });

      // Act
      actions$.next(
        ContentSearchActions.loadFilterSubCategories({
          filterId: 'filter-id',
          filterKey: 'filter-key',
          filterValue: 'filterValue',
          parentFilters: <any>['parent-filter']
        })
      );

      // Assert
      expect(mockProvider.searchAdapter.loadFilterSubCategories).toHaveBeenCalledWith('filter-key', 'filterValue', [
        'parent-filter'
      ]);
    });

    it('should dispatch a success action with the loaded filter categories', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          loadFilterSubCategories: jasmine.createSpy('loadFilterSubCategories').and.returnValue(of(['sub-category']))
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      let dispatchedAction;
      subject.loadFilterSubCategories$.subscribe(action => (dispatchedAction = action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSubCategories(<any>{ filterId: 'filter-id' }));

      // Assert
      expect(dispatchedAction).toEqual(
        ContentSearchActions.loadFilterSubCategoriesSuccess({
          filters: <any>['sub-category'],
          parentFilterId: 'filter-id'
        })
      );
    });

    it('should dispatch a failure action when there is an error while loading the filter categories', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      const mockProvider = {
        searchAdapter: {
          loadFilterSubCategories() {
            return throwError('error');
          }
        }
      };
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      let dispatchedAction;
      subject.loadFilterSubCategories$.subscribe(action => (dispatchedAction = action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSubCategories(<any>{}));

      // Assert
      expect(dispatchedAction).toEqual(ContentSearchActions.loadFilterSubCategoriesFailed());
    });

    describe('Cancelling', () => {
      it('should cancel the previous request by not dispatching a load success action when a cancelSearch action is dispatched', fakeAsync(() => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        const mockProvider = {
          searchAdapter: {
            loadFilterSubCategories() {
              return of([]).pipe(delay(5000));
            }
          }
        };
        providerFacade.selectedContentProvider$ = of(<any>mockProvider);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const dispatchedActions = [];
        subject.loadFilterSubCategories$.subscribe(action => dispatchedActions.push(action), () => { });

        // Act
        actions$.next(ContentSearchActions.loadFilterSubCategories(<any>{ filterId: 'filter-id' }));
        tick(3000);
        actions$.next(ContentSearchActions.cancelSearch());
        tick(3000); // tick to 6 seconds total time meaning original filter load would have finished and emitted.

        // Assert
        expect(dispatchedActions[0].type).not.toEqual(ContentSearchActions.loadFilterSubCategoriesSuccess.type);
      }));

      it('should cancel the previous request by not dispatching a load success action when a keyword search is performed', fakeAsync(() => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        const mockProvider = {
          searchAdapter: {
            loadFilterSubCategories() {
              return of([]).pipe(delay(5000));
            }
          }
        };
        providerFacade.selectedContentProvider$ = of(<any>mockProvider);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const dispatchedActions = [];
        subject.loadFilterSubCategories$.subscribe(action => dispatchedActions.push(action), () => { });

        // Act
        actions$.next(ContentSearchActions.loadFilterSubCategories(<any>{ filterId: 'filter-id' }));
        tick(3000);
        actions$.next(ContentSearchActions.updateSearchTerm('keyword-search'));
        tick(3000); // tick to 6 seconds total time meaning original filter load would have finished and emitted.

        // Assert
        expect(dispatchedActions[0].type).not.toEqual(ContentSearchActions.loadFilterSubCategoriesSuccess.type);
      }));

      it('should stop the filter loadinging progress when a cancelSearch action is dispatched', fakeAsync(() => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        const mockProvider = {
          searchAdapter: {
            loadFilterSubCategories() {
              return of([]).pipe(delay(5000));
            }
          }
        };
        providerFacade.selectedContentProvider$ = of(<any>mockProvider);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const dispatchedActions = [];
        subject.loadFilterSubCategories$.subscribe(action => dispatchedActions.push(action), () => { });

        // Act
        actions$.next(ContentSearchActions.loadFilterSubCategories(<any>{ filterId: 'filter-id' }));
        tick(3000);
        actions$.next(ContentSearchActions.cancelSearch());
        tick(3000); // tick to 6 seconds total time meaning original filter load would have finished and emitted.

        // Assert
        expect(dispatchedActions[0]).toEqual(ContentSearchActions.updateFilterLoading(false));
      }));

      it('should stop the filter loading progress when a keyword search is performed', fakeAsync(() => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        const mockProvider = {
          searchAdapter: {
            loadFilterSubCategories() {
              return of([]).pipe(delay(5000));
            }
          }
        };
        providerFacade.selectedContentProvider$ = of(<any>mockProvider);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const dispatchedActions = [];
        subject.loadFilterSubCategories$.subscribe(action => dispatchedActions.push(action), () => { });

        // Act
        actions$.next(ContentSearchActions.loadFilterSubCategories(<any>{ filterId: 'filter-id' }));
        tick(3000);
        actions$.next(ContentSearchActions.updateSearchTerm('keyword-search'));
        tick(3000); // tick to 6 seconds total time meaning original filter load would have finished and emitted.

        // Assert
        expect(dispatchedActions[0]).toEqual(ContentSearchActions.updateFilterLoading(false));
      }));

      it('should stop the filter loading progress when cancelLoadSubCategoryFilter is called', fakeAsync(() => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.selectedFilterCategories$ = of([]);
        const mockProvider = {
          searchAdapter: {
            loadFilterSubCategories() {
              return of([]).pipe(delay(5000));
            }
          }
        };
        providerFacade.selectedContentProvider$ = of(<any>mockProvider);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const dispatchedActions = [];
        subject.loadFilterSubCategories$.subscribe(action => dispatchedActions.push(action), () => { });

        // Act
        actions$.next(ContentSearchActions.loadFilterSubCategories(<any>{ filterId: 'filter-id' }));
        tick(3000);
        searchFacade.selectedFilterCategories$ = of(<any>[
          {
            id: 'filter-with-unloaded-children',
            filterKey: 'filter-key',
            filterValue: 'filter-value',
            hasChildren: true,
            children: ['child-filter']
          }
        ]);
        actions$.next(ContentSearchActions.cancelLoadFilterSubCategories());
        tick(3000); // tick to 6 seconds total time meaning original filter load would have finished and emitted.

        // Assert
        expect(dispatchedActions[0]).toEqual(ContentSearchActions.updateFilterLoading(false));
      }));
    });
  });

  describe('filterSelection$', () => {
    describe('Filter selection cleared', () => {
      it('should not return any action', () => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        providerFacade.selectedContentProvider$ = of(<any>{ searchAdapter: {} });
        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.selectedFilterCategories$ = of([]);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const dispatchedActions = [];
        subject.filterSelection$.subscribe(action => dispatchedActions.push(action), () => { });

        actions$.next(ContentSearchActions.updatedSelectedFilters([]));

        expect(dispatchedActions[0]).toEqual(ContentSearchActions.cancelLoadFilterSubCategories());
      });
    });

    describe('Latest selected filter has unloaded child filters', () => {
      it('should dispatch an action that filter loading is in progress', () => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        providerFacade.selectedContentProvider$ = of(<any>{ searchAdapter: {} });
        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.selectedFilterCategories$ = of(<any>[
          {
            id: 'filter-with-unloaded-children',
            filterKey: 'filter-key',
            filterValue: 'filter-value',
            hasChildren: true
          }
        ]);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const dispatchedActions = [];
        subject.filterSelection$.subscribe(action => dispatchedActions.push(action), () => { });

        actions$.next(ContentSearchActions.updatedSelectedFilters(['filter-with-unloaded-children']));

        expect(dispatchedActions[0]).toEqual(ContentSearchActions.updateFilterLoading(true));
      });

      it('should load filter sub categories for the given filter', () => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        providerFacade.selectedContentProvider$ = of(<any>{ searchAdapter: {} });
        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.selectedFilterCategories$ = of(<any>[
          {
            id: 'filter-with-unloaded-children',
            filterKey: 'filter-key',
            filterValue: 'filter-value',
            hasChildren: true
          }
        ]);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const dispatchedActions = [];
        subject.filterSelection$.subscribe(action => dispatchedActions.push(action), () => { });

        actions$.next(ContentSearchActions.updatedSelectedFilters(['filter-with-unloaded-children']));

        expect(dispatchedActions[1]).toEqual(
          ContentSearchActions.loadFilterSubCategories({
            filterId: 'filter-with-unloaded-children',
            filterKey: 'filter-key',
            filterValue: 'filter-value',
            parentFilters: []
          })
        );
      });
    });

    describe('Latest selected filter already has child filters loaded', () => {
      it('should NOT reload sub categories', () => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        providerFacade.selectedContentProvider$ = of(<any>{ searchAdapter: {} });
        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.selectedFilterCategories$ = of(<any>[
          {
            id: 'filter-with-unloaded-children',
            filterKey: 'filter-key',
            filterValue: 'filter-value',
            hasChildren: true,
            children: ['child-filter']
          }
        ]);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const dispatchedActions = [];
        subject.filterSelection$.subscribe(action => dispatchedActions.push(action), () => { });

        actions$.next(ContentSearchActions.updatedSelectedFilters(['filter-with-unloaded-children']));

        expect(dispatchedActions[0]).toEqual(ContentSearchActions.cancelLoadFilterSubCategories());
      });
    });

    describe('Latest selected filter has no further child filters', () => {
      it('should dispatch an action to run a search query', () => {
        const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
        providerFacade.selectedContentProvider$ = of(<any>{ searchAdapter: {} });
        const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
        searchFacade.selectedFilterCategories$ = of(<any>[
          { id: 'filter-with-no-children', filterKey: 'filter-key', filterValue: 'filter-value', hasChildren: false }
        ]);

        const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
        const dispatchedActions = [];
        subject.filterSelection$.subscribe(action => dispatchedActions.push(action), () => { });

        actions$.next(ContentSearchActions.updatedSelectedFilters(['filter-with-no-children']));

        expect(dispatchedActions[0])
        .toEqual(ContentSearchActions.loadFilterSearch({
          searchFilters: <any>[{ id: 'filter-with-no-children', filterKey: 'filter-key', filterValue: 'filter-value', hasChildren: false }]
          ,searchTerm: ''
        }));
      });
    });
  });

  describe('loadFilterSubCategoriesSuccess$', () => {
    it('should auto-select single child filter', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      providerFacade.selectedContentProvider$ = of(<any>{ searchAdapter: {} });

      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.selectedFilterCategories$ = of(<any>[
        {
          id: 'filter-with-single-child',
          hasChildren: true,
          children: [{ id: 'child-1' }]
        }
      ]);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      let dispatchedAction;
      subject.loadFilterSubCategoriesSuccess$.subscribe(action => (dispatchedAction = action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSubCategoriesSuccess(<any>{}));

      // Assert
      expect(dispatchedAction).toEqual(ContentSearchActions.updatedSelectedFilters(['filter-with-single-child', 'child-1']));
    });

    it('should NOT auto-select any child filter that has siblings', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      providerFacade.selectedContentProvider$ = of(<any>{ searchAdapter: {} });

      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.selectedFilterCategories$ = of(<any>[
        {
          id: 'filter-with-single-child',
          hasChildren: true,
          children: [{ id: 'child-1' }, { id: 'child-2' }]
        }
      ]);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      let dispatchedAction;
      subject.loadFilterSubCategoriesSuccess$.subscribe(action => (dispatchedAction = action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSubCategoriesSuccess(<any>{}));

      // Assert
      expect(dispatchedAction).toBeUndefined();
    });

    it('should handle no selected filters', () => {
      const providerFacade: ContentProviderFacade = TestBed.inject(ContentProviderFacade);
      providerFacade.selectedContentProvider$ = of(<any>{ searchAdapter: {} });

      const searchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      searchFacade.selectedFilterCategories$ = of([]);

      const subject = <ContentSearchEffects>TestBed.inject(ContentSearchEffects);
      let dispatchedAction;
      subject.loadFilterSubCategoriesSuccess$.subscribe(action => (dispatchedAction = action), () => { });

      // Act
      actions$.next(ContentSearchActions.loadFilterSubCategoriesSuccess(<any>{}));

      // Assert
      expect(dispatchedAction).toBeUndefined();
    });
  });
});
