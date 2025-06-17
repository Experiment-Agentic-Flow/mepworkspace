import { ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';
import { Action, createReducer, on } from '@ngrx/store';
import { ReportsActions } from './reports.actions';

export const REPORTS_FEATURE_KEY = 'reports';

export interface ReportsState {
  reportConfiguration: ReportConfiguration;
  closeoutFinalPrice: number;
}

export interface ReportsPartialState {
  readonly [REPORTS_FEATURE_KEY]: ReportsState;
}

export const initialState: ReportsState = {
  reportConfiguration: null,
  closeoutFinalPrice: null,
};

const reducer = createReducer(
  initialState,
  on(ReportsActions.getQuotationEmbedConfigSuccess, (state, action) => ({
    ...state,
    reportConfiguration: action.reportConfiguration,
  })),
  on(ReportsActions.refreshTokenSuccess, (state, action) => ({
    ...state,
    reportConfiguration: {
      ...state.reportConfiguration,
      embedToken: action.embedToken,
    },
  })),
  on(ReportsActions.setCloseoutFinalPrice, (state, action) => ({
    ...state,
    closeoutFinalPrice: action.closeoutFinalPrice,
  })),
  on(ReportsActions.resetReportConfiguration, () => initialState)
);

export function reportsReducer(state: ReportsState | undefined, action: Action) {
  return reducer(state, action);
}
