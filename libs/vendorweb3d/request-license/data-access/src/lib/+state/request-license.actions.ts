import { createAction, props } from '@ngrx/store';

export const setRequestedLicense = createAction('[Request License] Set Requested License', props<{ value: boolean }>());
export const requestedLicenseEffectsInit = createAction('[Request License] Init');
