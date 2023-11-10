import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { contentListManagementQuery } from './content-list-management.selectors';

@Injectable()
export class ContentListGridFacade {
  constructor(private store: Store) {}
  selectedList$ = this.store.select(contentListManagementQuery.getSelectedList);
  listsLoaded$ = this.store.select(contentListManagementQuery.getListsLoadedStatus);
  items$ = this.store.select(contentListManagementQuery.getItems);
  itemsLoaded$ = this.store.select(contentListManagementQuery.getItemsLoadedStatus);
}
