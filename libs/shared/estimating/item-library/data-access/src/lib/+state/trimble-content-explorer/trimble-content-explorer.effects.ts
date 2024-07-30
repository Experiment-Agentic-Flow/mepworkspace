import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, combineLatest, filter, map, of, switchMap } from 'rxjs';
import { TrimbleContentExplorerService } from '../../service/trimble-content-explorer-service/trimble-content-explorer.service';
import { TrimbleContentExplorerActions } from './trimble-content-explorer.actions';
import { Store } from '@ngrx/store';
import { getListId } from './trimble-content-explorer.selectors';
import { TrimbleContentListItem } from '../../models/trimble-content-list-item.model';

@Injectable()
export class TrimbleContentExplorerEffects {
  constructor(
    private actions$: Actions,
    private trimbleContentExplorerService: TrimbleContentExplorerService,
    private store: Store
  ) {}

  getExtendedData$ = createEffect(() =>
    combineLatest([
      this.actions$.pipe(ofType(TrimbleContentExplorerActions.getExtendedData)),
      this.store.select(getListId).pipe(filter((listId) => !!listId)),
    ]).pipe(
      switchMap(([action, listId]) => {
        return this.trimbleContentExplorerService.getExtendedData(listId, action.topazIds).pipe(
          map((extendedData: any) => {
            return TrimbleContentExplorerActions.getExtendedDataSuccess({ extendedData });
          }),
          catchError((error) => {
            return of(TrimbleContentExplorerActions.getExtendedDataFailure({ error }));
          })
        );
      })
    )
  );

  loadList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.loadList),
      switchMap(() => {
        return this.trimbleContentExplorerService.getList().pipe(
          switchMap((list) => {
            if (list) {
              return of(TrimbleContentExplorerActions.loadListSuccess({ listId: list.id }));
            } else {
              return this.trimbleContentExplorerService.createList().pipe(
                map((list) => {
                  return TrimbleContentExplorerActions.createListSuccess({ listId: list.id });
                }),
                catchError(() => {
                  return of(TrimbleContentExplorerActions.createListFailure());
                })
              );
            }
          }),
          catchError(() => {
            return of(TrimbleContentExplorerActions.loadListFailure());
          })
        );
      })
    )
  );

  updateExtendedDataItem$ = createEffect(() =>
    combineLatest([
      this.actions$.pipe(ofType(TrimbleContentExplorerActions.updateExtendedDataItem)),
      this.store.select(getListId).pipe(filter((listId) => !!listId)),
    ]).pipe(
      switchMap(([action, listId]) =>
        this.trimbleContentExplorerService.updateItem(listId, action.itemId, action.itemProps).pipe(
          map(() => {
            return TrimbleContentExplorerActions.updateExtendedDataItemSuccess({
              id: action.itemId,
              itemProps: action.itemProps,
            });
          }),
          catchError(() => {
            return of(TrimbleContentExplorerActions.updateExtendedDataItemFailure());
          })
        )
      )
    )
  );

  createExtendedDataItem$ = createEffect(() =>
    combineLatest([
      this.actions$.pipe(ofType(TrimbleContentExplorerActions.createExtendedDataItem)),
      this.store.select(getListId).pipe(filter((listId) => !!listId)),
    ]).pipe(
      switchMap(([action, listId]) =>
        this.trimbleContentExplorerService.createItem(listId, action.item).pipe(
          map((item) => {
            return TrimbleContentExplorerActions.createExtendedDataItemSuccess({ item });
          }),
          catchError(() => {
            return of(TrimbleContentExplorerActions.createExtendedDataItemFailure());
          })
        )
      )
    )
  );

  deleteExtendedDataItem$ = createEffect(() =>
    combineLatest([
      this.actions$.pipe(ofType(TrimbleContentExplorerActions.deleteExtendedDataItem)),
      this.store.select(getListId).pipe(filter((listId) => !!listId)),
    ]).pipe(
      switchMap(([action, listId]) =>
        this.trimbleContentExplorerService.deleteItem(listId, action.itemId).pipe(
          map(() => {
            return TrimbleContentExplorerActions.deleteExtendedDataItemSuccess({ itemId: action.itemId });
          }),
          catchError(() => {
            return of(TrimbleContentExplorerActions.deleteExtendedDataItemFailure());
          })
        )
      )
    )
  );
}
