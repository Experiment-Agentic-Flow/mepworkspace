import { tap } from 'node_modules/rxjs/operators';
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';

import {
  LoadContentData,
  ContentDataLoaded,
  ContentDataLoadError,
  ContentDataActionTypes
} from './content-data.actions';
import { map, switchMap, catchError, take } from 'rxjs/operators';
import { ContentDataService } from '../services/content-data.service';
import { of } from 'rxjs';
@Injectable()
export class ContentDataEffects {
  @Effect()
  loadContentData$ = this.actions$.pipe(
    ofType(ContentDataActionTypes.LoadContentData),
    map((action: LoadContentData) => action),
    switchMap(action =>
      this.contentDataService.getContentData(action.payload).pipe(
        take(1),
        map(data => {
          return new ContentDataLoaded(data);
        }),
        catchError(error => of(new ContentDataLoadError(error)))
      )
    )
  );

  @Effect({ dispatch: false })
  loadError$ = this.actions$.pipe(
    ofType(ContentDataActionTypes.ContentDataLoadError),
    map((action: ContentDataLoadError) => action.payload),
    tap(error => {
      this.contentDataService.setError(error);
    })
  );
  constructor(private actions$: Actions, private contentDataService: ContentDataService) {}
}
