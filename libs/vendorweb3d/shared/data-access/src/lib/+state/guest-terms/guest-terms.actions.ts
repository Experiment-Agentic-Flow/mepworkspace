import { createAction, props } from '@ngrx/store';
import { GuestTermsState } from './guest-terms.reducer';

export const setGuestTerms = createAction('[Guest Terms] Set Guest Terms', props<{ value: boolean }>());

export const guestTermsEffectsInit = createAction('[Guest Terms] Init');
export const updateGuestTermsState = createAction(
  '[Guest Terms] Update State',
  props<{ restoredState: GuestTermsState }>()
);
export const resetState = createAction('[Guest Terms] Reset Guest Terms State');
