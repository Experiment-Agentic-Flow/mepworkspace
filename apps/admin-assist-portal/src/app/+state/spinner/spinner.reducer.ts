import * as SpinnerActions from "./spinner.actions";

export const SPINNER_FEATURE_KEY = 'spinner';

export interface SpinnerState {
  showSpinner: boolean;
}

export const spinnerInitialState: SpinnerState = {
  showSpinner: false
};

export function spinnerReducer(
  state = spinnerInitialState,
  action: SpinnerActions.SpinnerActionsUnion
): SpinnerState {
  switch (action.type) {
    case SpinnerActions.SpinnerActionTypes.ShowSpinner:
      return {
        ...state,
        showSpinner: true
      };

    case SpinnerActions.SpinnerActionTypes.HideSpinner:
      return {
        ...state,
        showSpinner: false
      };
      
    default:
      return state;
  }
}