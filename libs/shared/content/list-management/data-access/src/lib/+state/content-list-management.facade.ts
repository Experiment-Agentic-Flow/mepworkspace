import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentListManagementPartialState } from './content-list-management.reducer';
import * as ContentListManagementActions from './content-list-management.actions';
import { Category } from '../models/category';
import { contentListManagementQuery } from './content-list-management.selectors';

@Injectable({
  providedIn: 'root',
})
export class ContentListManagementFacade {
  constructor(protected store: Store<ContentListManagementPartialState>) {}

  contentListTreeItems$ = this.store.select(contentListManagementQuery.getContentListTreeItems);

  categories$ = this.store.select(contentListManagementQuery.getCategories);

  categoriesUpdated(categories: Category[]) {
    this.store.dispatch(ContentListManagementActions.categoriesUpdated({ categories: categories }));
  }
}
