import { Action } from "@ngrx/store";
import { InfoModal } from "@hcworkspace/admin-assist-portal/shared/feature";

export enum SharedActionTypes {
  ShowModal = '[Shared] Show Modal',
  OnSubmit = '[Shared] On Submit',
  OnCancel = '[Shared] On Cancel',
  ResetModal = '[Shared] Reset Modal',
}

export class ShowModal implements Action {
  readonly type = SharedActionTypes.ShowModal;
  constructor(public infoModal: InfoModal) {}
}

export class OnSubmit implements Action {
  readonly type = SharedActionTypes.OnSubmit;
}

export class OnCancel implements Action {
  readonly type = SharedActionTypes.OnCancel;
}

export class ResetModal implements Action {
  readonly type = SharedActionTypes.ResetModal;
}

export type SharedActionsUnion =
  | ShowModal
  | OnSubmit
  | OnCancel
  | ResetModal;