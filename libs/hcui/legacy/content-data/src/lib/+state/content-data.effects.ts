import { tap } from 'node_modules/rxjs/operators';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';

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
  CancelContentData,
} from './content-data.actions';
import { map, switchMap, catchError, take } from 'rxjs/operators';
import { ContentDataService } from '../services/content-data.service';
import { of } from 'rxjs';
@Injectable()
export class ContentDataEffects {
  loadContentData$ = createEffect(() =>
    this.actions$.pipe(
      ofType<LoadContentData | ClearContentData>(
        ContentDataActionTypes.LoadContentData,
        ContentDataActionTypes.ClearContentData
      ),
      switchMap((action) =>
        action.type === ContentDataActionTypes.ClearContentData
          ? of(new CancelContentData())
          : this.contentDataService.getContentData(action.payload).pipe(
              take(1),
              map((data) => {
                return new ContentDataLoaded(data);
              }),
              catchError((error) => of(new ContentDataLoadError(error)))
            )
      )
    )
  );

  loadItemDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType<LoadItemDetails | CancelLoadItemDetails>(
        ContentDataActionTypes.LoadItemDetails,
        ContentDataActionTypes.CancelLoadItemDetails
      ),
      switchMap((action) =>
        action.type === ContentDataActionTypes.CancelLoadItemDetails
          ? of(new CancelContentData())
          : this.contentDataService.getItemDetails(action.payload).pipe(
              take(1),
              map((data) => {
                return new ItemDetailsLoaded(data);
              }),
              catchError((error) => of(new ContentDataLoadError(error)))
            )
      )
    )
  );

  loadError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ContentDataActionTypes.ContentDataLoadError),
        map((action: ContentDataLoadError) => action.payload),
        tap((error) => {
          this.contentDataService.setError(error);
        })
      ),
    { dispatch: false }
  );

  loadDataSourceItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType<LoadDataSourceItems | CancelLoadPaging>(
        ContentDataActionTypes.LoadDataSourceItems,
        ContentDataActionTypes.CancelLoadPaging
      ),
      switchMap((action) =>
        action.type === ContentDataActionTypes.CancelLoadPaging
          ? of(new CancelContentData())
          : this.contentDataService.getDataSourceItems(action.payload).pipe(
              take(1),
              map((data) => {
                return new DataSourceItemsLoaded(data);
              }),
              catchError((error) => of(new ContentDataLoadError(error)))
            )
      )
    )
  );

  fetchPriceForLuckinsItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType<FetchPriceForLuckinsItems>(ContentDataActionTypes.FetchPriceForLuckinsItems),
      switchMap((action) =>
        this.contentDataService.fetchDataPrice(action.payload).pipe(
          take(1),
          map((data) => {
            return new PriceForLuckinsItemsLoaded(data);
          }),
          catchError((error) => of(new ContentDataLoadError(error)))
        )
      )
    )
  );
  constructor(private actions$: Actions, private contentDataService: ContentDataService) {}
}
