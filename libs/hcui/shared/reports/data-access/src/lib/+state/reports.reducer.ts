import { ReportConfiguration } from '@hcworkspace/hcui/shared/reports/model';
import { Action, createReducer, on } from '@ngrx/store';
import { ReportsActions } from './reports.actions';

export const REPORTS_FEATURE_KEY = 'reports';

export interface ReportsState {
  configResponse: ReportConfiguration;
  quotationId: string;
}

export interface ReportsPartialState {
  readonly [REPORTS_FEATURE_KEY]: ReportsState;
}

export const initialState: ReportsState = {
  configResponse: null,
  quotationId: null,
};

const reducer = createReducer(
  initialState,
  on(ReportsActions.getQuotationEmbedConfigSuccess, (state, action) => ({
    ...state,
    configResponse: action.configResponse,
  })),
  on(ReportsActions.createQuotationReport, (state, action) => ({
    ...state,
    quotationId: null,
  })),
  on(ReportsActions.createQuotationReportSuccess, (state, action) => ({
    ...state,
    quotationId: action.quotationId,
  })),
  on(ReportsActions.refreshTokenSuccess, (state, action) => ({
    ...state,
    configResponse: {
      ...state.configResponse,
      embedToken: action.embedToken,
    },
  }))
);

export function reportsReducer(state: ReportsState | undefined, action: Action) {
  return reducer(state, action);
}
