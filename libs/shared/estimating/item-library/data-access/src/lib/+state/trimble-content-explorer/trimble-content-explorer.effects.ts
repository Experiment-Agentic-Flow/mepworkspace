import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, combineLatest, delay, filter, map, of, switchMap, timeout, withLatestFrom } from "rxjs";
import { TrimbleContentExplorerService } from "../../service/trimble-content-explorer-service/trimble-content-explorer.service";
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { Store } from "@ngrx/store";
import { getListId } from "./trimble-content-explorer.selectors";
@Injectable()
export class TrimbleContentExplorerEffects {
  constructor(private actions$: Actions, private trimbleContentExplorerService: TrimbleContentExplorerService, private store: Store) {}

  getExtendedData$ = createEffect(() => combineLatest([
    this.actions$.pipe(ofType(TrimbleContentExplorerActions.getExtendedData)),
    this.store.select(getListId).pipe(filter(listId => !!listId))
  ]).pipe(
    switchMap(([action, listId]) => this.trimbleContentExplorerService.getItemsBySourceIds(listId, action.topazIds).pipe(
      map(extendedData => TrimbleContentExplorerActions.getExtendedDataSuccess({ extendedData })),
      catchError(error => of(TrimbleContentExplorerActions.getExtendedDataFailure({ error })))
    ))
  ));
  
  loadList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.loadList),
      switchMap(() => {
        return this.trimbleContentExplorerService.getList().pipe(
          switchMap(list => {
            if (list) {
              return of(TrimbleContentExplorerActions.loadListIdSuccess({ ListId: list.id}));
            } else {
              return this.trimbleContentExplorerService.createList().pipe(map((list) => {
                return TrimbleContentExplorerActions.loadListIdSuccess({ ListId: list.id});
              }));
            }
          })
        );
      })
    )
  );
  
  itemUpdated$ = createEffect(() => combineLatest([
    this.actions$.pipe(ofType(TrimbleContentExplorerActions.updateExtendedData)),
    this.store.select(getListId).pipe(filter(listId => !!listId))
  ]).pipe(
      switchMap(([action, listId]) =>
        this.trimbleContentExplorerService.updateItem(listId, action.itemId, action.itemProps).pipe(
          map(() => {
            return TrimbleContentExplorerActions.itemSavedSuccess();
          }),
          catchError((error) => {
            return of(TrimbleContentExplorerActions.itemSavedFailure(error));
          })
        )
      )
    )
  );

  itemCreated$ = createEffect(() => combineLatest([
    this.actions$.pipe(ofType(TrimbleContentExplorerActions.createExtendedDataItem)),
    this.store.select(getListId).pipe(filter(listId => !!listId))
  ]).pipe(
      switchMap(([action, listId]) =>
        this.trimbleContentExplorerService.createItem(listId, action.item).pipe(
          map(() => {
            return TrimbleContentExplorerActions.itemSavedSuccess();
          }),
          catchError((error) => {
            return of(TrimbleContentExplorerActions.itemSavedFailure(error));
          })
        )
      )
    )
  );
}
