import { VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { Action, createReducer, on } from '@ngrx/store';
import { orchestrateCopyAnnotationsToNewDrawingStarted, orchestrateCopyAnnotationsToNewDrawingSuccess } from '../version-drawings/version-drawings.actions';

export const VERSION_DRAWINGS_FEATURE_KEY = 'versionDrawings';

export interface VersionDrawingsState {
  requestsInProgress: VersionDrawingRequest[];
  completedVersionDrawingRequest?: VersionDrawingRequest;
}

export const initialVersionDrawingsState: VersionDrawingsState = {
  requestsInProgress: [],
  completedVersionDrawingRequest: undefined
};

const reducer = createReducer(
  initialVersionDrawingsState,
  on(orchestrateCopyAnnotationsToNewDrawingSuccess, (state, action) => {
    const completedRequest = state.requestsInProgress.find(request => request.correlationId === action.correlationId);
    return {
      ...state,
      requestsInProgress: state.requestsInProgress.filter(request => request.correlationId !== action.correlationId),
      completedVersionDrawingRequest: {...completedRequest, completedSuccesfully: true}
    };
  }),
  on(orchestrateCopyAnnotationsToNewDrawingStarted, (state, action) => {
    return {
      ...state,
      requestsInProgress: [...state.requestsInProgress, ...action.versionDrawingRequests]
    };
  })
);

export function versionDrawingsReducer(state: VersionDrawingsState | undefined, action: Action) {
  return reducer(state, action);
}
