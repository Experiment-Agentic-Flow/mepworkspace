import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentListManagementPartialState } from './content-list-management.reducer';
import * as ContentListManagementActions from './content-list-management.actions';
import { contentListManagementQuery } from './content-list-management.selectors';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class ContentListsFacade {
  constructor(private actions$: Actions, private store: Store<ContentListManagementPartialState>) {}
  contentListAddedSuccess$ = this.actions$.pipe(ofType(ContentListManagementActions.contentListAddedSuccess));

  contentLists$ = this.store.select(contentListManagementQuery.getContentLists);
  selectedContentList$ = this.store.select(contentListManagementQuery.getSelectedContentList);
  contentListLoaded$ = this.store.select(contentListManagementQuery.getContentListLoadedStatus);
  categories$ = this.store.select(contentListManagementQuery.getCategories);
  items$ = this.store.select(contentListManagementQuery.getItems);
  itemsLoaded$ = this.store.select(contentListManagementQuery.getItemsLoadedStatus);

  categoriesUpdated(categories: string[]) {
    this.store.dispatch(ContentListManagementActions.categoriesUpdated({ categories: categories }));
  }

  selectedContentListUpdated(selectedContentList: ContentList) {
    this.store.dispatch(
      ContentListManagementActions.selectedContentListUpdated({
        selectedContentList: selectedContentList,
      })
    );
  }

  contentSubListsLoaded(categories: string[], parentId: string) {
    this.store.dispatch(
      ContentListManagementActions.loadContentSubLists({
        categories: categories,
        parentId: parentId,
      })
    );
  }

  contentListAdded(categories: string[], contentList: ContentList) {
    this.store.dispatch(
      ContentListManagementActions.contentListAdded({
        categories: categories,
        contentList: contentList,
      })
    );
  }
}
