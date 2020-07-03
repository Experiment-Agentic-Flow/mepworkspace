import { Injectable } from '@angular/core';
import { of, EMPTY } from 'rxjs';
import { map, catchError, switchMap, withLatestFrom, tap } from 'rxjs/operators';
import { Actions, ofType, createEffect } from '@ngrx/effects';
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
        return EMPTY;
      }
      else if (selectedContent.searchProvider.paginationMode === 'server') {
        return of(ContentSearchActions.loadPagedSearchResults({ pageNumber: 1, pageSize: selectedContent.searchProvider.pageSize }))
      }
      else {
        return selectedContent.searchProvider.runSearchQuery({ searchTerm: action.payload }).pipe(
          map(results => {
            return ContentSearchActions.loadSearchResultsSuccess(results);
          }),
          catchError(() => {
            return of(ContentSearchActions.loadSearchResultsFailed());
          })
        )
      }
    })
  ));

  loadPagedResults$ = createEffect(() => this.actions$.pipe(
    ofType(ContentSearchActions.loadPagedSearchResults, ContentSearchActions.cancelSearch),
    withLatestFrom(this.contentProviderFacade.selectedContentProvider$, this.contentSearchFacade.searchTerm$),
    switchMap(([action, selectedContent, searchTerm]) => {
      if (action.type === ContentSearchActions.cancelSearch.type) {
        return EMPTY;
      }
      else {
        return selectedContent.searchProvider.runPagedSearchQuery({
          searchTerm: searchTerm, pageNumber: action.payload.pageNumber, pageSize: action.payload.pageSize
        }).pipe(
          map(results => {
            return ContentSearchActions.loadPagedSearchResultsSuccess({ pageNumber: action.payload.pageNumber, pageSize: action.payload.pageSize, ...results });
          }),
          catchError(() => {
            return of(ContentSearchActions.loadPagedSearchResultsFailed());
          })
        )
      }
    })
  ));
}
