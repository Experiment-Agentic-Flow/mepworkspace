import { QuickcountProcessResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Action, createReducer, on } from '@ngrx/store';
import {
  loadProcessResultFailure,
  loadProcessResultSuccess,
  processDrawing,
  processDrawingFailure,
  processDrawingSuccess,
} from './quickcount.actions';

export const QUICKCOUNT_FEATURE_KEY = 'quickcount';

export interface QuickcountState {
  activeDrawingUrl: string;
  activeDrawingFileName: string;
  activeDrawingProcessId: string;
  results: QuickcountProcessResult;
  processing: boolean;
}

export interface QuickcountPartialState {
  readonly [QUICKCOUNT_FEATURE_KEY]: QuickcountState;
}

export const initialState: QuickcountState = {
  activeDrawingUrl: null,
  activeDrawingFileName: null,
  results: null,
  activeDrawingProcessId: null,
  processing: false,
};

const reducer = createReducer(
  initialState,
  on(processDrawing, (state, action) => {
    state = {
      ...state,
      activeDrawingUrl: action.drawingUrl,
      activeDrawingFileName: action.drawingFileName,
      processing: true,
    };
    return state;
  }),
  on(processDrawingSuccess, (state, action) => {
    state = {
      ...state,
      activeDrawingProcessId: action.processId,
    };
    return state;
  }),
  on(loadProcessResultSuccess, (state, action) => {
    state = {
      ...state,
      results: action.result,
      processing: false,
    };
    return state;
  }),
  on(loadProcessResultFailure, processDrawingFailure, (state, action) => {
    state = {
      ...state,
      processing: false,
    };
    return state;
  })
);

export function quickcountReducer(state: QuickcountState | undefined, action: Action) {
  return reducer(state, action);
}
