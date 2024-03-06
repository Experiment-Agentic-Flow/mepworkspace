import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListQuery } from './content-list-management.selectors';

@Injectable()
export class ContentListGridFacade {
  constructor(private actions$: Actions, private store: Store) {}

  selectedList$ = this.store.select(ContentListQuery.getSelectedList);
  listsLoaded$ = this.store.select(ContentListQuery.getListsLoadedStatus);

  itemDeletedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.itemDeletedSuccess));
  itemDeletedFailure$ = this.actions$.pipe(ofType(ContentListManagementActions.itemDeletedFailure));

  itemDeleted(listId: string, itemId: string) {
    this.store.dispatch(
      ContentListManagementActions.itemDeleted({
        listId: listId,
        itemId: itemId,
      })
    );
  }
}
