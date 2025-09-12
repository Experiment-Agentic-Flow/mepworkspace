import { createAction, props, union } from '@ngrx/store';

export const checkContentListExists = createAction(
  '[Content List Management API] Check List Exists',
  props<{ description: string, categories: string[], parentId: string }>()
);

export const ContentListManagementCommands = {
  checkContentListExists
};

const allContentListManagementCommands = union(ContentListManagementCommands);
export type ContentListManagementCommandsUnion = typeof allContentListManagementCommands;
