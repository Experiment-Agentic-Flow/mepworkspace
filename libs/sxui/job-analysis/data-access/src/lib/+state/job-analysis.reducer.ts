import { createReducer, on, Action } from '@ngrx/store';

import * as JobAnalysisActions from './job-analysis.actions';
import { JobDetails, JobsResponseModel, PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';

export const JOB_ANALYSIS_FEATURE_KEY = 'jobAnalysis';

export interface JobAnalysisState {
  selectedId?: string | number; // which JobAnalysis record has been selected
  loaded: boolean; // has the JobAnalysis list been loaded
  error?: string | null; // last known error (if any)
  crossReferencePopUpVisible: boolean;
  crossReferencePopUpData: PriceRequestDetails;
  importCrossReferencePopUpVisible: boolean;
  importCrossReferencePopUpData: JobDetails;
  jobs: JobsResponseModel;
  errorMessage: string;
  selectedPriceRequestId: string;
}

export interface JobAnalysisPartialState {
  readonly [JOB_ANALYSIS_FEATURE_KEY]: JobAnalysisState;
}

export const initialJobAnalysisState: JobAnalysisState = {
  // set initial required properties
  loaded: false,
  crossReferencePopUpVisible: false,
  crossReferencePopUpData: null,
  importCrossReferencePopUpVisible: false,
  importCrossReferencePopUpData: null,
  jobs: null,
  errorMessage: null,
  selectedPriceRequestId: null,
};
const reducer = createReducer(
  initialJobAnalysisState,
  on(JobAnalysisActions.openCrossReferencePopUp, (state, action) => {
    return {
      ...state,
      crossReferencePopUpVisible: action.crossReferencePopUp.flag,
      crossReferencePopUpData: action.crossReferencePopUp.data,
    };
  }),
  on(JobAnalysisActions.closeCrossReferencePopUp, (state, action) => {
    return {
      ...state,
      crossReferencePopUpVisible: action.crossReferencePopUp.flag,
    };
  }),

  on(JobAnalysisActions.openImportCrossReferencePopUp, (state, action) => {
    return {
      ...state,
      importCrossReferencePopUpVisible: action.importCrossReferencePopUp.flag,
      importCrossReferencePopUpData: action.importCrossReferencePopUp.data,
    };
  }),
  on(JobAnalysisActions.closeImportCrossReferencePopUp, (state, action) => {
    return {
      ...state,
      importCrossReferencePopUpVisible: action.importCrossReferencePopUp.flag,
    };
  }),
  on(JobAnalysisActions.loadJobsByPriceRequestIdSuccess, (state, action) => {
    return {
      ...state,
      jobs: action.jobs,
    };
  }),
  on(JobAnalysisActions.loadJobsByPriceRequestIdFailure, (state, action) => {
    return {
      ...state,
      errorMessage: action.errorMessage
    };
  }),
  on(JobAnalysisActions.setSelectedPriceRequestId, (state, action) => {
    return {
      ...state,
      jobs: null,
      errorMessage: null,
      selectedPriceRequestId: action.priceRequestId,
    };
  }),
);

export function jobAnalysisReducer(state: JobAnalysisState | undefined, action: Action) {
  return reducer(state, action);
}
