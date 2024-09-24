import { VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { Action, createReducer, on } from '@ngrx/store';
import {
  orchestrateCopyAnnotationsToNewDrawingRequestError, 
  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully, 
  orchestrateCopyAnnotationsToNewDrawingsStarted 
} from '../version-drawings/version-drawings.actions';

export const VERSION_DRAWINGS_FEATURE_KEY = 'versionDrawings';

export interface VersionDrawingsState {
  requestsInProgress: VersionDrawingRequest[];
}

export const initialVersionDrawingsState: VersionDrawingsState = {
  requestsInProgress: [],
};

const reducer = createReducer(
  initialVersionDrawingsState,
  on(orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully, (state, action) => {
    const updateRequestsState = updateRequestsInProgress(state.requestsInProgress, action.correlationId, true);
    return {
      ...state,
      requestsInProgress: updateRequestsState
    };
  }),
  on(orchestrateCopyAnnotationsToNewDrawingRequestError, (state, action) => {
    const updateRequestsState = updateRequestsInProgress(state.requestsInProgress, action.correlationId, false);
    return {
      ...state,
      requestsInProgress: updateRequestsState
    };
  }),
  on(orchestrateCopyAnnotationsToNewDrawingsStarted, (state, action) => {
    return {
      ...state,
      requestsInProgress: [...state.requestsInProgress, ...action.versionDrawingRequests]
    };
  })
);

function updateRequestsInProgress(requestsInProgress: VersionDrawingRequest[], correlationId: string, completedSuccesfully: boolean) {
  const updateRequestsState = [...requestsInProgress]
  const objIndex = updateRequestsState.findIndex(request => request.correlationId === correlationId);
  updateRequestsState[objIndex].completedSuccesfully = completedSuccesfully;
  return updateRequestsState;
}

export function versionDrawingsReducer(state: VersionDrawingsState | undefined, action: Action) {
  return reducer(state, action);
}
