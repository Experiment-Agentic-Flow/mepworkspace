import { Injectable } from '@angular/core';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import * as ListItemActions from './content-list-item.actions';
import { getIsAddItemSpinnerVisible, getSanitizedItemsCount } from './content-list-item.selectors';

@Injectable({ providedIn: 'root' })
export class ContentListItemFacade {
  itemAddedSuccess$ = this.actions$.pipe(ofType(ListItemActions.itemAddedToListSuccess));
  itemAddedFailure$ = this.actions$.pipe(ofType(ListItemActions.itemAddedToListFailure));
  itemMovedSuccess$ = this.actions$.pipe(ofType(ListItemActions.moveListItemSuccess));
  isAddItemSpinnerVisible = this.store.selectSignal(getIsAddItemSpinnerVisible);
  sanitizedItemsCount = this.store.selectSignal(getSanitizedItemsCount);

  itemDeletedSuccess$ = this.actions$.pipe(
    ofType(ListItemActions.itemDeletedSuccess),
    map((action) => action.itemId)
  );

  itemDeletedFailure$ = this.actions$.pipe(
    ofType(ListItemActions.itemDeletedFailure),
    map((action) => action.itemId)
  );

  itemsLoadedSuccess$ = this.actions$.pipe(
    ofType(ListItemActions.loadItemsSuccess),
    map((action) => action.items)
  );

  itemsLoadedFailure$ = this.actions$.pipe(ofType(ListItemActions.loadItemsFailure));

  sanitizedItemsLoadedSuccess$ = this.actions$.pipe(
    ofType(ListItemActions.loadSanitizedItemsSuccess),
    map((action) => ({ items: action.items, totalCount: action.totalCount }))
  );

  sanitizedItemsLoadedFailure$ = this.actions$.pipe(ofType(ListItemActions.loadSanitizedItemsFailure));

  itemCreatedSuccess$ = this.actions$.pipe(
    ofType(ListItemActions.itemCreatedSuccess),
    map((action) => action.item)
  );

  itemCreatedFailure$ = this.actions$.pipe(
    ofType(ListItemActions.itemCreatedFailure),
    map((action) => ({ item: action.item }))
  );

  itemUpdatedSuccess$ = this.actions$.pipe(
    ofType(ListItemActions.itemUpdatedSuccess),
    map((action) => action.itemId)
  );

  itemUpdatedFailure$ = this.actions$.pipe(
    ofType(ListItemActions.itemUpdatedFailure),
    map((action) => action.itemId)
  );

  itemListIdUpdatedSuccess$ = this.actions$.pipe(ofType(ListItemActions.itemListIdUpdatedSuccess));

  itemListIdUpdatedFailure$ = this.actions$.pipe(ofType(ListItemActions.itemListIdUpdatedFailure));

  itemCreated(item: ResolvedListItem) {
    this.store.dispatch(ListItemActions.itemCreated({ item }));
  }

  itemUpdated(listId: string, itemId: string, updates: Partial<ContentListItem>) {
    this.store.dispatch(ListItemActions.itemUpdated({ listId, itemId, updates }));
  }

  itemSelectedToAdd(itemProviderKey: string, itemId: string) {
    this.store.dispatch(ListItemActions.itemSelectedToAdd({ itemProvider: itemProviderKey, itemId }));
  }

  itemDeleted(listId: string, itemId: string) {
    this.store.dispatch(
      ListItemActions.itemDeleted({
        listId: listId,
        itemId: itemId,
      })
    );
  }

  loadListItems(listId: string) {
    this.store.dispatch(ListItemActions.loadItems({ listId }));
  }

  loadSanitizedItems(pageNumber: number, pageSize: number) {
    this.store.dispatch(ListItemActions.loadSanitizedItems({ pageNumber, pageSize }));
  }

  moveListItem(itemId: string, lowerBoundId?: string, upperBoundId?: string) {
    this.store.dispatch(ListItemActions.moveListItem({ itemId, lowerBoundId, upperBoundId }));
  }

  constructor(
    private actions$: Actions,
    private store: Store
  ) {}
}
