import { createAction, props } from '@ngrx/store';
import { LicenseEntity } from './license.models';

export const loadLicense = createAction('[License] Load License');

export const loadLicenseSuccess = createAction('[License] Load License Success', props<{ license: LicenseEntity[] }>());

export const loadLicenseFailure = createAction('[License] Load License Failure', props<{ error: any }>());
