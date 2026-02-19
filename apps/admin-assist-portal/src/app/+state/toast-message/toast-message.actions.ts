import { Action } from "@ngrx/store";
import { ToastMessageConfig } from "../../models/shared/toast-message-config.model";

export enum ToastMessageActionTypes {
  ShowToastMessage = '[Toast Message] Show Message',
  ResetToastMessageConfig = '[Toast Message] Reset Config'
}

export class ShowToastMessage implements Action {
  readonly type = ToastMessageActionTypes.ShowToastMessage;
  constructor(public toastMessageConfig: ToastMessageConfig) {}
}

export class ResetToastMessageConfig implements Action {
  readonly type = ToastMessageActionTypes.ResetToastMessageConfig;
}

export type ToastMessageActionsUnion =
  | ShowToastMessage
  | ResetToastMessageConfig;