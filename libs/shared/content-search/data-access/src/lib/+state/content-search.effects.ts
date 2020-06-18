import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as ContentSearchActions from './content-search.actions';
import { map, catchError, concatMap, switchMap, mapTo, withLatestFrom, switchMapTo, tap, takeUntil } from 'rxjs/operators';
import { ContentProviderFacade } from './content-provider.facade';
import { of, Observable, EMPTY } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ContentSearchEffects {
  
  constructor(private actions$: Actions<ContentSearchActions.ContentSearchActionsUnion>,
    private contentProviderFacade: ContentProviderFacade
  ) { }

  loadSearchResults$ = createEffect(() => this.actions$.pipe(
    ofType(ContentSearchActions.updateSearchTerm, ContentSearchActions.cancelSearch),
    withLatestFrom(this.contentProviderFacade.selectedContentProvider$),
    switchMap(([action, selectedContent]) =>  {
      if (action.type === ContentSearchActions.cancelSearch.type) {
        return EMPTY;
      }    
      const resultAction  = selectedContent.searchProvider.runSearchQuery({ searchTerm: action.payload }).pipe(
        map(results => {
          return ContentSearchActions.loadSearchResultsSuccess(results)
        }),
        catchError(() => {
          return of(ContentSearchActions.loadSearchResultsFailed());
        })
      )
      return resultAction; 
    })
  ));
}
