import * as EstimateTakeoffActions from './estimate-takeoff.actions';

export const ESTIMATETAKEOFF_FEATURE_KEY = 'estimateTakeoff';

export interface EstimateTakeoffState{
  activated: boolean; // has the EstimateTakeoff  been activated
  takeoffDeleting:boolean;
}

export interface EstimateTakeoffPartialState {
  readonly [ESTIMATETAKEOFF_FEATURE_KEY]: EstimateTakeoffState;
}


export const initialState: EstimateTakeoffState = {
  // set initial required properties
  activated: false,
  takeoffDeleting:false
};

export function estimatesTakeoffReducer(
  state: EstimateTakeoffState = initialState,
  action: EstimateTakeoffActions.EstimateTakeoffActionsUnion
): EstimateTakeoffState {
  switch (action.type) {

    case EstimateTakeoffActions.setActivateTakeoff.type: {
      state = {
        ...state,
        activated: action.activated
      };
      break;
    };

    case EstimateTakeoffActions.deleteTakeoff.type: {
      state = {
        ...state,
        takeoffDeleting: true
      };
      break;
    };

    case EstimateTakeoffActions.takeoffDeleted.type: {
      state = {
        ...state,
        takeoffDeleting: false
      };
      break;
    };


  }
  return state;
}
