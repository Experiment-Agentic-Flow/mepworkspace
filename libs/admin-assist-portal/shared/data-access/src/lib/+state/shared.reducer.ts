import * as SharedActions from "./shared.actions";

export interface SharedState {
  showModal: boolean;
}

export const sharedInitialState: SharedState = {
  showModal: false
};

export function sharedReducer(
  state = sharedInitialState,
  action: SharedActions.SharedActionsUnion
): SharedState {
  switch (action.type) {
    case SharedActions.SharedActionTypes.ShowModal:
      return {
        ...state,
        showModal: true
      };

    case SharedActions.SharedActionTypes.HideModal:
      return {
        ...state,
        showModal: false
      };
      
    default:
      return state;
  }
}