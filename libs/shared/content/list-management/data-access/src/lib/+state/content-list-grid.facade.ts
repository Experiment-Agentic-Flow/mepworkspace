import { Injectable } from '@angular/core';
import { ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as ContentListManagementActions from './content-list-management.actions';
import { contentListManagementQuery } from './content-list-management.selectors';

@Injectable()
export class ContentListGridFacade {
  constructor(private actions$: Actions, private store: Store) {}
  itemCreatedSuccess$ = this.store.select(contentListManagementQuery.getCreatedItem);
  itemCreatedFailure$ = this.store.select(contentListManagementQuery.getItemCreateFailure);

  listItems$ = this.store.select(contentListManagementQuery.getListItems);
  selectedList$ = this.store.select(contentListManagementQuery.getSelectedList);
  listsLoaded$ = this.store.select(contentListManagementQuery.getListsLoadedStatus);

  itemDeletedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.itemDeletedSuccess));
  itemDeletedFailure$ = this.actions$.pipe(ofType(ContentListManagementActions.itemDeletedFailure));

  itemCreated(item: ResolvedListItem) {
    this.store.dispatch(ContentListManagementActions.itemCreated({item}));
  }

  itemDeleted(listId: string, itemId: string) {
    this.store.dispatch(
      ContentListManagementActions.itemDeleted({
        listId: listId,
        itemId: itemId,
      })
    );
  }
}
