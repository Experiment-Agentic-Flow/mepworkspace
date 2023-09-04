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

  contentListTreeItems$ = this.store.select(contentListManagementQuery.getContetListTreeItems);

  addExpandedListTreeKey(listTreeKey: string) {
    this.store.dispatch(ContentListManagementActions.addExpandedListTreeKey({ listTreeKey: listTreeKey }));
  }

  removeExpandedListTreeKey(listTreeKey: string) {
    this.store.dispatch(ContentListManagementActions.removeExpandedListTreeKey({ listTreeKey: listTreeKey }));
  }

  loadContentListTreeItems(categories: Category[], parentId = "") {
    this.store.dispatch(ContentListManagementActions.loadContentListTreeItems({ categories: categories, parentId: parentId }));
  }
}
