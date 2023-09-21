import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentListManagementPartialState } from './content-list-management.reducer';
import * as ContentListManagementActions from './content-list-management.actions';
import { contentListManagementQuery } from './content-list-management.selectors';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

@Injectable()
export class ContentListsFacade {
  constructor(protected store: Store<ContentListManagementPartialState>) {}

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
}
