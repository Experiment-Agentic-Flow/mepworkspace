import { createAction, props } from '@ngrx/store';
import { ContentList } from '../../model/src';

export const checkListExists = createAction(
  '[Content List Management API] Check List Exists',
  props<{ description: string, categories: string[], parentId: string, entityId?: string, requestId?: string }>()
);

export const listAdded = createAction(
  '[Content List Management API] List Added',
   props<{ list: ContentList }>()
);

export const loadLists = createAction(
  '[Content List Management API] Load Lists',
  props<{ categories: string[], entityId?: string}>()
);
