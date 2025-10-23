import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, filter, map, of, switchMap, withLatestFrom } from 'rxjs';
import { TrimbleContentListItem } from '../../models/trimble-content-list-item.model';
import { TrimbleContentExplorerService } from '../../service/trimble-content-explorer-service/trimble-content-explorer.service';
import { TrimbleContentExplorerActions } from './trimble-content-explorer.actions';
import { TrimbleContentExplorerFacade } from './trimble-content-explorer.facade';
import { TrimbleContentProps } from '../../models/trimble-content-list-item.model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class TrimbleContentExplorerEffects {
  constructor(
    private actions$: Actions,
    private trimbleContentExplorerService: TrimbleContentExplorerService,
    private trimbleContentExplorerFacade: TrimbleContentExplorerFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  getExtendedData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.getExtendedData),
      withLatestFrom(this.trimbleContentExplorerFacade.listId$),
      switchMap(([action, listId]) => {
        return this.trimbleContentExplorerService.getExtendedData(listId, action.topazIds).pipe(
          map((extendedData: TrimbleContentListItem[]) => {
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
    this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.updateExtendedDataItem),
      withLatestFrom(this.trimbleContentExplorerFacade.listId$),
      filter(([_, listId]) => !!listId),
      switchMap(([action, listId]) =>
        this.trimbleContentExplorerService
          .updateItem(listId, action.itemId, action.updatedItemProps, action.deletedItemProps)
          .pipe(
            map((response) => {
              return TrimbleContentExplorerActions.updateExtendedDataItemSuccess({
                id: action.itemId,
                itemProps: response.itemProps,
              });
            }),
            catchError(() => {
              this.toastService.error(
                this.translocoService.translate('itemLibrary.trimbleContentExplorer.errors.unableToSaveData')
              );
              return of(TrimbleContentExplorerActions.updateExtendedDataItemFailure());
            })
          )
      )
    )
  );

  createExtendedDataItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.createExtendedDataItem),
      withLatestFrom(this.trimbleContentExplorerFacade.listId$),
      filter(([_, listId]) => !!listId),
      switchMap(([action, listId]) =>
        this.trimbleContentExplorerService.createItem(listId, action.item).pipe(
          map((item) => {
            return TrimbleContentExplorerActions.createExtendedDataItemSuccess({ item });
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('itemLibrary.trimbleContentExplorer.errors.unableToSaveData')
            );
            return of(TrimbleContentExplorerActions.createExtendedDataItemFailure());
          })
        )
      )
    )
  );

  deleteExtendedDataItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.deleteExtendedDataItem),
      withLatestFrom(this.trimbleContentExplorerFacade.listId$),
      filter(([_, listId]) => !!listId),
      switchMap(([action, listId]) =>
        this.trimbleContentExplorerService.deleteItem(listId, action.itemId).pipe(
          map(() => {
            return TrimbleContentExplorerActions.deleteExtendedDataItemSuccess({ itemId: action.itemId });
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('itemLibrary.trimbleContentExplorer.errors.unableToSaveData')
            );
            return of(TrimbleContentExplorerActions.deleteExtendedDataItemFailure());
          })
        )
      )
    )
  );
}
