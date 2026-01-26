import { ToastMessageConfig } from "../../models/toast-message-config.model";
import * as ToastMessageActions from "./toast-message.actions";

export const TOAST_MESSAGE_FEATURE_KEY = 'toastMessage';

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
      
    default:
      return state;
  }
}