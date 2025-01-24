import { createAction, props } from '@ngrx/store';

export const setGuestTerms = createAction('[Guest Terms] Set Guest Terms', props<{ value: boolean }>());

export const guestTermsEffectsInit = createAction('[Guest Terms] Init');