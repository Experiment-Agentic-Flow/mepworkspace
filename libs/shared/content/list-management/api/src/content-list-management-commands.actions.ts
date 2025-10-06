import { createAction, props } from '@ngrx/store';
import { ContentList } from '../../model/src';

export const checkListExists = createAction(
  '[Content List Management API] Check List Exists',
  props<{ description: string, categories: string[], parentId: string, entityId?: string }>()
);

export const addList = createAction(
  '[Content List Management API] Add List',
  props<{ categories: string[]; list: ContentList }>()
);
