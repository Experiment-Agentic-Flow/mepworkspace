import { createReducer, on } from '@ngrx/store';
import * as fittingIssuesActions from './fitting-issues.actions';
import {
  ReportFittingIssue,
  ReportFittingIssueProductInfo,
  ReportFittingIssuesState,
} from '@hcworkspace/vendorweb3d/shared/model';

export const FITTING_ISSUES_FEATURE_KEY = 'fittingIssues';

export interface Vendorweb3dFittingIssuesState {
  reportIssues: ReportFittingIssuesState;
  reportFittingIssueProductInfo: ReportFittingIssueProductInfo;
  reportFittingIssue: ReportFittingIssue;
}

export interface FittingIssuesPartialState {
  readonly [FITTING_ISSUES_FEATURE_KEY]: Vendorweb3dFittingIssuesState;
}

export const fittingIssuesInitialState: Vendorweb3dFittingIssuesState = {
  reportIssues: {
    items: [],
    loading: true,
  },
  reportFittingIssueProductInfo: {
    productId: null,
    fileType: null,
    fileName: null,
    applicationVersion: null,
  },
  reportFittingIssue: {
    success: null,
  },
};

const emptyStateCopy: Vendorweb3dFittingIssuesState = {
  reportIssues: {
    items: [],
    loading: true,
  },
  reportFittingIssueProductInfo: {
    productId: null,
    fileType: null,
    fileName: null,
    applicationVersion: null,
  },
  reportFittingIssue: {
    success: null,
  },
};

export const fittingIssuesReducer = createReducer(
  fittingIssuesInitialState,
  on(fittingIssuesActions.updateFittingIssuesState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(fittingIssuesActions.loadReportIssues, (state) => ({
    ...state,
    reportIssues: {
      ...state.reportIssues,
      loading: true,
    },
  })),
  on(fittingIssuesActions.loadReportIssuesSuccess, (state, action) => ({
    ...state,
    reportIssues: {
      loading: false,
      items: action.reportIssues ? [...action.reportIssues] : [],
    },
  })),
  on(fittingIssuesActions.loadReportIssuesFailure, (state) => {
    return {
      ...state,
      reportIssues: {
        ...state.reportIssues,
        loading: false,
      },
    };
  }),
  on(
    fittingIssuesActions.reportFittingIssueProductInfo,
    (state, { productId, fileType, fileName, applicationVersion }) => ({
      ...state,
      reportFittingIssueProductInfo: {
        productId: productId,
        fileType: fileType,
        fileName: fileName,
        applicationVersion: applicationVersion,
      },
    })
  ),
  on(fittingIssuesActions.reportFittingIssueSuccess, (state) => ({
    ...state,
    reportFittingIssue: {
      success: true,
    },
  })),
  on(fittingIssuesActions.reportFittingIssue, (state) => ({
    ...state,
    reportFittingIssue: {
      success: false,
    },
  })),
  on(fittingIssuesActions.resetState, () => {
    return emptyStateCopy;
  })
);
