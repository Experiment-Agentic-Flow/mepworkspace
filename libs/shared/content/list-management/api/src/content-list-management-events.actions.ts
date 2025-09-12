import { createAction,  props } from '@ngrx/store';

export const checkListExistsComplete = createAction(
    '[Content List Management API] Check List Exists Complete',
    props<{ exists: boolean, description: string, categories: string[], parentId: string }>()
);
