import { createAction, props } from '@ngrx/store';
import { Category } from '../models/category';
import { ContentListTreeItem } from '../models/content-list-tree-item';

export const categoriesUpdated = createAction(
  '[Content List Management] Update Categories',
  props<{ categories: Category[] }>()
);

export const loadContentListTreeItems = createAction(
  '[Content List Management] Load Content List Tree Items',
  props<{ categories: Category[] }>()
);

export const loadContentListTreeItemsSuccess = createAction(
  '[Content List Management] Load Content List Tree Items Success',
  props<{ loadedContentListTreeItems: ContentListTreeItem[] }>()
);

export const loadContentListTreeItemsFailure = createAction(
  '[Content List Management] Load Content List Tree Items Failure',
  props<{ error: any }>()
);

export const clearState = createAction('[Content List Management] Clear state');
