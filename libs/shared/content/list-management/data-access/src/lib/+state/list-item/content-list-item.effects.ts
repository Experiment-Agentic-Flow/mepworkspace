import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, concatMap, filter, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import * as ContentListSelectors from '../list/content-list.selectors';
import * as ContentListItemSelectors from './content-list-item.selectors';
import * as ContentListManagementSelectors from '../content-list-management.selectors';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { ListItemResolverProvider } from '../../services/list-item-resolver-provider.service';
import * as ListItemActions from './content-list-item.actions';
import * as ListsActions from '../list/content-list.actions';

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
      withLatestFrom(
        this.store.select(ContentListSelectors.getSelectedList),
        this.store.select(ContentListManagementSelectors.getShowSanitizedContent)
      ),
      switchMap(([action, selectedList, showSanitizedContent]) =>
        this.contentListManagementService.updateItem(selectedList.id, action.itemId, action.updates).pipe(
          mergeMap(() => {
            const response: any[] = [ListItemActions.itemUpdatedSuccess({ itemId: action.itemId })];

            if (showSanitizedContent) {
              response.push(ListItemActions.setSanitizedItemChanged());
            }

            return response;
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
      withLatestFrom(this.store.select(ContentListManagementSelectors.getShowSanitizedContent)),
      switchMap(([action, showSanitizedContent]) =>
        this.contentListManagementService.deleteItem(action.listId, action.itemId).pipe(
          mergeMap(() => {
            const response: any[] = [ListItemActions.itemDeletedSuccess({ itemId: action.itemId })];

            if (showSanitizedContent) {
              response.push(ListItemActions.setSanitizedItemChanged());
            }

            return response;
          }),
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
      filter((action) => !!action.listId),
      withLatestFrom(this.store.select(ContentListManagementSelectors.getShowSanitizedContent)),
      switchMap(([action, showSanitizedContent]) =>
        this.contentListManagementService.loadListItems(action.listId, [], showSanitizedContent).pipe(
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

  sanitizedItemsCount$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListsActions.loadLists),
      switchMap(() => {
        return this.contentListManagementService.sanitizedItemsCount().pipe(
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

  sanitizedItemChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.loadItemsSuccess),
      withLatestFrom(
        this.store.select(ContentListItemSelectors.getIsSanitizedItemChanged),
        this.store.select(ContentListSelectors.getCategories)
      ),
      filter(([_, isSanitizedItemChanged]) => isSanitizedItemChanged),
      mergeMap(([action, _, categories]) => {
        const response: any[] = [ListItemActions.resetSanitizedItemChanged()];

        if (action.items.length === 0) {
          response.push(ListsActions.loadLists({ categories }));
        }

        return response;
      })
    )
  );
}
