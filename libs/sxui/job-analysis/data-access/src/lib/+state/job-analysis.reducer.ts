import { createReducer, on, Action } from '@ngrx/store';

import * as JobAnalysisActions from './job-analysis.actions';
import { JobDetails, JobsResponseModel, PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';
import { Paginated } from "@hcworkspace/sxui/procurement-projects/model";

export const JOB_ANALYSIS_FEATURE_KEY = 'jobAnalysis';

export interface JobAnalysisState {
  selectedId?: string | number; // which JobAnalysis record has been selected
  loaded: boolean; // has the JobAnalysis list been loaded
  error?: string | null; // last known error (if any)
  crossReferencePopUpVisible: boolean;
  crossReferencePopUpData: PriceRequestDetails;
  importCrossReferencePopUpVisible: boolean;
  importCrossReferencePopUpData: JobDetails;
  jobsByPriceRequestId: Paginated<JobsResponseModel>;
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
  jobsByPriceRequestId: null,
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
  on(JobAnalysisActions.getJobsByPriceRequestIdSuccess, (state, action) => {
    return {
      ...state,
      jobsByPriceRequestId: action.jobsByPriceRequestId,
    };
  })
);

export function jobAnalysisReducer(state: JobAnalysisState | undefined, action: Action) {
  return reducer(state, action);
}
