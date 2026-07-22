import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { createAction, props } from '@ngrx/store';

export const loadApplicationSettings = createAction('[ApplicationSettings] Load ApplicationSettings');

export const loadApplicationSettingsSuccess = createAction(
  '[ApplicationSettings] Load ApplicationSettings Success',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const loadApplicationSettingsFailure = createAction(
  '[ApplicationSettings] Load ApplicationSettings Failure',
  props<{ error: any }>()
);

export const buildApplicationSettings = createAction(
  '[ApplicationSettings] Build ApplicationSettings',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const saveApplicationSettings = createAction(
  '[ApplicationSettings] Save ApplicationSettings',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const saveApplicationSettingsSuccess = createAction(
  '[ApplicationSettings] Save ApplicationSettings Success',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const applicationSettingsFailure = createAction(
  '[ApplicationSettings] Application Settings Failure',
  props<{ error: any }>()
);

export const clearApplicationSettings = createAction('[ApplicationSettings] Clear ApplicationSettings');

export const updateApplicationSettingsLoading = createAction(
  '[ApplicationSettings] Update ApplicationSettings Loading',
  props<{ isApplicationSettingsPending: boolean }>()
);

export const selectRegionForApplicationSettings = createAction(
  '[ApplicationSettings] Select Region For ApplicationSettings',
  props<{ applicationSettings: ApplicationSettings }>()
);

export const loadCompanyDetails = createAction(
  '[ApplicationSettings] Load CompanyDetails',
  props<{ customerId: string }>()
);

export const loadCompanyDetailsSuccess = createAction(
  '[ApplicationSettings] Load CompanyDetails Success',
  props<{ companyDetails: CompanyDetails }>()
);

export const loadCompanyDetailsFailure = createAction(
  '[ApplicationSettings] Load CompanyDetails Failure',
  props<{ error: any }>()
);

export const saveCompanyDetails = createAction(
  '[ApplicationSettings] Save CompanyDetails',
  props<{ companyDetails: CompanyDetails }>()
);

export const saveCompanyDetailsSuccess = createAction(
  '[ApplicationSettings] Save CompanyDetails Success',
  props<{ companyDetails: CompanyDetails }>()
);

export const saveCompanyDetailsFailure = createAction(
  '[ApplicationSettings] Save CompanyDetails Failure',
  props<{ error: any }>()
);
