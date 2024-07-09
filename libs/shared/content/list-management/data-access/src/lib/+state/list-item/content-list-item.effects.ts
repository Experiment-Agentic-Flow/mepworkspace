import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, concatMap, filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { ContentListManagementService } from '../../services/content-list-management.service';
import * as ContentListSelectors from '../../+state/list/content-list.selectors';
import * as ListItemActions from './content-list-item.actions';
import { ListItemResolverProvider } from '../../services/list-item-resolver-provider.service';
import { fil } from 'date-fns/locale';
import { ListManagementCommand } from '@hcworkspace/shared/list-management/api';

@Injectable()
export class ContentListItemEffects {
  constructor(
    private readonly actions$: Actions,
    private store: Store,
    private contentListManagementService: ContentListManagementService,
    private itemResolverProvider: ListItemResolverProvider
  ) {}

  itemCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.itemCreated),
      withLatestFrom(this.store.select(ContentListSelectors.getSelectedList)),
      switchMap(([action, selectedList]) =>
        this.contentListManagementService.addItemToList(selectedList.id, action.item).pipe(
          map((item) => {
            return ListItemActions.itemCreatedSuccess({ item });
          }),
          catchError(() => {
            return of(ListItemActions.itemCreatedFailure({ item: action.item }));
          })
        )
      )
    )
  );

  itemUpdated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.itemUpdated),
      withLatestFrom(this.store.select(ContentListSelectors.getSelectedList)),
      switchMap(([action, selectedList]) =>
        this.contentListManagementService.updateItem(selectedList.id, action.itemId, action.updates).pipe(
          map(() => {
            return ListItemActions.itemUpdatedSuccess({ itemId: action.itemId });
          }),
          catchError(() => {
            return of(ListItemActions.itemUpdatedFailure({ itemId: action.itemId }));
          })
        )
      )
    )
  );

  addItemToList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.itemResolveSuccess),
      withLatestFrom(this.store.select(ContentListSelectors.getSelectedList)),
      concatMap(([action, selectedList]) => {
        return this.contentListManagementService.addItemToList(selectedList.id, action.item).pipe(
          map((item) => {
            return ListItemActions.itemAddedToListSuccess({ item });
          }),
          catchError(() => {
            return of(ListItemActions.itemAddedToListFailure());
          })
        );
      })
    )
  );

  resolveListItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.itemSelectedToAdd),
      switchMap((action) => {
        return this.itemResolverProvider.getCurrentResolver().resolveSearchItem(action.itemProvider, action.itemId);
      }),
      map((item) => {
        return !item ? ListItemActions.itemResolveFailure() : ListItemActions.itemResolveSuccess({ item });
      }),
      catchError((e) => {
        return of(ListItemActions.itemResolveFailure());
      })
    )
  );

  itemDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.itemDeleted),
      switchMap((action) =>
        this.contentListManagementService.deleteItem(action.listId, action.itemId).pipe(
          map(() => {
            return ListItemActions.itemDeletedSuccess();
          }),
          catchError(() => {
            return of(ListItemActions.itemDeletedFailure());
          })
        )
      )
    )
  );

  loadItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.loadItems),
      filter((action) => !!action.listId),
      switchMap((action) =>
        this.contentListManagementService.loadListItems(action.listId).pipe(
          map((items) => {
            return ListItemActions.loadItemsSuccess({ items: items });
          }),
          catchError(() => {
            return of(ListItemActions.loadItemsFailure({ listId: action.listId }));
          })
        )
      )
    )
  );

  loadCustomData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListManagementCommand.loadCustomData),
      switchMap((action) => {
        return this.contentListManagementService.loadCustomData(action.topazIds).pipe(
          map((customData: any[]) => {
            return ListItemActions.loadCustomDataSuccess({ customData });
          }),
          catchError((error) => {
            return of(ListItemActions.loadCustomDataFailure({ error }));
          })
        );
      })
    )
  );
}
