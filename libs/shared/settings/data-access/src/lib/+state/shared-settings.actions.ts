import { createAction, props } from '@ngrx/store';

export const loadAllScales = createAction('[User Settings] Load All Scales');
export const loadAllScalesSuccess = createAction('[User Settings] Load All Scales Success',
    props<any>()
);
export const loadAllScalesFailed = createAction('[User Settings] Load All Scales Failed');
