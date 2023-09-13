import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentListManagementPartialState } from './content-list-management.reducer';
import * as ContentListManagementActions from './content-list-management.actions';
import { contentListManagementQuery } from './content-list-management.selectors';

@Injectable()
export class ContentListsFacade {
  constructor(protected store: Store<ContentListManagementPartialState>) {}

  contentLists$ = this.store.select(contentListManagementQuery.getContentLists);

  categories$ = this.store.select(contentListManagementQuery.getCategories);

  categoriesUpdated(categories: string[]) {
    this.store.dispatch(ContentListManagementActions.categoriesUpdated({ categories: categories }));
  }
}
