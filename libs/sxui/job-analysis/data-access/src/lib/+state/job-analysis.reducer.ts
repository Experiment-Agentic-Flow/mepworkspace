import { createReducer, on, Action } from '@ngrx/store';

import * as JobAnalysisActions from './job-analysis.actions';
import { PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';

export const JOB_ANALYSIS_FEATURE_KEY = 'jobAnalysis';

export interface JobAnalysisState {
  selectedId?: string | number; // which JobAnalysis record has been selected
  loaded: boolean; // has the JobAnalysis list been loaded
  error?: string | null; // last known error (if any)
  crossReferencePopUpVisible: boolean;
  crossReferencePopUpData: PriceRequestDetails
}

export interface JobAnalysisPartialState {
  readonly [JOB_ANALYSIS_FEATURE_KEY]: JobAnalysisState;
}

export const initialJobAnalysisState: JobAnalysisState = {
  // set initial required properties
  loaded: false,
  crossReferencePopUpVisible: false,
  crossReferencePopUpData: null
};
const reducer = createReducer(
  initialJobAnalysisState,
  on(JobAnalysisActions.openCrossReferencePopUp, (state, action) => {
    return {
      ...state,
      crossReferencePopUpVisible: action.crossReferencePopUp.flag,
      crossReferencePopUpData: action.crossReferencePopUp.data

    }
  }),
  on(JobAnalysisActions.closeCrossReferencePopUp, (state, action) => {
    return {
      ...state,
      crossReferencePopUpVisible: action.crossReferencePopUp.flag
    };
  }),
);

export function jobAnalysisReducer(state: JobAnalysisState | undefined, action: Action) {
  return reducer(state, action);
}
