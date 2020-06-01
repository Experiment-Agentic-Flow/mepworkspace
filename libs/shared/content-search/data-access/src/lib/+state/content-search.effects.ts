import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as ContentSearchActions from './content-search.actions';
import { map, catchError, concatMap, switchMap, mapTo, withLatestFrom, switchMapTo, tap} from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { ContentProviderFacade } from './content-provider.facade';

@Injectable()
export class ContentSearchEffects {

  constructor(private actions$: Actions<ContentSearchActions.ContentSearchActionsUnion>, 
    private contentProviderFacade: ContentProviderFacade
    ) {
  }

  loadSearchResults$ = createEffect(() => this.actions$.pipe(
      ofType(ContentSearchActions.updateSearchTerm),
      withLatestFrom(this.contentProviderFacade.selectedContentProvider$),
      switchMap(([action, selectedContent]) => {
        return selectedContent.searchProvider.runSearchQuery({ searchTerm: action.payload}).pipe(
          map(results => ContentSearchActions.loadSearchResultsSuccess(results))
        );
      })
  ));  
}
