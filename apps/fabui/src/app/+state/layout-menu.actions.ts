import { createAction, props } from '@ngrx/store';

export const fabSetLayoutMenuVisibility = createAction('[Fab Layout] Set Layout Menu', props<{ isVisible: boolean }>());
