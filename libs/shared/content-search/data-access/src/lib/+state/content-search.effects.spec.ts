import { ReplaySubject, of, throwError } from "rxjs";
import { ContentSearchEffects } from "./content-search.effects";
import { TestBed, async, tick, fakeAsync } from "@angular/core/testing";
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ContentProviderFacade } from "./content-provider.facade";
import * as ContentSearchActions from '../+state/content-search.actions';
import { delay } from "rxjs/operators";
import { act } from "@ngrx/effects";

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
    it('should perform a search on the the currently selected content provider when the search term is updated', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = { searchProvider: { runSearchQuery: jasmine.createSpy('runSearchQuery') } }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      subject.loadSearchResults$.subscribe(() => {}, () => { })

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'));

      // Assert
      expect(mockProvider.searchProvider.runSearchQuery).toHaveBeenCalledWith({ searchTerm: 'search-term'});
    });

    it('should dispatch an action containing the list of succesfully retrieved search results from the selected content provider', () => {
      const providerFacade: ContentProviderFacade = TestBed.get(ContentProviderFacade);
      const mockProvider = { searchProvider: { 
        runSearchQuery() { return of(['search-result-1', 'search-result-2']) } } 
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      const emits = [];
      subject.loadSearchResults$.subscribe(action => emits.push(action),() => { })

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
      const mockProvider = { searchProvider: { 
        runSearchQuery() { return of([]).pipe(delay(5000)); } } 
      }
      providerFacade.selectedContentProvider$ = of(<any>mockProvider);
      const subject = <ContentSearchEffects>TestBed.get(ContentSearchEffects);
      const emits = [];
      subject.loadSearchResults$.subscribe(action => emits.push(action),() => { })

      // Act
      actions$.next(ContentSearchActions.updateSearchTerm('search-term'))    
      tick(3000);
      actions$.next(ContentSearchActions.cancelSearch());
      tick(3000);
      
      // Assert
      expect(emits.length === 0).toBeTruthy();
    }));
  });
});