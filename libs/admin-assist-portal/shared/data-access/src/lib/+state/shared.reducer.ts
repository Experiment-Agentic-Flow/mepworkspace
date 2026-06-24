import { InfoModal } from "@hcworkspace/admin-assist-portal/shared/feature";
import * as SharedActions from "./shared.actions";

export interface SharedState {
  infoModal: InfoModal | undefined;
}

export const sharedInitialState: SharedState = {
  infoModal: undefined
};

export function sharedReducer(
  state = sharedInitialState,
  action: SharedActions.SharedActionsUnion
): SharedState {
  switch (action.type) {
    case SharedActions.SharedActionTypes.ShowModal:
      return {
        ...state,
        infoModal: action.infoModal
      };

    case SharedActions.SharedActionTypes.OnSubmit:
    case SharedActions.SharedActionTypes.OnCancel:
    case SharedActions.SharedActionTypes.ResetModal:
      return {
        ...state,
        infoModal: undefined
      };
      
    default:
      return state;
  }
}