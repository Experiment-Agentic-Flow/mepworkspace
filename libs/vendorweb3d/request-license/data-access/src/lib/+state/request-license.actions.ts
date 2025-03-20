import { createAction, props } from '@ngrx/store';
import { RequestLicenseState } from './request-license.reducer';

export const setRequestedLicense = createAction('[Request License] Set Requested License', props<{ value: boolean }>());

export const requestedLicenseEffectsInit = createAction('[Request License] Init');
export const updateRequestedLicenseState = createAction(
  '[[Request License] Update State',
  props<{ restoredState: RequestLicenseState }>()
);
export const resetState = createAction('[Request License] Reset Request License State');
