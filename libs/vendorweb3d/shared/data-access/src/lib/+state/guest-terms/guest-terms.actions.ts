import { createAction, props } from '@ngrx/store';
import { GuestTermsState } from './guest-terms.reducer';

export const setGuestTerms = createAction('[Guest Terms] Set Guest Terms', props<{ value: boolean }>());

export const guestTermsEffectsInit = createAction('[Guest Terms] Init');