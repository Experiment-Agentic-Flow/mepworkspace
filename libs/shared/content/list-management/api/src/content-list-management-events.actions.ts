import { createAction,  props } from '@ngrx/store';

export const checkListExistsSuccess = createAction(
    '[Content List Management API] Check List Exists',
    props<{ exists: boolean, description: string, categories: string[], parentId: string }>()
);
