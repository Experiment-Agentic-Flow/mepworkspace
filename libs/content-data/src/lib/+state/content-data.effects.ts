import { tap } from 'node_modules/rxjs/operators';
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType, createEffect } from '@ngrx/effects';

import {
  LoadContentData,
  ContentDataLoaded,
  ContentDataLoadError,
  ContentDataActionTypes,
  ClearContentData,
  LoadItemDetails,
  ItemDetailsLoaded,
  LoadDataSourceItems,
  CancelLoadPaging,
  DataSourceItemsLoaded,
  CancelLoadItemDetails,
  FetchPriceForLuckinsItems,
  PriceForLuckinsItemsLoaded,
  CheckForPriceUpdates,
  PriceUpdatesLoaded,
  CancelCheckForPriceUpdates
} from './content-data.actions';
import { map, switchMap, catchError, take } from 'rxjs/operators';
import { ContentDataService } from '../services/content-data.service';
import { of } from 'rxjs';
@Injectable()
export class ContentDataEffects {
  @Effect()
  loadContentData$ = this.actions$.pipe(
    ofType<LoadContentData | ClearContentData>(
      ContentDataActionTypes.LoadContentData,
      ContentDataActionTypes.ClearContentData
    ),
    switchMap(action =>
      action.type === ContentDataActionTypes.ClearContentData
        ? of()
        : this.contentDataService.getContentData(action.payload).pipe(
            take(1),
            map(data => {
              return new ContentDataLoaded(data);
            }),
            catchError(error => of(new ContentDataLoadError(error)))
          )
    )
  );

  @Effect()
  loadItemDetails$ = this.actions$.pipe(
    ofType<LoadItemDetails | CancelLoadItemDetails>(
      ContentDataActionTypes.LoadItemDetails,
      ContentDataActionTypes.CancelLoadItemDetails
    ),
    switchMap(action =>
      action.type === ContentDataActionTypes.CancelLoadItemDetails
        ? of()
        : this.contentDataService.getItemDetails(action.payload).pipe(
            take(1),
            map(data => {
              return new ItemDetailsLoaded(data);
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

  @Effect()
  loadDataSourceItems$ = this.actions$.pipe(
    ofType<LoadDataSourceItems | CancelLoadPaging>(
      ContentDataActionTypes.LoadDataSourceItems,
      ContentDataActionTypes.CancelLoadPaging
    ),
    switchMap(action =>
      action.type === ContentDataActionTypes.CancelLoadPaging
        ? of()
        : this.contentDataService.getDataSourceItems(action.payload).pipe(
            take(1),
            map(data => {
              return new DataSourceItemsLoaded(data);
            }),
            catchError(error => of(new ContentDataLoadError(error)))
          )
    )
  );

  fetchPriceForLuckinsItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType<FetchPriceForLuckinsItems>(ContentDataActionTypes.FetchPriceForLuckinsItems),
      switchMap(action =>
        this.contentDataService.fetchDataPrice(action.payload).pipe(
          take(1),
          map(data => {
            return new PriceForLuckinsItemsLoaded(data);
          }),
          catchError(error => of(new ContentDataLoadError(error)))
        )
      )
    )
  );

  @Effect()
  checkForPriceUpdates$ = this.actions$.pipe(
    ofType<CheckForPriceUpdates | CancelCheckForPriceUpdates>(
      ContentDataActionTypes.CheckForPriceUpdates,
      ContentDataActionTypes.CancelCheckForPriceUpdates
    ),
    switchMap(action =>
      action.type === ContentDataActionTypes.CancelCheckForPriceUpdates
        ? of()
        : this.contentDataService.checkForPriceUpdate(action.payload).pipe(
            take(1),
            map(data => {
              return new PriceUpdatesLoaded(data);
            }),
            catchError(error => of(new ContentDataLoadError(error)))
          )
    )
  );

  constructor(private actions$: Actions, private contentDataService: ContentDataService) {}
}
