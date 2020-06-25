import { ReplaySubject, of, throwError, BehaviorSubject } from "rxjs";
import { delay } from "rxjs/operators";
import { ContentSearchEffects } from "./content-search.effects";
import { TestBed, tick, fakeAsync } from "@angular/core/testing";
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ContentProviderFacade } from "./content-provider.facade";
import { ContentSearchFacade } from "./content-search.facade";
import * as ContentSearchActions from '../+state/content-search.actions';

describe('Content Search Effects', () => {

  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const initialState = {
      contentSearch: {
      }
    };
    const contentProviderFacade = {};
    const contentSearchFacade = { isSearchBusy$: new BehaviorSubject(false) };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: ContentProviderFacade, useFactory: () => contentProviderFacade },
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacade },
        ContentSearchEffects,
        provideMockActions(() => actions$),
        provideMockStore({ initialState })
      ],
    })
  });

  describe('loadSearchResults$', () => {
    it('should perform a search on the the currently selected content provider when the search term is updated', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = { searchProvider: { runSearchQuery: jasmine.createSpy('runSearchQuery') } }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      subject.loadSearchResults$.subscribe(() => { }, () => { })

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
      subject.loadSearchResults$.subscribe(action => emits.push(action), () => { })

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
      subject.loadSearchResults$.subscribe(action => emits.push(action), () => { })

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(emits[0]).toEqual(ContentSearchActions.loadSearchResultsFailed());
    });

    it('should dispatch an action cancelling the search', fakeAsync(() => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = {
        searchProvider: {
          runSearchQuery() { return of([]).pipe(delay(5000)); }
        }
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      const emits = [];
      subject.loadSearchResults$.subscribe(action => emits.push(action), () => { })

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'))
      tick(3000);
      actions$.next(ContentSearchActions.cancelSearch());
      tick(3000);

      // Assert
      expect(emits.length === 0).toBeTruthy();
    }));

    it('should set the busy spinner while performing the search', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = { searchProvider: { runSearchQuery: jasmine.createSpy('runSearchQuery') } }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      subject.loadSearchResults$.subscribe(() => { }, () => { })

      const searchFacade: ContentSearchFacade = TestBed.get(ContentSearchFacade);
      const emits = [];
      searchFacade.isSearchBusy$.subscribe(flag => emits.push(flag));

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(emits[1]).toBeTruthy();
    });
  });
});
