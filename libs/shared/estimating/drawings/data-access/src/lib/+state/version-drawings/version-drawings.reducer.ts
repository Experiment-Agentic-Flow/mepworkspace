import { VersionDrawingRequest, VersionDrawingRequestStatus } from '@hcworkspace/shared/estimating/drawings/model';
import { Action, createReducer, on } from '@ngrx/store';
import {
  orchestrateCopyAnnotationsToNewDrawingRequestError,
  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully,
  orchestrateCopyAnnotationsToNewDrawingsStarted,
  orchestrateCopyAnnotationsToNewDrawingsCompleted,
  orchestrateCopyAnnotationsCancelSuccess,
  orchestrateCopyAnnotationsToNewDrawing,
  orchestrateCopyAnnotationsToNewDrawingsError,
} from '../version-drawings/version-drawings.actions';

export const VERSION_DRAWINGS_FEATURE_KEY = 'versionDrawings';

export interface VersionDrawingsState {
  newRequests: VersionDrawingRequest[];
  requestsInProgress: VersionDrawingRequest[];
}

export const initialVersionDrawingsState: VersionDrawingsState = {
  newRequests: [],
  requestsInProgress: [],
};

const reducer = createReducer(
  initialVersionDrawingsState,
  on(orchestrateCopyAnnotationsToNewDrawing, (state, action) => {
    return {
      ...state,
      newRequests: action.versionDrawingRequests, // set new requests to be sent to server in state
    };
  }),
  on(orchestrateCopyAnnotationsToNewDrawingsError, (state, action) => {
    return {
      ...state,
      newRequests: [], // empty new request list if error on call to server
    };
  }),
  on(orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully, (state, action) => {
    const updateRequestsState = updateRequestsInProgress(
      state.requestsInProgress,
      action.correlationId,
      VersionDrawingRequestStatus.CompletedSuccessfully
    );
    return {
      ...state,
      requestsInProgress: updateRequestsState,
    };
  }),
  on(orchestrateCopyAnnotationsToNewDrawingRequestError, (state, action) => {
    const updateRequestsState = updateRequestsInProgress(
      state.requestsInProgress,
      action.correlationId,
      VersionDrawingRequestStatus.Failed
    );
    return {
      ...state,
      requestsInProgress: updateRequestsState,
    };
  }),
  on(orchestrateCopyAnnotationsCancelSuccess, (state, action) => {
    const updateRequestsState = updateRequestsInProgress(
      state.requestsInProgress,
      action.correlationId,
      VersionDrawingRequestStatus.Cancelled
    );
    return {
      ...state,
      requestsInProgress: updateRequestsState,
    };
  }),
  on(orchestrateCopyAnnotationsToNewDrawingsStarted, (state, action) => {
    return {
      ...state,
      newRequests: [], // empty new request list if we successfully sent request to server
      requestsInProgress: [...state.requestsInProgress, ...action.versionDrawingRequests],
    };
  }),
  on(orchestrateCopyAnnotationsToNewDrawingsCompleted, (state, action) => {
    return {
      ...state,
      requestsInProgress: [],
    };
  })
);

function updateRequestsInProgress(
  requestsInProgress: VersionDrawingRequest[],
  correlationId: string,
  requestStatus: VersionDrawingRequestStatus
) {
  const updateRequestsState = [...requestsInProgress];
  const requestIndex = updateRequestsState.findIndex((request) => request.correlationId === correlationId);
  if (requestIndex === -1) {
    return updateRequestsState;
  }
  const request = { ...updateRequestsState.splice(requestIndex, 1)[0] };
  request.status = requestStatus;
  updateRequestsState.push(request);
  return updateRequestsState;
}

export function versionDrawingsReducer(state: VersionDrawingsState | undefined, action: Action) {
  return reducer(state, action);
}
