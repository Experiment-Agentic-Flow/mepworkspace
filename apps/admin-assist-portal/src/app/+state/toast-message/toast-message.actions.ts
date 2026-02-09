import { Action } from "@ngrx/store";
import { ToastMessageConfig } from "../../models/shared/toast-message-config.model";

export enum ToastMessageActionTypes {
  ShowToastMessage = '[Toast Message] Show Message'
}

export class ShowToastMessage implements Action {
  readonly type = ToastMessageActionTypes.ShowToastMessage;
  constructor(public toastMessageConfig: ToastMessageConfig) {}
}

export type ToastMessageActionsUnion =
  | ShowToastMessage;