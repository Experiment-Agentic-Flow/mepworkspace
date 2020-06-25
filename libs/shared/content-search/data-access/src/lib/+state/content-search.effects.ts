import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { map, catchError, switchMap, withLatestFrom } from 'rxjs/operators';
import { of, EMPTY } from 'rxjs';
import * as ContentSearchActions from './content-search.actions';
import { ContentProviderFacade } from './content-provider.facade';
import { ContentSearchFacade } from './content-search.facade';

@Injectable({ providedIn: 'root' })
export class ContentSearchEffects {

  constructor(private actions$: Actions<ContentSearchActions.ContentSearchActionsUnion>,
    private contentProviderFacade: ContentProviderFacade,
    private contentSearchFacade: ContentSearchFacade
  ) { }

  loadSearchResults$ = createEffect(() => this.actions$.pipe(
    ofType(ContentSearchActions.updateSearchTerm, ContentSearchActions.cancelSearch),
    withLatestFrom(this.contentProviderFacade.selectedContentProvider$),
    switchMap(([action, selectedContent]) => {
      if (action.type === ContentSearchActions.cancelSearch.type) {
        this.contentSearchFacade.isSearchBusy$.next(false);
        return EMPTY;
      }
      this.contentSearchFacade.isSearchBusy$.next(true);
      const resultAction = selectedContent.searchProvider.runSearchQuery({ searchTerm: action.payload }).pipe(
        map(results => {
          this.contentSearchFacade.isSearchBusy$.next(false);
          return ContentSearchActions.loadSearchResultsSuccess(results);
        }),
        catchError(() => {
          this.contentSearchFacade.isSearchBusy$.next(false);
          return of(ContentSearchActions.loadSearchResultsFailed());
        })
      )
      return resultAction;
    })
  ));
}
