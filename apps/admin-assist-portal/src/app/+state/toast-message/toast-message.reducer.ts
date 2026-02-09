import { ToastMessageConfig } from "../../models/shared/toast-message-config.model";
import * as ToastMessageActions from "./toast-message.actions";

export interface ToastMessageState {
  toastMessageConfig: ToastMessageConfig | null;
}

export const toastMessageInitialState: ToastMessageState = {
  toastMessageConfig: null
};

export function toastMessageReducer(
  state = toastMessageInitialState,
  action: ToastMessageActions.ToastMessageActionsUnion
): ToastMessageState {
  switch (action.type) {
    case ToastMessageActions.ToastMessageActionTypes.ShowToastMessage:
      return {
        ...state,
        toastMessageConfig: action.toastMessageConfig
      };

    case ToastMessageActions.ToastMessageActionTypes.ResetToastMessageConfig:
      return {
        ...state,
        toastMessageConfig: null
      };
      
    default:
      return state;
  }
}