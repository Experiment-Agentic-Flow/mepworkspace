import { createAction, props, union } from '@ngrx/store';
import { ContentList } from '../../model/src';

export const addList = createAction(
  '[Content List Management API] Add List',
  props<{ categories: string[]; list: ContentList }>()
);

export const ContentListManagementCommands = {
  addList
};

const allContentListManagementCommands = union(ContentListManagementCommands);
export type ContentListManagementCommandsUnion = typeof allContentListManagementCommands;
