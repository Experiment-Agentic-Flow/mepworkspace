import { Action } from "@ngrx/store";

export enum SharedActionTypes {
  ShowModal = '[Shared] Show Modal',
  HideModal = '[Shared] Hide Modal',
}

export class ShowModal implements Action {
  readonly type = SharedActionTypes.ShowModal;
}

export class HideModal implements Action {
  readonly type = SharedActionTypes.HideModal;
}

export type SharedActionsUnion =
  | ShowModal
  | HideModal;