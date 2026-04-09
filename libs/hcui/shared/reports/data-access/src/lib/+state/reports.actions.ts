import { ReportConfiguration, EmbedToken } from '@hcworkspace/hcui/shared/reports/model';
import { createAction, props } from '@ngrx/store';

export const getReportEmbedConfig = createAction(
  '[Reports] Get Report Embed Config',
  props<{ endpoint: string }>()
);

export const getReportEmbedConfigSuccess = createAction(
  '[Reports] Get Report Embed Config Success',
  props<{ reportConfiguration: ReportConfiguration }>()
);

export const getReportEmbedConfigFailure = createAction(
  '[Reports] Get Report Embed Config Failure',
  props<{ error: unknown }>()
);

export const refreshTokenSuccess = createAction('[Reports] Refresh Token Success', props<{ embedToken: EmbedToken }>());

export const refreshTokenFailure = createAction('[Reports] Refresh Token Failure', props<{ error: unknown }>());

export const resetReportConfiguration = createAction('[Reports] Reset Report Configuration');

// Action Types
export type RefreshTokenSuccessAction = ReturnType<typeof refreshTokenSuccess>;
export type RefreshTokenFailureAction = ReturnType<typeof refreshTokenFailure>;

export const ReportsActions = {
  getReportEmbedConfig,
  getReportEmbedConfigSuccess,
  getReportEmbedConfigFailure,

  refreshTokenSuccess,
  refreshTokenFailure,
  resetReportConfiguration,
};
