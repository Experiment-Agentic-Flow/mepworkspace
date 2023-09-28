import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentListManagementPartialState } from './content-list-management.reducer';
import * as ContentListManagementActions from './content-list-management.actions';
import { contentListManagementQuery } from './content-list-management.selectors';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class ListsFacade {
  constructor(private actions$: Actions, private store: Store<ContentListManagementPartialState>) {}
  listAddedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.listAddedSuccess));

  lists$ = this.store.select(contentListManagementQuery.getLists);
  selectedList$ = this.store.select(contentListManagementQuery.getSelectedList);
  listsLoaded$ = this.store.select(contentListManagementQuery.getListsLoadedStatus);
  categories$ = this.store.select(contentListManagementQuery.getCategories);
  items$ = this.store.select(contentListManagementQuery.getItems);
  itemsLoaded$ = this.store.select(contentListManagementQuery.getItemsLoadedStatus);

  categoriesUpdated(categories: string[]) {
    this.store.dispatch(ContentListManagementActions.categoriesUpdated({ categories: categories }));
  }

  listSelected(selectedList: ContentList) {
    this.store.dispatch(
      ContentListManagementActions.listSelected({
        selectedList: selectedList,
      })
    );
  }

  listsLoaded(categories: string[], parentId: string) {
    this.store.dispatch(
      ContentListManagementActions.listsLoaded({
        categories: categories,
        parentId: parentId,
      })
    );
  }

  listAdded(categories: string[], list: ContentList) {
    this.store.dispatch(
      ContentListManagementActions.listAdded({
        categories: categories,
        list: list,
      })
    );
  }
}
