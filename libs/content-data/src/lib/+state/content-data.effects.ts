import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';

import {
  LoadContentData,
  ContentDataLoaded,
  ContentDataLoadError,
  ContentDataActionTypes,
  OnAddNewBDItem,
  NewBDItemAdded,
  OnAddNewBDItemError,
  LoadGridColumns,
  GridColumnsLoaded
} from './content-data.actions';
import { map, switchMap, catchError } from 'rxjs/operators';
import { ContentDataService } from '../services/content-data.service';
import { of } from 'rxjs';
import { PicklistsPartialState } from 'libs/persist/src/lib/+state/picklist/picklists.reducer';
import { DataPersistence } from '@nrwl/nx';

@Injectable()
export class ContentDataEffects {
  @Effect()
  loadContentData$ = this.actions$.pipe(
    ofType(ContentDataActionTypes.LoadContentData),
    map((action: LoadContentData) => action),
    switchMap(action =>
      this.contentDataService.getContentData(action.payload).pipe(
        map(data => {
          data.forEach(x => {
            x.base64Image = 'data:image/png;base64,' + x.base64Image;
          });
          console.log(data[0].manufacturerName);
          return new ContentDataLoaded(data);
        }),
        catchError(error => of(new ContentDataLoadError(error)))
      )
    )
  );

  @Effect()
  onAddNewBDItem$ = this.dataPersistence.pessimisticUpdate(ContentDataActionTypes.OnAddNewBDItem, {
    run: (action: OnAddNewBDItem, state: any) => {
      return this.contentDataService
        .addBDItem(action.payload, state.estimates.selectedId, state.picklists.takeoffPicklistId)
        .pipe(
          map(_ => {
            return new NewBDItemAdded();
          })
        );
    },
    onError: error => {
      return of(new OnAddNewBDItemError(error));
    }
  });

  @Effect()
  loadGridColumns$ = this.actions$.pipe(
    ofType(ContentDataActionTypes.LoadGridColumns),
    map((action: LoadGridColumns) => action),
    switchMap(() =>
      this.contentDataService.getGridColumns().pipe(
        map(data => {
          return new GridColumnsLoaded(data);
        }),
        catchError(error => of(new ContentDataLoadError(error)))
      )
    )
  );

  constructor(
    private actions$: Actions,
    private contentDataService: ContentDataService,
    private dataPersistence: DataPersistence<PicklistsPartialState>
  ) {}
}
