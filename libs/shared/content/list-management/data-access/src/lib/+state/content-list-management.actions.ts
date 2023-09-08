import { createAction, props } from '@ngrx/store';
import { ContentListTreeItem } from '../models/content-list-tree-item';

export const categoriesUpdated = createAction(
  '[Content List Management] Update Categories',
  props<{ categories: string[] }>()
);

export const loadContentListsSuccess = createAction(
  '[Content List Management] Load Content Lists Success',
  props<{ loadedContentLists: ContentListTreeItem[] }>()
);

export const loadContentListsFailure = createAction(
  '[Content List Management] Load Content Lists Failure',
  props<{ error: any }>()
);

export const clearState = createAction('[Content List Management] Clear state');
