import { createAction, props } from '@ngrx/store';

export const getSampleStrings = createAction('[DataAccess] Get Sample Strings');
export const getSampleStringsSuccess = createAction('[DataAccess] Get Sample Strings Success', props<{ strings: string[] }>());
export const getSampleStringsFailure = createAction('[DataAccess] Get Sample Strings Failure', props<{ error: any }>());
