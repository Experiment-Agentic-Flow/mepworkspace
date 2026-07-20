import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, concatMap, filter, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import * as ContentListSelectors from '../list/content-list.selectors';
import * as ContextSelectors from '../context/context.selectors';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { ListItemResolverProvider } from '../../services/list-item-resolver-provider.service';
import * as ListItemActions from './content-list-item.actions';
import * as ListsActions from '../list/content-list.actions';
import * as ContextActions from '../context/context.actions';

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
      switchMap((action) =>
        this.contentListManagementService.updateItem(action.listId, action.itemId, action.updates).pipe(
          map(() =>
            action.updates.listId
              ? ListItemActions.itemListIdUpdatedSuccess()
              : ListItemActions.itemUpdatedSuccess({ itemId: action.itemId })
          ),
          catchError(() => {
            return of(
              action.updates.listId
                ? ListItemActions.itemListIdUpdatedFailure()
                : ListItemActions.itemUpdatedFailure({ itemId: action.itemId })
            );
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
          map(() => ListItemActions.itemDeletedSuccess({ itemId: action.itemId })),
          catchError(() => {
            return of(ListItemActions.itemDeletedFailure({ itemId: action.itemId }));
          })
        )
      )
    )
  );

  loadItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.loadItems),
      withLatestFrom(
        this.store.select(ContextSelectors.getIsSanitizedContentShown),
        this.store.select(ContextSelectors.getIsOrderedContentShown)
      ),
      filter(([action, isSanitizedContentShown]) => !!action.listId && !isSanitizedContentShown),
      switchMap(([action, _, isOrderedContentShown]) => {
        const orderBy = isOrderedContentShown ? 'orderKey' : null;
        return this.contentListManagementService.loadListItems(action.listId, [], orderBy).pipe(
          map((items) => {
            return ListItemActions.loadItemsSuccess({ items: items });
          }),
          catchError(() => {
            return of(ListItemActions.loadItemsFailure());
          })
        );
      })
    )
  );

  loadSanitizedItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContextActions.showSanitizedContent),
      withLatestFrom(this.store.select(ContextSelectors.getIsSanitizedContentShown)),
      filter(([_, isSanitizedContentShown]) => isSanitizedContentShown),
      switchMap(() =>
        this.contentListManagementService.loadSanitizedListItems().pipe(
          map((items) => {
            return ListItemActions.loadItemsSuccess({ items: items });
          }),
          catchError(() => {
            return of(ListItemActions.loadItemsFailure());
          })
        )
      )
    )
  );

  sanitizedItemsCount$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ListsActions.loadLists,
        ListItemActions.itemUpdatedSuccess,
        ListItemActions.itemDeletedSuccess,
        ListsActions.listDeletedSuccess
      ),
      withLatestFrom(this.store.select(ContentListSelectors.getCategories)),
      switchMap(([_, categories]) => {
        return this.contentListManagementService.sanitizedItemsCount(categories).pipe(
          map((count: number) => {
            return ListItemActions.sanitizedItemsCountSuccess({ sanitizedCount: count });
          }),
          catchError(() => {
            return of(ListItemActions.sanitizedItemsCountFailure());
          })
        );
      })
    )
  );

  sanitizedItemsCountSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.sanitizedItemsCountSuccess),
      withLatestFrom(this.store.select(ContextSelectors.getIsSanitizedContentShown)),
      filter(([action, isSanitizedContentShown]) => action.sanitizedCount === 0 && isSanitizedContentShown),
      map(() => ContextActions.clearSanitizedView())
    )
  );

  acceptAllSanitizedItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContextActions.acceptAllSanitizedItems),
      withLatestFrom(this.store.select(ContentListSelectors.getCategories)),
      switchMap(([_, categories]) => {
        return this.contentListManagementService.acceptAllSanitizedItems(categories).pipe(
          map((response) => {
            return response
              ? ContextActions.acceptAllSanitizedItemsSuccess()
              : ContextActions.acceptAllSanitizedItemsFailure();
          }),
          catchError(() => {
            return of(ContextActions.acceptAllSanitizedItemsFailure());
          })
        );
      })
    )
  );

  acceptAllSanitizedItemsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContextActions.acceptAllSanitizedItemsSuccess),
      map(() => {
        return ContextActions.clearSanitizedView();
      })
    )
  );

  moveListItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.moveListItem),
      switchMap((action) => {
        return this.contentListManagementService
          .moveListItem(action.itemId, action.lowerBoundId, action.upperBoundId)
          .pipe(
            map(() => {
              return ListItemActions.moveListItemSuccess();
            }),
            catchError(() => {
              return of(ListItemActions.moveListItemFailure());
            })
          );
      })
    )
  );
}
