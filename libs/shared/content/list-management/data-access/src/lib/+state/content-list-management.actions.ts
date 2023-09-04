import { createAction, props } from '@ngrx/store';
import { Category } from '../models/category';
import { ContentListTreeItem } from '../models/content-list-tree-item';

export const addExpandedListTreeKey = createAction(
  '[Content List Management] Add Expanded List Tree Key',
  props<{ listTreeKey: string }>()
);

export const removeExpandedListTreeKey = createAction(
  '[Content List Management] Remove Expanded List Tree Key',
  props<{ listTreeKey: string }>()
);

export const loadContentListTreeItems = createAction(
  '[Content List Management] Load Content List Tree Items',
  props<{ categories: Category[], parentId: string }>()
);
export const loadContentListTreeItemsSuccess = createAction(
  '[Content List Management] Load Content List Tree Items Success',
  props<{ loadedContentListTreeItems: ContentListTreeItem[] }>()
);
export const loadContentListTreeItemsFailure = createAction(
  '[Content List Management] Load Content List Tree Items',
  props<{ error: any }>()
);

export const clearState = createAction('[Content List Management] Clear state');
