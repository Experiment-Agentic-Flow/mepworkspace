import { createAction, props, union } from '@ngrx/store';

export const checkListExists = createAction(
  '[Content List Management API] Check List Exists',
  props<{ description: string, categories: string[], parentId: string }>()
);

export const ContentListManagementCommands = {
  checkListExists
};
