import * as ExportEstimateActions from './estimate-export.actions';
import { createReducer, on } from '@ngrx/store';
export const ESTIMATE_EXPORT_FEATURE_KEY = 'estimateExport';

export interface EstimateExportState { }

export interface EstimateExportPartialState {
  readonly [ESTIMATE_EXPORT_FEATURE_KEY]: EstimateExportState;
}

export const initialState: EstimateExportState = {
  customerHasWbsForest: false,
  wbsReferenceDataList: null
};

export const estimateExportReducer = createReducer(initialState);
