import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { contentListManagementQuery } from './content-list-management.selectors';
import * as ContentListManagementActions from './content-list-management.actions';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class ContentListGridFacade {
  constructor(private actions$: Actions, private store: Store) {}
  selectedList$ = this.store.select(contentListManagementQuery.getSelectedList);
  listsLoaded$ = this.store.select(contentListManagementQuery.getListsLoadedStatus);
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
